# AI生成オーディオのストリーミング

Tags: AUDIO, STREAMING

このガイドでは、Gradioのオーディオ出力ストリーミングを紹介する革新的なAIアプリケーションを構築します。話す[マジック8ボール](https://en.wikipedia.org/wiki/Magic_8_Ball) 🎱 を構築します

マジック8ボールは、振るとあらゆる質問に答えるおもちゃです。私たちのアプリケーションも同じことをしますが、応答も話すことができます！

このブログ投稿ではすべての実装詳細をカバーしませんが、コードは[Hugging Face Spaces](https://huggingface.co/spaces/gradio/magic-8-ball)で自由に利用可能です。

## 概要

クラシックなマジック8ボールと同様に、ユーザーは口頭で質問し、応答を待つ必要があります。内部では、Whisperを使用してオーディオを文字起こしし、LLMを使用してマジック8ボールスタイルの回答を生成します。最後に、Parler TTSを使用して応答を音声で読み上げます。

## UI

まずUIを定義し、すべてのPythonロジックのプレースホルダーを配置します。

```python
import gradio as gr

with gr.Blocks() as block:
    gr.HTML(
        f"""
        <h1 style='text-align: center;'> マジック8ボール 🎱 </h1>
        <h3 style='text-align: center;'> 質問して知恵を受け取ろう </h3>
        <p style='text-align: center;'> Powered by <a href="https://github.com/huggingface/parler-tts"> Parler-TTS</a>
        """
    )
    with gr.Group():
        with gr.Row():
            audio_out = gr.Audio(label="音声応答", streaming=True, autoplay=True)
            answer = gr.Textbox(label="回答")
            state = gr.State()
        with gr.Row():
            audio_in = gr.Audio(label="質問を話す", sources="microphone", type="filepath")

    audio_in.stop_recording(generate_response, audio_in, [state, answer, audio_out])\
        .then(fn=read_response, inputs=state, outputs=[answer, audio_out])

block.launch()
```

出力AudioとTextboxコンポーネントと入力Audioコンポーネントを別の行に配置しています。サーバーからオーディオをストリーミングするために、出力Audioコンポーネントで`streaming=True`を設定します。また、`autoplay=True`を設定して、オーディオが準備でき次第再生されるようにします。
Audio入力コンポーネントの`stop_recording`イベントを使用して、ユーザーがマイクでの録音を停止したときにアプリケーションのロジックをトリガーします。

ロジックを2つの部分に分離しています。まず、`generate_response`は録音されたオーディオを受け取り、それを文字起こしし、LLMで応答を生成します。応答を`gr.State`変数に保存し、その後オーディオを生成する`read_response`関数に渡します。

この2つの部分で行っているのは、`read_response`のみがGPUを必要とするからです。アプリはHugging Facesの[ZeroGPU](https://huggingface.co/zero-gpu-explorers)で実行されます。これは時間ベースのクォータを持っています。応答の生成はHugging FaceのInference APIで実行できるため、そのコードをGPU関数に含めるべきではありません。それは無駄にGPUクォータを消費します。

## ロジック

前述したように、[Hugging FaceのInference API](https://huggingface.co/docs/huggingface_hub/guides/inference)を使用して、オーディオを文字起こしし、LLMから応答を生成します。クライアントをインスタンス化した後、`automatic_speech_recognition`メソッドを使用します（これはHugging FaceのInferenceサーバーで実行されているWhisperを自動的に使用します）オーディオを文字起こしします。その後、質問をLLM（Mistal-7B-Instruct）に渡して応答を生成します。システムメッセージでLLMにマジック8ボールとして行動させるようプロンプトします。

`generate_response`関数は、出力TextboxとAudioコンポーネントにも空の更新を送信します（`None`を返す）。これは、Gradioの進捗トラッカーをコンポーネント上に表示したいが、オーディオが準備できるまで回答を表示したくないからです。

```python
from huggingface_hub import InferenceClient

client = InferenceClient(token=os.getenv("HF_TOKEN"))

def generate_response(audio):
    gr.Info("オーディオを文字起こし中", duration=5)
    question = client.automatic_speech_recognition(audio).text

    messages = [{"role": "system", "content": ("あなたはマジック8ボールです。"
                                               "誰かが状況や質問を提示するので、あなたの仕事は"
                                               "'好奇心は猫を殺す'や'早起きは三文の得'などの難解な教訓やことわざで答えることです。"
                                               "回答は短くし、応答に'Magic 8 Ball'というフレーズを含めないでください。"
                                               "質問が意味をなさない場合やトピックから外れている場合は、'馬鹿な質問には馬鹿な答え'と答えてください。"
                                               "例えば、'マジック8ボール、犬を飼うべきか？'、'犬はあなたのために準備できていますが、あなたは犬のために準備できていますか？'")},
                {"role": "user", "content": f"マジック8ボール、この質問に答えてください - {question}"}]
    
    response = client.chat_completion(messages, max_tokens=64, seed=random.randint(1, 5000),
                                      model="mistralai/Mistral-7B-Instruct-v0.3")

    response = response.choices[0].message.content.replace("Magic 8 Ball", "").replace(":", "")
    return response, None, None
```

テキスト応答が準備できたので、Parler TTSで音声読み上げします。`read_response`関数は、オーディオの次のチャンクが準備でき次第yieldするPythonジェネレーターになります。

機能抽出には[Mini v0.1](https://huggingface.co/parler-tts/parler_tts_mini_v0.1)を使用しますが、音声には[Jennyファインチューンバージョン](https://huggingface.co/parler-tts/parler-tts-mini-jenny-30H)を使用します。これは、generation間で音声を一貫させるためです。

transformersでオーディオをストリーミングするには、カスタムStreamerクラスが必要です。実装は[こちら](https://huggingface.co/spaces/gradio/magic-8-ball/blob/main/streamer.py)で確認できます。さらに、バックエンドからより速くストリーミングできるように、出力をバイトに変換します。

```python
from streamer import ParlerTTSStreamer
from transformers import AutoTokenizer, AutoFeatureExtractor, set_seed
import numpy as np
import spaces
import torch
from threading import Thread


device = "cuda:0" if torch.cuda.is_available() else "mps" if torch.backends.mps.is_available() else "cpu"
torch_dtype = torch.float16 if device != "cpu" else torch.float32

repo_id = "parler-tts/parler_tts_mini_v0.1"

jenny_repo_id = "ylacombe/parler-tts-mini-jenny-30H"

model = ParlerTTSForConditionalGeneration.from_pretrained(
    jenny_repo_id, torch_dtype=torch_dtype, low_cpu_mem_usage=True
).to(device)

tokenizer = AutoTokenizer.from_pretrained(repo_id)
feature_extractor = AutoFeatureExtractor.from_pretrained(repo_id)

sampling_rate = model.audio_encoder.config.sampling_rate
frame_rate = model.audio_encoder.config.frame_rate

@spaces.GPU
def read_response(answer):

    play_steps_in_s = 2.0
    play_steps = int(frame_rate * play_steps_in_s)

    description = "Jenny speaks at an average pace with a calm delivery in a very confined sounding environment with clear audio quality."
    description_tokens = tokenizer(description, return_tensors="pt").to(device)

    streamer = ParlerTTSStreamer(model, device=device, play_steps=play_steps)
    prompt = tokenizer(answer, return_tensors="pt").to(device)

    generation_kwargs = dict(
        input_ids=description_tokens.input_ids,
        prompt_input_ids=prompt.input_ids,
        streamer=streamer,
        do_sample=True,
        temperature=1.0,
        min_new_tokens=10,
    )

    set_seed(42)
    thread = Thread(target=model.generate, kwargs=generation_kwargs)
    thread.start()

    for new_audio in streamer:
        print(f"Sample of length: {round(new_audio.shape[0] / sampling_rate, 2)} seconds")
        yield answer, numpy_to_mp3(new_audio, sampling_rate=sampling_rate)
```

## 結論

最終アプリケーションは[こちら](https://huggingface.co/spaces/gradio/magic-8-ball)で確認できます！
