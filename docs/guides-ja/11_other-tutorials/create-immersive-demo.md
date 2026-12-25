# FastRTCでリアルタイム没入型オーディオ+ビデオデモを作成

Tags: REAL-TIME, IMMERSIVE, FASTRTC, VIDEO, AUDIO, STREAMING, GEMINI, WEBRTC

FastRTCは、WebRTCを介して低遅延リアルタイムアプリを構築できるライブラリです。このガイドでは、Geminiが美術批評家となり、アップロードした美術作品を批評する楽しいデモを実装します：
- ウェブカメラとマイクをGeminiリアルタイムセッションにストリーミング
- 定期的なビデオフレーム（およびオプションのアップロードされた画像）をモデルに送信
- モデルのオーディオ応答をリアルタイムでストリーミング
- 洗練されたフルスクリーンGradio `WebRTC` UIを作成

### 構築するもの
<video autoplay loop>
  <source src="https://github.com/gradio-app/gradio/blob/main/guides/assets/art-critic.mp4?raw=true" type="video/mp4" />
</video>

### 前提条件
- Python 3.10+
- Gemini APIキー: `GEMINI_API_KEY`

依存関係をインストールします：

```bash
pip install "fastrtc[vad, tts]" gradio google-genai python-dotenv websockets pillow
```

## 1) オーディオと画像のエンコーダー

オーディオをbase64エンコードデータとして、画像をbase64エンコードJPEGとして送信するためのエンコーダー関数。

```python
import base64
import numpy as np
from io import BytesIO
from PIL import Image

def encode_audio(data: np.ndarray) -> dict:
    """Gemini用にオーディオデータ（int16 mono）をエンコード。"""
    return {
        "mime_type": "audio/pcm",
        "data": base64.b64encode(data.tobytes()).decode("UTF-8"),
    }

def encode_image(data: np.ndarray) -> dict:
    with BytesIO() as output_bytes:
        pil_image = Image.fromarray(data)
        pil_image.save(output_bytes, "JPEG")
        bytes_data = output_bytes.getvalue()
    base64_str = str(base64.b64encode(bytes_data), "utf-8")
    return {"mime_type": "image/jpeg", "data": base64_str}
```

## 2) Geminiオーディオ-ビデオハンドラーの実装

このハンドラーは：
- 起動時にGeminiライブセッションを開く
- Geminiからのストリーミングオーディオを受信し、クライアントに戻す
- マイクオーディオが到着するたびに送信
- ビデオフレームを最大1秒に1回送信（APIのフロodingを避けるため）
- オプションでアップロードされた画像（`gr.Image`）をウェブカメラフレームと共に送信

