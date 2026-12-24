# ビデオからのストリーミング物体検出

Tags: VISION, STREAMING, VIDEO

このガイドでは、[RT-DETR](https://huggingface.co/docs/transformers/en/model_doc/rt_detr)モデルを使用して、ユーザーがアップロードしたビデオ内の物体を検出します。Gradio 5.0で導入された新しいビデオストリーミング機能を使用して、サーバーから結果をストリーミングします。

![video_object_detection_stream_latest](https://github.com/user-attachments/assets/4e27ac58-5ded-495d-9e0d-5e87e68b1355)

## モデルのセットアップ

まず、システムに次の依存関係をインストールします：

```
opencv-python
torch
transformers>=4.43.0
spaces
```

その後、Hugging Face Hubからモデルをダウンロードします：

```python
from transformers import RTDetrForObjectDetection, RTDetrImageProcessor

image_processor = RTDetrImageProcessor.from_pretrained("PekingU/rtdetr_r50vd")
model = RTDetrForObjectDetection.from_pretrained("PekingU/rtdetr_r50vd").to("cuda")
```

モデルをGPUに移動します。モデルをHugging Face Spacesにデプロイし、[無料のZeroGPUクラスター](https://huggingface.co/zero-gpu-explorers)で推論を実行します。

## 推論関数

推論関数は、ビデオと desired 信頼度閾値を受け取ります。
物体検出モデルは、多くの物体を特定し、各物体に信頼度スコアを割り当てます。信頼度が低いほど、偽陽性の可能性が高くなります。そのため、ユーザーが信頼度閾値を設定できるようにします。

関数はビデオのフレームをイテレートし、各フレームでRT-DETRモデルを実行します。
その後、フレーム内の各検出された物体の境界ボックスを描画し、フレームを新しい出力ビデオに保存します。
関数は、2秒ごとのチャンクで各出力ビデオをyieldします。

ZeroGPUで推論時間をできるだけ低く保つために（時間ベースのクォータがあるため）、
出力ビデオの元のフレームレートを半分に減らし、モデルを実行する前に入力フレームを元のサイズの半分にリサイズします。

推論関数のコードは以下にあります - 部分ごとに確認していきます。

```python
import spaces
import cv2
from PIL import Image
import torch
import time
import numpy as np
import uuid

from draw_boxes import draw_bounding_boxes

SUBSAMPLE = 2

@spaces.GPU
def stream_object_detection(video, conf_threshold):
    cap = cv2.VideoCapture(video)

    # mp4ビデオを出力することを意味します
    video_codec = cv2.VideoWriter_fourcc(*"mp4v") # type: ignore
    fps = int(cap.get(cv2.CAP_PROP_FPS))

    desired_fps = fps // SUBSAMPLE
    width  = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)) // 2
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT)) // 2

    iterating, frame = cap.read()

    n_frames = 0

    # UUIDを使用して一意のビデオファイルを作成
    output_video_name = f"output_{uuid.uuid4()}.mp4"

    # 出力ビデオ
    output_video = cv2.VideoWriter(output_video_name, video_codec, desired_fps, (width, height)) # type: ignore
    batch = []

    while iterating:
        frame = cv2.resize( frame, (0,0), fx=0.5, fy=0.5)
        frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        if n_frames % SUBSAMPLE == 0:
            batch.append(frame)
        if len(batch) == 2 * desired_fps:
            inputs = image_processor(images=batch, return_tensors="pt").to("cuda")

            with torch.no_grad():
                outputs = model(**inputs)

            boxes = image_processor.post_process_object_detection(
                outputs,
                target_sizes=torch.tensor([(height, width)] * len(batch)),
                threshold=conf_threshold)
            
            for i, (array, box) in enumerate(zip(batch, boxes)):
                pil_image = draw_bounding_boxes(Image.fromarray(array), box, model, conf_threshold)
                frame = np.array(pil_image)
                # RGBをBGRに変換
                frame = frame[:, :, ::-1].copy()
                output_video.write(frame)

            batch = []
            output_video.release()
            yield output_video_name
            output_video_name = f"output_{uuid.uuid4()}.mp4"
            output_video = cv2.VideoWriter(output_video_name, video_codec, desired_fps, (width, height)) # type: ignore

        iterating, frame = cap.read()
        n_frames += 1
```

1. **ビデオからの読み込み**

Pythonでビデオを作成するための業界標準の1つはOpenCVなので、このアプリで使用します。

`cap`変数は入力ビデオから読み取りを行う方法です。`cap.read()`を呼び出すたびに、ビデオの次のフレームを読み取っています。

Gradioでビデオをストリーミングするには、出力ビデオの各「チャンク」に対して別のビデオファイルをyieldする必要があります。
`output_video = cv2.VideoWriter(output_video_name, video_codec, desired_fps, (width, height))`行で、書き込む次のビデオファイルを作成します。`video_codec`はビデオファイルの種類を指定する方法です。現在、ビデオストリーミングでは「mp4」と「ts」ファイルのみがサポートされています。

2. **推論ループ**

ビデオの各フレームについて、サイズを半分にリサイズします。OpenCVは`BGR`形式でファイルを读取するため、transformersの期待される`RGB`形式に変換します。これがwhileループの最初の2行で行っていることです。

間隔を置いてフレームを取り、`batch`リストに追加して、出力ビデオの元のFPSの半分にします。バッチが2秒のビデオをカバーすると、モデルを実行します。2秒のしきい値は、各バッチの処理時間を小さく保ち、ビデオをサーバーでスムーズに表示できるように選択されました。また、多くの個別の順伝播を必要としません。Gradioでビデオストリーミングを適切に機能させるには、バッチサイズを少なくとも1秒にする必要があります。

モデルの順伝播を実行し、その後、`post_process_object_detection`メソッドを使用して、検出された境界ボックスを入力フレームのサイズに合わせてスケーリングします。

境界ボックスを描画するためにカスタム関数を使用します（ソース[こちら](https://huggingface.co/spaces/gradio/rt-detr-object-detection/blob/main/draw_boxes.py#L14)）。その後、出力ビデオに書き戻す前に`RGB`から`BGR`に変換する必要があります。

バッチの処理が完了したら、次のバッチ用の新しい出力ビデオファイルを作成します。

## Gradioデモ

UIコードは他のGradioアプリと非常によく似ています。
ユーザーが入力と出力ビデオを並んで見られるように、標準的な2カラムレイアウトを使用します。

ストリーミングを機能させるには、出力ビデオで`streaming=True`を設定する必要があります。ビデオを自動再生に設定する必要はありませんが、ユーザーにとってより良い体験になります。

```python
import gradio as gr

with gr.Blocks() as app:
    gr.HTML(
        """
    <h1 style='text-align: center'>
    <a href='https://huggingface.co/PekingU/rtdetr_r101vd_coco_o365' target='_blank'>RT-DETR</a>によるビデオ物体検出
    </h1>
    """)
    with gr.Row():
        with gr.Column():
            video = gr.Video(label="ビデオソース")
            conf_threshold = gr.Slider(
                label="信頼度閾値",
                minimum=0.0,
                maximum=1.0,
                step=0.05,
                value=0.30,
            )
        with gr.Column():
            output_video = gr.Video(label="処理済みビデオ", streaming=True, autoplay=True)

    video.upload(
        fn=stream_object_detection,
        inputs=[video, conf_threshold],
        outputs=[output_video],
    )


```

## 結論

Hugging Face Spacesでホストされているデモは[こちら](https://huggingface.co/spaces/gradio/rt-detr-object-detection)でご確認いただけます。

また、以下のページにも埋め込まれています

$demo_rt-detr-object-detection
