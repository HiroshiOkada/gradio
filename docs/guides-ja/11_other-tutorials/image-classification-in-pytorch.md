# PyTorchでの画像分類

関連スペース: https://huggingface.co/spaces/abidlabs/pytorch-image-classifier, https://huggingface.co/spaces/pytorch/ResNet, https://huggingface.co/spaces/pytorch/ResNext, https://huggingface.co/spaces/pytorch/SqueezeNet
Tags: VISION, RESNET, PYTORCH

## はじめに

画像分類はコンピュータビジョンの中核的なタスクです。画像にどのオブジェクトが存在するかを分類するためのより良い分類者を構築することは、自律走行車から医療画像まで幅広い応用があるため、活発な研究領域です。

そのようなモデルはGradioの_画像_入力コンポーネントと完璧に組み合わさるので、このチュートリアルではGradioを使用して画像を分類するウェブデモを構築します。Pythonでウェブアプリケーション全体を構築でき、ページの下部にあるデモのように見えるようになります。

始めましょう！

### 前提条件

`gradio`Pythonパッケージが既に[インストール](/getting_started)されていることを確認してください。事前学習済み画像分類モデルを使用するので、`torch`もインストールされている必要があります。

## ステップ1 — 画像分類モデルのセットアップ

まず、画像分類モデルが必要です。このチュートリアルでは、[PyTorch Hub](https://pytorch.org/hub/pytorch_vision_resnet/)から簡単にダウンロードできる事前学習済みResnet-18モデルを使用します。異なる事前学習済みモデルを使用するか、自分でトレーニングすることもできます。

```python
import torch

model = torch.hub.load('pytorch/vision:v0.6.0', 'resnet18', pretrained=True).eval()
```

推論にモデルを使用するため、`.eval()`メソッドを呼び出しました。

## ステップ2 — `predict`関数の定義

次に、_ユーザー入力_（この場合画像）を受け取り、予測を返す関数を定義する必要があります。予測は、クラス名がキーで信頼度確率が値である辞書として返す必要があります。この[textファイル](https://git.io/JJkYN)からクラス名を読み込みます。

事前学習済みモデルの場合、以下のようなものになります：

```python
import requests
from PIL import Image
from torchvision import transforms

# ImageNet用の人間が読めるラベルをダウンロード。
response = requests.get("https://git.io/JJkYN")
labels = response.text.split("\n")

def predict(inp):
  inp = transforms.ToTensor()(inp).unsqueeze(0)
  with torch.no_grad():
    prediction = torch.nn.functional.softmax(model(inp)[0], dim=0)
    confidences = {labels[i]: float(prediction[i]) for i in range(1000)}
  return confidences
```

これを分解しましょう。関数は1つのパラメータを受け取ります：

- `inp`: `PIL`画像としての入力画像

次に、関数は画像をPIL Imageに変換し、最終的にPyTorch `tensor`に変換し、モデルに通し、以下を返します：

- `confidences`: 予測。クラスラベルがキーで信頼度確率が値である辞書として

## ステップ3 — Gradioインターフェースの作成

予測関数のセットアップができたので、その周りにGradioインターフェースを作成できます。

この場合、入力コンポーネントはドラッグアンドドロップ画像コンポーネントです。これを作成するには、`Image(type="pil")`を使用してコンポーネントを作成し、それを`PIL`画像に変換するための前処理を処理します。

出力コンポーネントは`Label`になり、トップラベルをきれいな形式で表示します。1,000のクラスラベルすべてを表示したくないので、`Label(num_top_classes=3)`として構築してトップ3のみを表示するようにカスタマイズします。

最後に、`examples`という1つのパラメータを追加します。これにより、いくつかの事前定義された例でインターフェースを事前に入力できます。Gradioのコードは以下のようになります：

```python
import gradio as gr

gr.Interface(fn=predict,
             inputs=gr.Image(type="pil"),
             outputs=gr.Label(num_top_classes=3),
             examples=["lion.jpg", "cheetah.jpg"]).launch()
```

これにより、以下のようなインターフェースが生成されます。ブラウザで直接試せます（自分の例をアップロードしてみてください！）：

<gradio-app space="gradio/pytorch-image-classifier">
</gradio-app>

---

これで完了です！これだけです -- 画像分類者のウェブデモを構築するために必要なすべてコードです。他の人と共有したい場合は、Interfaceを`launch()`する際に`share=True`を設定してみてください！