```python
import asyncio
import os
import time
import numpy as np
import websockets
from dotenv import load_dotenv
from google import genai
from fastrtc import AsyncAudioVideoStreamHandler, wait_for_item, WebRTCError

load_dotenv()

class GeminiHandler(AsyncAudioVideoStreamHandler):
    def __init__(self) -> None:
        super().__init__(
            "mono",
            output_sample_rate=24000,
            input_sample_rate=16000,
        )
        self.audio_queue = asyncio.Queue()
        self.video_queue = asyncio.Queue()
        self.session = None
        self.last_frame_time = 0.0
        self.quit = asyncio.Event()

    def copy(self) -> "GeminiHandler":
        return GeminiHandler()

    async def start_up(self):
        await self.wait_for_args()
        api_key = self.latest_args[3]
        hf_token = self.latest_args[4]
        if hf_token is None or hf_token == "":
            raise WebRTCError("HFトークンが必要です")
        os.environ["HF_TOKEN"] = hf_token
        client = genai.Client(
            api_key=api_key, http_options={"api_version": "v1alpha"}
        )
        config = {"response_modalities": ["AUDIO"], "system_instruction": "アップロードされた画像として美術作品を批評する美術批評家です。ユーモラスで軽妙な方法で美術作品を批評してください。簡潔に、要点を述べてください。フレンドリーで魅力的に。役立つように。ユーモラスで軽妙に。"}
        async with client.aio.live.connect(
            model="gemini-2.0-flash-exp",
            config=config,
        ) as session:
            self.session = session
            while not self.quit.is_set():
                turn = self.session.receive()
                try:
                    async for response in turn:
                        if data := response.data:
                            audio = np.frombuffer(data, dtype=np.int16).reshape(1, -1)
                        self.audio_queue.put_nowait(audio)
                except websockets.exceptions.ConnectionClosedOK:
                    print("接続が閉じられました")
                    break

    # ビデオ：フレームを受信し（オプション）、Geminiに送信
    async def video_receive(self, frame: np.ndarray):
        self.video_queue.put_nowait(frame)
        if self.session and (time.time() - self.last_frame_time > 1.0):
            self.last_frame_time = time.time()
            await self.session.send(input=encode_image(frame))
            # WebRTCコンポーネントと共にアップロードされた画像がある場合、
            # it will be available in latest_args[2]
            if self.latest_args[2] is not None:
                await self.session.send(input=encode_image(self.latest_args[2]))

    async def video_emit(self) -> np.ndarray:
        frame = await wait_for_item(self.video_queue, 0.01)
        if frame is not None:
            return frame
        # 最初のフレームを待機しながらのフォールバック
        return np.zeros((100, 100, 3), dtype=np.uint8)

    # オーディオ：マイクオーディオをGeminiに転送
    async def receive(self, frame: tuple[int, np.ndarray]) -> None:
        _, array = frame
        array = array.squeeze()  # (num_samples,)
        audio_message = encode_audio(array)
        if self.session:
            await self.session.send(input=audio_message)

    # オーディオ：Geminiのオーディオをクライアントに戻す
    async def emit(self):
        array = await wait_for_item(self.audio_queue, 0.01)
        if array is not None:
            return (self.output_sample_rate, array)
        return array

    async def shutdown(self) -> None:
        if self.session:
            self.quit.set()
            await self.session.close()
            self.quit.clear()
```

## 3) ストリームとGradio UIのセットアップ

`WebRTC`コンポーネント alongside 任意の`gr.Image`入力を追加します。ハンドラーは、Geminiにフレームを送信する際に`self.latest_args[1]`でこれにアクセスします。

```python
import gradio as gr
from fastrtc import Stream, WebRTC, get_hf_turn_credentials


stream = Stream(
    handler=GeminiHandler(),
    modality="audio-video",
    mode="send-receive",
    server_rtc_configuration=get_hf_turn_credentials(ttl=600*10000),
    rtc_configuration=get_hf_turn_credentials(),
    additional_inputs=[
        gr.Markdown(
            "## 🎨 美術批評家\n\n"
            "美術作品の画像を提供するか、ウェブカメラに держите、Geminiがそれを批評します。"
            "Gemini APIキーを取得するには、[Gemini API Key](https://aistudio.google.com/apikey)ページにアクセスしてください。"
            "HFトークンを取得するには、[HF Token](https://huggingface.co/settings/tokens)ページにアクセスしてください。"
        ),
        gr.Image(label="美術作品", value="mona_lisa.jpg", type="numpy", sources=["upload", "clipboard"]),
        gr.Textbox(label="Gemini APIキー", type="password"),
        gr.Textbox(label="HFトークン", type="password"),
    ],
    ui_args={
        "icon": "https://www.gstatic.com/lamda/images/gemini_favicon_f069958c85030456e93de685481c559f160ea06b.png",
        "pulse_color": "rgb(255, 255, 255)",
        "icon_button_color": "rgb(255, 255, 255)",
        "title": "Geminiオーディオビデオチャット",
    },
    time_limit=90,
    concurrency_limit=5,
)

if __name__ == "__main__":
    stream.ui.launch()

```

### リファレンス
- Geminiオーディオビデオチャット参照コード：[Hugging Faceスペース](https://huggingface.co/spaces/gradio/gemini-audio-video/blob/main/app.py)
- FastRTCドキュメント：`https://fastrtc.org`
- オーディオ+ビデオユーザーガイド：`https://fastrtc.org/userguide/audio-video/`
- Gradioコンポーネント統合：`https://fastrtc.org/userguide/gradio/`
- クックブック（ライブデモ+コード）：`https://fastrtc.org/cookbook/`
