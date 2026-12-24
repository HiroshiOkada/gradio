# Hugging FaceでのGradioとONNX

関連スペース: https://huggingface.co/spaces/onnx/EfficientNet-Lite4
Tags: ONNX, SPACES
Gradioおよび<a href="https://onnx.ai/">ONNX</a>チームによって貢献

## はじめに

このガイドでは、以下の内容について説明します：

- ONNX、ONNXモデルズー、Gradio、Hugging Faceスペースの紹介
- EfficientNet-Lite4のGradioデモをセットアップする方法
- Hugging FaceのONNX組織用に独自のGradioデモを貢献する方法

以下はONNXモデルの[例](https://onnx-efficientnet-lite4.hf.space/)です。

## ONNXモデルズーとは？

Open Neural Network Exchange（[ONNX](https://onnx.ai/)）は、機械学習モデルを表現するためのオープンな標準フォーマットです。ONNXは、多くのフレームワークやツールでそれを実装したパートナーコミュニティによってサポートされています。例えば、TensorFlowやPyTorchでモデルを学習した場合、ONNXに変換するのは簡単で、そこからONNX Runtimeのようなエンジン/コンパイラを使用してさまざまなデバイスで実行できます。

[ONNXモデルズー](https://github.com/onnx/models)は、コミュニティメンバーによって貢献された、ONNXフォーマットでの最先端の事前学習済みモデルのコレクションです。各モデルには、モデルの学習と推論を実行するためのJupyterノートブックが添付されています。ノートブックはPythonで記述されており、トレーニングデータセットへのリンクや、モデルアーキテクチャを説明するオリジナルの論文への参照が含まれています。

## Hugging FaceスペースとGradioとは？

### Gradio

Gradioを使用すると、ユーザーはPythonコードだけで機械学習モデルをウェブアプリとしてデモできます。GradioはPython関数をユーザーインターフェースにラップし、デモはJupyterノートブック、Colabノートブック内で起動でき、また自分のウェブサイトに埋め込んでHugging Faceスペースで無料でホストできます。

[こちら](https://gradio.app/getting_started)から始めましょう。

### Hugging Faceスペース

Hugging FaceスペースはGradioデモの無料ホスティングオプションです。スペースには3つのSDKオプションがあります：Gradio、Streamlit、およびStatic HTMLデモ。スペースは公開または非公開にでき、ワークフローはGitHubリポジトリに似ています。Hugging Faceには現在2000以上のスペースがあります。スペースの詳細については[こちら](https://huggingface.co/spaces/launch)をご覧ください。

### Hugging Faceモデル

Hugging FaceモデルズーはONNXモデルもサポートしており、ONNXモデルは[ONNXタグ](https://huggingface.co/models?library=onnx&sort=downloads)でフィルタリングできます。

## Hugging FaceはONNXモデルズーにどのように貢献したのか？

ONNXモデルズーには、ユーザーがモデルをテストするための多くのJupyterノートブックがあります。以前は、ユーザーはモデルを自分でダウンロードして、ローカルでそれらのノートブックを実行する必要がありました。Hugging Faceにより、テストプロセスははるかにシンプルでユーザーフレンドリーになりました。ユーザーはHugging Faceスペースで特定のONNXモデルズーモデルを簡単に試し、ローカルに何もダウンロードせずに、ONNX Runtimeで駆動されるGradioによるクイックデモを実行できます。なお、ONNXにはさまざまなランタイムがあります。例：[ONNX Runtime](https://github.com/microsoft/onnxruntime)、[MXNet](https://github.com/apache/incubator-mxnet)。

## ONNXランタイムの役割は何ですか？

ONNXランタイムは、クロスプラットフォームの推論およびトレーニング用の機械学習アクセラレーターです。これにより、Hugging FaceでのONNXモデルズーモデルのライブGradioデモが可能になります。

ONNXランタイムの推論は、より迅速な顧客体験とコスト削減を可能にし、PyTorchやTensorFlow/Kerasなどのディープラーニングフレームワークだけでなく、scikit-learn、LightGBM、XGBoostなどの古典的機械学習ライブラリのモデルもサポートします。ONNXランタイムは、さまざまなハードウェア、ドライバ、オペレーティングシステムと互換性があり、適用可能な箇所ではハードウェアアクセラレーターを活用し、グラフ最適化と変換によって最適なパフォーマンスを提供します。詳細については[公式サイト](https://onnxruntime.ai/)をご覧ください。

## EfficientNet-Lite4のGradioデモのセットアップ

EfficientNet-Lite 4は、EfficientNet-Liteモデルセットの最大バリアントで最も正確なものです。それは整数のみ量子化モデルで、EfficientNetモデルの中で最高の精度を生み出します。80.4%のImageNetトップ-1精度を達成しながら、Pixel 4 CPUでリアルタイム（例：30ms/画像）で実行し続けます。詳細は[モデルカード](https://github.com/onnx/models/tree/main/vision/classification/efficientnet-lite4)をお読みください。

ここでは、Gradioを使用してEfficientNet-Lite4の例のデモをセットアップする方法を説明します。

まず、依存関係をインポートし、ONNXモデルズーからefficientnet-lite4モデルをダウンロードして読み込みます。次に、labels_map.txtファイルからラベルを読み込みます。その後、前処理関数をセットアップし、モデルを推論用に読み込み、推論関数をセットアップします。最後に、推論関数をGradioインターフェースにラップして、ユーザーが対話できるようにします。完全なコードは以下をご覧ください。

```python
import numpy as np
import math
import matplotlib.pyplot as plt
import cv2
import json
import gradio as gr
from huggingface_hub import hf_hub_download
from onnx import hub
import onnxruntime as ort

# ONNXモデルズーからONNXモデルをロード
model = hub.load("efficientnet-lite4")
# ラベルテキストファイルをロード
labels = json.load(open("labels_map.txt", "r"))

# 画像ファイルの次元を224x224に設定し、画像の中央からリサイズおよび切り抜き
def pre_process_edgetpu(img, dims):
    output_height, output_width, _ = dims
    img = resize_with_aspectratio(img, output_height, output_width, inter_pol=cv2.INTER_LINEAR)
    img = center_crop(img, output_height, output_width)
    img = np.asarray(img, dtype='float32')
    # jpgのピクセル値を[0 - 255]から[-1.0 - 1.0]のfloat配列に変換
    img -= [127.0, 127.0, 127.0]
    img /= [128.0, 128.0, 128.0]
    return img

# 比率を維持しながら画像をリサイズ
def resize_with_aspectratio(img, out_height, out_width, scale=87.5, inter_pol=cv2.INTER_LINEAR):
    height, width, _ = img.shape
    new_height = int(100. * out_height / scale)
    new_width = int(100. * out_width / scale)
    if height > width:
        w = new_width
        h = int(new_height * height / width)
    else:
        h = new_height
        w = int(new_width * width / height)
    img = cv2.resize(img, (w, h), interpolation=inter_pol)
    return img

# 与えられた高さと幅に基づいて画像の中央から切り抜き
def center_crop(img, out_height, out_width):
    height, width, _ = img.shape
    left = int((width - out_width) / 2)
    right = int((width + out_width) / 2)
    top = int((height - out_height) / 2)
    bottom = int((height + out_height) / 2)
    img = img[top:bottom, left:right]
    return img


sess = ort.InferenceSession(model)

def inference(img):
  img = cv2.imread(img)
  img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)

  img = pre_process_edgetpu(img, (224, 224, 3))

  img_batch = np.expand_dims(img, axis=0)

  results = sess.run(["Softmax:0"], {"images:0": img_batch})[0]
  result = reversed(results[0].argsort()[-5:])
  resultdic = {}
  for r in result:
      resultdic[labels[str(r)]] = float(results[0][r])
  return resultdic

title = "EfficientNet-Lite4"
description = "EfficientNet-Lite 4は、EfficientNet-Liteモデルセットの最大バリアントで最も正確なものです。それは整数のみ量子化モデルで、EfficientNetモデルの中で最高の精度を生み出します。80.4%のImageNetトップ-1精度を達成しながら、Pixel 4 CPUでリアルタイム（例：30ms/画像）で実行し続けます。"
examples = [['catonnx.jpg']]
gr.Interface(inference, gr.Image(type="filepath"), "label", title=title, description=description, examples=examples).launch()
```

## ONNXモデルを使用してHFスペースでGradioデモに貢献する方法

- モデルを[ONNXモデルズー](https://github.com/onnx/models/blob/main/.github/PULL_REQUEST_TEMPLATE.md)に追加
- [こちら](https://huggingface.co/join)でHugging Faceにアカウントを作成
- ONNX組織に追加する残りのモデルのリストを確認するには、[モデルリスト](https://github.com/onnx/models#models)のテーブルを参照
- あなたのユーザー名の下にGradioデモを追加。Hugging FaceでのGradioデモのセットアップについては、この[ブログ記事](https://huggingface.co/blog/gradio-spaces)をご覧ください。
- [こちら](https://huggingface.co/onnx)でONNX組織への参加をリクエスト
- 承認されたら、モデルをあなたのユーザー名からONNX組織に转移
- モデルテーブルにモデルのバッジを追加。[モデルリスト](https://github.com/onnx/models#models)の例を参照
