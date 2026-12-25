# ビジョントランスフォーマーによる画像分類

関連スペース: https://huggingface.co/spaces/abidlabs/vision-transformer
Tags: VISION, TRANSFORMERS, HUB

## はじめに

画像分類はコンピュータビジョンの中核的なタスクです。画像にどのオブジェクトが存在するかを分類するためのより良い分類者を構築することは、顔認識から製造品質管理まで幅広い応用があるため、活発な研究領域です。

最先端の画像分類器は、もともとNLPタスクで普及した_transformers_アーキテクチャに基づいています。このようなアーキテクチャは通常、ビジョントランスフォーマー（ViT）と呼ばれます。そのようなモデルはGradioの_画像_入力コンポーネントと完璧に組み合わさるので、このチュートリアルではGradioを使用して画像を分類するウェブデモを構築します。**Python1行**でウェブアプリケーション全体を構築でき、ページの下部にあるデモのように見えるようになります。

始めましょう！

### 前提条件

`gradio`Pythonパッケージが既に[インストール](/getting_started)されていることを確認してください。

## ステップ1 — ビジョン画像分類モデルの選択

まず、画像分類モデルが必要です。このチュートリアルでは、[Hugging Face Model Hub](https://huggingface.co/models?pipeline_tag=image-classification)からモデルを使用します。Hubには、 dozens の異なる機械学習タスクをカバーする何千ものモデルが含まれています。

左側のサイドバーでTasksカテゴリを展開し、「Image Classification」を関心のタスクとして選択します。すると、画像を分類するように設計されたHub上のすべてのモデルが表示されます。

作成時点で、最も人気のあるものは`google/vit-base-patch16-224`で、224x224ピクセルの解像度でImageNet画像でトレーニングされています。このモデルをデモに使用します。

## ステップ2 — Gradioでビジョントランスフォーマーモデルをロード

Hugging Face Hubからモデルを使用する場合、デモの入力または出力コンポーネントを定義する必要はありません。同様に、前処理や後処理の詳細を心配する必要もありません。
これらはすべてモデルタグから自動的に推論されます。

importステートメント besides、デモをロードして起動するにはPythonが1行かかるだけです。

`gr.Interface.load()`メソッドを使用し、Hugging Face Hubからのものであることを指定するために`huggingface/`を含むモデルへのパスを渡します。

```python
import gradio as gr

gr.Interface.load(
             "huggingface/google/vit-base-patch16-224",
             examples=["alligator.jpg", "laptop.jpg"]).launch()
```

ここに、いくつかの事前定義された例でインターフェースを事前入力できる`examples`という1つのパラメータを追加したことに注目してください。

これにより、以下のようなインターフェースが生成され、ブラウザで直接試せます。画像を入力すると、自動的に前処理されHugging Face Hub APIに送信され、モデルに通されて人間が解釈可能な予測として返されます。自分の画像をアップロードしてみてください！

<gradio-app space="gradio/vision-transformer">
</gradio-app>

---

これで完了です！1行のコードで、画像分類者のウェブデモを構築しました。他の人と共有したい場合は、Interfaceを`launch()`する際に`share=True`を設定してみてください！
