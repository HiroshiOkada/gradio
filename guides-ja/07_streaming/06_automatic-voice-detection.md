# Groqによる自動音声検出対応のマルチモーダルGradioアプリ

Tags: AUDIO, STREAMING, CHATBOTS, VOICE

## はじめに

現代の音声アプリケーションは、自然でレスポンシブに感じられるべきであり、「クリックして録音」の従来のパターンを超える必要があります。Groqの高速推論能力を自動音声検出と組み合わせることで、ユーザーがAIと対話したいときにいつでも話すことができるより直感的な対話モデルを作成できます。

> クレジット：VADおよびGradioコードは[WillHeldのDiva-audio-chat](https://huggingface.co/spaces/WillHeld/diva-audio-chat/tree/main)にインスパイアされました。

このチュートリアルでは、自動音声検出を備えたマルチモーダルGradioとGroqアプリを作成する方法を学びます。アプリケーションのデモを含む完全なビデオチュートリアルもご覧いただけます：

<iframe width="560" height="315" src="https://www.youtube.com/embed/azXaioGdm2Q" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>

## 背景

現在、多くの音声アプリは、ユーザーが録音をクリックし、話し、そして録音を停止する方式で動作します。これは強力なデモになることができますが、音声との最も自然な対話モードは、アプリがユーザーが話しているタイミングを動的に検出する必要があり、録音ボタンを継続的にクリックせずに往復して話すことができます。

音声とテキストでの自然な対話を生成するには、動的で低遅延の応答が必要です。したがって、自動音声検出と高速推論の両方が必要です。@ricky0123/vad-webによる音声検出とGroqによるLLMの両方の要件を満たしています。Groqは稲妻のような速い応答を提供し、Gradioは印象的な機能的なアプリを簡単に作成することを可能にします。

このチュートリアルでは、AIが応答を開始および停止を自動的に検出してカロリー追跡アプリを構築する方法を示します。最後の食事のカロリー推定を提供できる質問を行い、独自のテキスト応答でガイドします。

## 主要コンポーネント

- **Gradio**: ウェブインターフェースとオーディオ処理機能を提供
- **@ricky0123/vad-web**: 音声活動検出を処理
- **Groq**: 自然な会話のための高速LLM推論を提供
- **Whisper**: 音声をテキストに文字起こし

### 環境の設定

まず、必須ライブラリをインストールしてインポートし、Groq APIを使用するためのクライアントを設定しましょう。以下のようにします：

`requirements.txt`
```
gradio
groq
numpy
soundfile
librosa
spaces
xxhash
datasets
```

`app.py`
```python
import groq
import gradio as gr
import soundfile as sf
from dataclasses import dataclass, field
import os

# Groqクライアントを安全に初期化
api_key = os.environ.get("GROQ_API_KEY")
if not api_key:
    raise ValueError("GROQ_API_KEY環境変数を設定してください。")
client = groq.Client(api_key=api_key)
```

ここでは、Groq APIと対話し、Gradioで洗練されたUIを構築し、オーディオデータを処理するための主要ライブラリを取得しています。環境変数に保存されたキーでGroq APIキーを安全にアクセスしています。これはAPIキーの漏洩を避けるためのセキュリティのベストプラクティスです。

---

### シームレスな会話のための状態管理

会話履歴を追跡する方法が必要で、チャットボットが過去の対話を覚え、録音が現在アクティブかどうかのような他の状態を管理する必要があります。これを行うために、`AppState`クラスを作成しましょう：

```python
@dataclass
class AppState:
    conversation: list = field(default_factory=list)
    stopped: bool = False
    model_outs: Any = None
```

`AppState`クラスは、会話履歴の管理と録音がオンかどうかを追跡するための便利なツールです。各インスタンスには独自の会話リストがあり、チャット履歴が各セッションに隔離されることを保証します。

---

### Groq上のWhisperによるオーディオの文字起こし

次に、Whisperを使用してユーザーのオーディオ入力をテキストに文字起こしする関数を作成します。これは強力な文字起こしモデルで、Groqでホストされています。この文字起こしは、入力に意味のある発話があるかどうかを判断するのにも役立ちます。以下のようにします：

```python
def transcribe_audio(client, file_name):
    if file_name is None:
        return None

    try:
        with open(file_name, "rb") as audio_file:
            response = client.audio.transcriptions.with_raw_response.create(
                model="whisper-large-v3-turbo",
                file=("audio.wav", audio_file),
                response_format="verbose_json",
            )
            completion = process_whisper_response(response.parse())
            return completion
    except Exception as e:
        print(f"文字起こしエラー: {e}")
        return f"文字起こしエラー: {str(e)}"
```

この関数はオーディオファイルを開き、詳細なJSON出力をリクエストしてGroqのWhisperモデルに送信します。verbose_jsonは、オーディオに発話が含まれているかどうかを判断する情報を取得するために必要です。APIリクエストに問題がある場合でも、アプリが完全にクラッシュしないように、潜在的なエラーも処理しています。

```python
def process_whisper_response(completion):
    """
    Whisperの文字起こし応答を処理し、no_speech_probに基づいてテキストまたはnullを返す
    
    引数:
        completion: Whisper文字起こし応答オブジェクト
        
    戻り値:
        strまたはNone: no_speech_prob <= 0.7の場合は文字起こしテキスト、それ以外の場合はNone
    """
    if completion.segments and len(completion.segments) > 0:
        no_speech_prob = completion.segments[0].get('no_speech_prob', 0)
        print("音声なし確率:", no_speech_prob)

        if no_speech_prob > 0.7:
            return None
            
        return completion.text.strip()
    
    return None
```

オーディオデータの応答も解釈する必要があります。process_whisper_response関数は、Whisperから結果の完了を取得し、オーディオが単なる背景ノイズだったか、実際の発話で文字起こしされたかどうかをチェックします。0.7のしきい値を使用してno_speech_probを解釈し、発話がない場合はNoneを返します。それ以外の場合は、人間からの会話応答のテキスト文字起こしを返します。

---

### LLM統合による会話インテリジェンスの追加

チャットボットには、自然に流れるインテリジェントでフレンドリーな応答を提供する必要があります。これにGroqホストのLlama-3.2を使用します：

```python
def generate_chat_completion(client, history):
    messages = []
    messages.append(
        {
            "role": "system",
            "content": "ユーザーとの会話の中で、(1)総カロリー、(2)グラム単位のタンパク質、炭水化物、脂肪、(3)食物繊維と糖含量を見積もり、提供するために質問してください。一度に*1つの質問のみ*を行ってください。会話的自然に保ってください。",
        }
    )

    for message in history:
        messages.append(message)

    try:
        completion = client.chat.completions.create(
            model="llama-3.2-11b-vision-preview",
            messages=messages,
        )
        return completion.choices[0].message.content
    except Exception as e:
        return f"チャット補完生成エラー: {str(e)}"
```

チャットボットの動作をガイドするシステムプロンプトを定義し、一度に1つの質問を行い、会話を自然に保つことを保証します。このセットアップには、アプリが任何の問題を優雅に処理できるようにするエラー処理も含まれています。

---

### ハンズフリー操作のための音声活動検出

チャットボットをハンズフリーにするために、音声活動検出（VAD）を追加して、誰かが話し始めるまたは話すのをやめるタイミングを自動的に検出します。JavaScriptでONNXを使用して実装する方法は以下の通りです：

```javascript
async function main() {
  const script1 = document.createElement("script");
  script1.src = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.14.0/dist/ort.js";
  document.head.appendChild(script1)
  const script2 = document.createElement("script");
  script2.onload = async () =>  {
    console.log("vadロード済み");
    var record = document.querySelector('.record-button');
    record.textContent = "話し始めるだけです！"
    
    const myvad = await vad.MicVAD.new({
      onSpeechStart: () => {
        var record = document.querySelector('.record-button');
        var player = document.querySelector('#streaming-out')
        if (record != null && (player == null || player.paused)) {
          record.click();
        }
      },
      onSpeechEnd: (audio) => {
        var stop = document.querySelector('.stop-button');
        if (stop != null) {
          stop.click();
        }
      }
    })
    myvad.start()
  }
  script2.src = "https://cdn.jsdelivr.net/npm/@ricky0123/vad-web@0.0.7/dist/bundle.min.js";
}
```

このスクリプトはVADモデルをロードし、録音を開始および停止する関数をセットアップします。ユーザーが話し始めると、録音がトリガーされ、話すのをやめると、録音が終了します。

---

### Gradioによるユーザーインターフェースの構築

さて、Gradioを使用して直感的で視覚的に魅力的なユーザーインターフェースを作成しましょう。このインターフェースには、音声をキャプチャするためのオーディオ入力、応答を表示するチャットウィンドウ、同期を維持する状態管理が含まれます。

```python
with gr.Blocks() as demo:
    with gr.Row():
        input_audio = gr.Audio(
            label="入力オーディオ",
            sources=["microphone"],
            type="numpy",
            streaming=False,
            waveform_options=gr.WaveformOptions(waveform_color="#B83A4B"),
        )
    with gr.Row():
        chatbot = gr.Chatbot(label="会話")
    state = gr.State(value=AppState())
demo.launch(theme=theme, js=js)
```

このコードブロックでは、Gradioの`Blocks`APIを使用して、オーディオ入力、チャット表示、アプリケーション状態マネージャーを備えたインターフェースを作成しています。波形のカスタムカラーは、素晴らしい視覚的タッチを追加します。

---

### 録音と応答の処理

最後に、録音と応答コンポーネントをリンクして、アプリがユーザー入力に滑らかに反応し、リアルタイムで応答を提供するようにします。

```python
    stream = input_audio.start_recording(
        process_audio,
        [input_audio, state],
        [input_audio, state],
    )
    respond = input_audio.stop_recording(
        response, [state, input_audio], [state, chatbot]
    )
```

これらの行は、録音の開始と停止、オーディオ入力の処理、応答の生成のイベントリスナーを設定します。これらのイベントをリンクすることで、ユーザーが単に話すだけで、チャットボットが他を処理する統合された体験を作成します。

---

## まとめ

1. アプリを開くと、VADシステムが自動的に初期化され、発話を待機してリスニング開始
2. 話し始めると、自動的に録音がトリガー
3. 話すのを止めると、録音終了し、以下のことを実行：
   - Whisperを使用してオーディオを文字起こし
   - 文字起こしされたテキストをLLMに送信
   - LLMがカロリー追跡に関する応答を生成
   - 応答がチャットインターフェースに表示
4. これにより、単に食事について話し、栄養コンテンツの即時フィードバックを得ることができる自然な往復会話が生成されます

このアプリは、レスポンシブで直感的な音声インターフェースを作成する方法を示しています。Groqの高速推論を自動音声検出と組み合わせることで、手動の録音コントロールの必要性を排除しつつ、高品質な対話を維持しています。結果は、ユーザーが人間栄養士のように自然に話せる実用的なカロリー追跡アシスタントです。

GitHubリポジトリへのリンク：[Groq Gradio Basics](https://github.com/bklieger-groq/gradio-groq-basics/tree/main/calorie-tracker)
