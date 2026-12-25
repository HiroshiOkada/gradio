# Gradioによる会話型チャットボットの構築

Tags: AUDIO, STREAMING, CHATBOTS

## はじめに

次世代のAIユーザーインターフェースは、オーディオネイティブな体験へと移行しています。ユーザーはチャットボットと話しかけ、音声応答を受け取ることができます。これには、GPT-4oや[mini omni](https://github.com/gpt-omni/mini-omni)などのいくつかのモデルが構築されています。

このガイドでは、mini omniを例として、独自の会話型チャットアプリケーションを構築する方法を順を追って説明します。完成したアプリのデモは以下でご覧いただけます：

<video src="https://github.com/user-attachments/assets/db36f4db-7535-49f1-a2dd-bd36c487ebdf" controls
height="600" width="600" style="display: block; margin: auto;" autoplay="true" loop="true">
</video>

## アプリケーションの概要

アプリケーションは、以下のユーザー体験を可能にします：

1. ユーザーはボタンをクリックしてメッセージの録音を開始
2. アプリはユーザーの話声が終了したのを検出し、録音を停止
3. ユーザーのオーディオがomniモデルに渡され、応答がストリーミングされて返される
4. omni miniの話が終了すると、ユーザーのマイクが再活性化
5. ユーザーとomniの両方からの以前の音声すべてがチャットボットコンポーネントに表示

実装の詳細を見ていきましょう。

## ユーザーオーディオの処理

ユーザーのオーディオをマイクからサーバーにストリーミングし、新しいオーディオチャンクごとにユーザーが話声を停止したかどうかを判断します。

以下が`process_audio`関数です：

```python
import numpy as np
from utils import determine_pause

def process_audio(audio: tuple, state: AppState):
    if state.stream is None:
        state.stream = audio[1]
        state.sampling_rate = audio[0]
    else:
        state.stream = np.concatenate((state.stream, audio[1]))

    pause_detected = determine_pause(state.stream, state.sampling_rate, state)
    state.pause_detected = pause_detected

    if state.pause_detected and state.started_talking:
        return gr.Audio(recording=False), state
    return None, state
```

この関数は2つの入力を取得します：
1. 現在のオーディオチャンク（`(sampling_rate, numpy audio配列)`のタプル）
2. 現在のアプリケーション状態

以下の`AppState`データクラスを使用してアプリケーションの状態を管理します：

```python
from dataclasses import dataclass

@dataclass
class AppState:
    stream: np.ndarray | None = None
    sampling_rate: int = 0
    pause_detected: bool = False
    stopped: bool = False
    conversation: list = []
```

この関数は、既存のストリームに新しいオーディオチャンクを追加し、ユーザーが話声を停止したかどうかをチェックします。一時停止が検出されると、録音を停止する更新を返します。そうでない場合、変更がないことを示す`None`を返します。

`determine_pause`関数の実装はomni-miniプロジェクト固有のもので、[こちら](https://huggingface.co/spaces/gradio/omni-mini/blob/eb027808c7bfe5179b46d9352e3fa1813a45f7c3/app.py#L98)で確認できます。

## 応答の生成

ユーザーのオーディオを処理した後、チャットボットの応答を生成してストリーミングする必要があります。以下が`response`関数です：

```python
import io
import tempfile
from pydub import AudioSegment

def response(state: AppState):
    if not state.pause_detected and not state.started_talking:
        return None, AppState()
    
    audio_buffer = io.BytesIO()

    segment = AudioSegment(
        state.stream.tobytes(),
        frame_rate=state.sampling_rate,
        sample_width=state.stream.dtype.itemsize,
        channels=(1 if len(state.stream.shape) == 1 else state.stream.shape[1]),
    )
    segment.export(audio_buffer, format="wav")

    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as f:
        f.write(audio_buffer.getvalue())
    
    state.conversation.append({"role": "user",
                                "content": {"path": f.name,
                                "mime_type": "audio/wav"}})
    
    output_buffer = b""

    for mp3_bytes in speaking(audio_buffer.getvalue()):
        output_buffer += mp3_bytes
        yield mp3_bytes, state

    with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as f:
        f.write(output_buffer)
    
    state.conversation.append({"role": "assistant",
                    "content": {"path": f.name,
                                "mime_type": "audio/mp3"}})
    yield None, AppState(conversation=state.conversation)
```

この関数は：
1. ユーザーのオーディオをWAVファイルに変換
2. ユーザーのメッセージを会話履歴に追加
3. `speaking`関数を使用してチャットボットの応答を生成・ストリーミング
4. チャットボットの応答をMP3ファイルとして保存
5. チャットボットの応答を会話履歴に追加

注：`speaking`関数の実装はomni-miniプロジェクト固有のもので、[こちら](https://huggingface.co/spaces/gradio/omni-mini/blob/main/app.py#L116)で確認できます。

## Gradioアプリの構築

GradioのBlocks APIを使用して、すべてを一緒にしましょう：

```python
import gradio as gr

def start_recording_user(state: AppState):
    if not state.stopped:
        return gr.Audio(recording=True)

with gr.Blocks() as demo:
    with gr.Row():
        with gr.Column():
            input_audio = gr.Audio(
                label="入力オーディオ", sources="microphone", type="numpy"
            )
        with gr.Column():
            chatbot = gr.Chatbot(label="会話")
            output_audio = gr.Audio(label="出力オーディオ", streaming=True, autoplay=True)
    state = gr.State(value=AppState())

    stream = input_audio.stream(
        process_audio,
        [input_audio, state],
        [input_audio, state],
        stream_every=0.5,
        time_limit=30,
    )
    respond = input_audio.stop_recording(
        response,
        [state],
        [output_audio, state]
    )
    respond.then(lambda s: s.conversation, [state], [chatbot])

    restart = output_audio.stop(
        start_recording_user,
        [state],
        [input_audio]
    )
    cancel = gr.Button("会話を停止", variant="stop")
    cancel.click(lambda: (AppState(stopped=True), gr.Audio(recording=False)), None,
                [state, input_audio], cancels=[respond, restart])

if __name__ == "__main__":
    demo.launch()
```

このセットアップは、以下のユーザーインターフェースを作成します：
- ユーザーメッセージの録音用の入力オーディオコンポーネント
- 会話履歴を表示するチャットボットコンポーネント
- チャットボットの応答用の出力オーディオコンポーネント
- 会話停止とリセット用のボタン

アプリは0.5秒ごとのユーザーオーディオをストリーミングし、処理し、応答を生成し、会話履歴をその通りに更新します。

## 結論

このガイドは、Gradioとmini omniモデルを使用して会話型チャットボットアプリケーションを構築する方法を示しています。このフレームワークを使用して、さまざまなオーディオベースのチャットボットデモを作成できます。アプリケーションを動作させるためには、Hugging Face Spacesデモをご覧ください：https://huggingface.co/spaces/gradio/omni-mini

異なるモデル、オーディオ処理技術、またはユーザーインターフェースデザインを使用して、独自のユニークな会話型AI体験を作成するために自由に実験してください！
