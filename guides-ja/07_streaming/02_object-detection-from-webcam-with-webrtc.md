# FastRTCによるWebカメラストリームからのリアルタイム物体検出

Tags: VISION, STREAMING, WEBCAM

このガイドでは、YOLOv10を使用して、ユーザーのWebカメラフィードからGradioでリアルタイム物体検出を実行します。Gradioチームのコンパニオンライブラリである[FastRTC](https://fastrtc.org/)を使用して、低遅延ストリーミングWebアプリケーションを構築します。完成した製品は以下でご覧いただけます：

<video src="https://github.com/user-attachments/assets/4584cec6-8c1a-401b-9b61-a4fe0718b558" controls
height="600" width="600" style="display: block; margin: auto;" autoplay="true" loop="true">
</video>

## セットアップ

まず、すべての依存関係をインストールします。次の行を`requirements.txt`ファイルに追加し、`pip install -r requirements.txt`を実行します：

```bash
opencv-python
fastrtc
onnxruntime-gpu
```

YOLOv10推論を高速化するためにONNXランタイムを使用します。このガイドはGPUにアクセスできることを前提としています。ない場合は、`onnxruntime-gpu`を`onnxruntime`に変更します。GPUがない場合、モデルの動作が遅くなり、デモがカクつきます。

画像操作にOpenCVを使用し、[WebRTC](https://webrtc.org/)プロトコルを使用してほぼゼロの遅延を実現します。

**注**: クラウドプロバイダーのいずれかにこのアプリをデプロイする場合、Hugging Faceトークンを使用してTURNサーバーに接続する必要があります。詳しくは、この[ガイド](https://fastrtc.org/deployment/)をご覧ください。TURNサーバーに詳しくない場合は、この[ガイド](https://www.twilio.com/docs/stun-turn/faq#faq-what-is-nat)を参照してください。

## 推論関数

YOLOv10モデルをHugging Faceハブからダウンロードし、このモデルを使用するためのカスタム推論クラスをインスタンス化します。

推論クラスのの実装はこのガイドではカバーされませんが、興味がある場合は[こちら](https://huggingface.co/spaces/freddyaboulton/webrtc-yolov10n/blob/main/inference.py#L9)でソースコードを確認できます。この実装は、この[GitHubリポジトリ](https://github.com/ibaiGorordo/ONNX-YOLOv8-Object-Detection)から非常に借用しています。

`yolov10-n`バリアントを使用するのは、遅延が最低だからです。YOLOv10 GitHubリポジトリのREADMEの[パフォーマンス](https://github.com/THU-MIG/yolov10?tab=readme-ov-file#performance)セクションをご覧ください。

```python
from huggingface_hub import hf_hub_download
from inference import YOLOv10

model_file = hf_hub_download(
    repo_id="onnx-community/yolov10n", filename="onnx/model.onnx"
)

model = YOLOv10(model_file)

def detection(image, conf_threshold=0.3):
    image = cv2.resize(image, (model.input_width, model.input_height))
    new_image = model.detect_objects(image, conf_threshold)
    return new_image
```

推論関数`detection`は、Webカメラからのnumpy配列と desired 信頼度閾値を受け取ります。YOLOのような物体検出モデルは、多くの物体を特定し、それぞれに信頼度スコアを割り当てます。信頼度が低いほど、偽陽性の可能性が高くなります。ユーザーが信頼度閾値を調整できるようにします。

関数は、境界ボックス内のすべての検出された物体を含む同じ入力画像に対応するnumpy配列を返します。

## Gradioデモ

Gradioデモはシンプルですが、いくつかの特定の機能を実装します：

1. WebRTCを使用した入出力のサーバーへの送受信を確実にするために`WebRTC`カスタムコンポーネントを使用します。
2. [WebRTC](https://github.com/freddyaboulton/gradio-webrtc)コンポーネントが入力と出力の両方として機能します。
3. `stream`イベントの`time_limit`パラメータを利用します。このパラメータは、各ユーザーのストリームの処理時間を設定します。スペースのようなマルチユーザー環境では、この期間後に現在のユーザーのストリームの処理を停止し、次に進みます。

また、Webカメラとスライダーをページに中央に配置するためにカスタムCSSを適用します。

```python
import gradio as gr
from fastrtc import WebRTC

css = """.my-group {max-width: 600px !important; max-height: 600px !important;}
         .my-column {display: flex !important; justify-content: center !important; align-items: center !important;}"""

with gr.Blocks(css=css) as demo:
    gr.HTML(
        """
        <h1 style='text-align: center'>
        YOLOv10 Webカメラストリーム (WebRTCで動作 ⚡️)
        </h1>
        """
    )
    with gr.Column(elem_classes=["my-column"]):
        with gr.Group(elem_classes=["my-group"]):
            image = WebRTC(label="ストリーム", rtc_configuration=rtc_configuration)
            conf_threshold = gr.Slider(
                label="信頼度閾値",
                minimum=0.0,
                maximum=1.0,
                step=0.05,
                value=0.30,
            )

        image.stream(
            fn=detection, inputs=[image, conf_threshold], outputs=[image], time_limit=10
        )

if __name__ == "__main__":
    demo.launch()
```

## 結論

アプリはHugging Face Spacesで[こちら](https://huggingface.co/spaces/freddyaboulton/webrtc-yolov10n)でホストされています。

このアプリを使用して、Gradioでリアルタイムの画像アプリケーションを構築するための出発点とすることができます。質問や問題が発生した場合は、スペースまたは[FastRTC GitHubリポジトリ](https://github.com/gradio-app/fastrtc)でissueを開いてください。
