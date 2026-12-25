# Gradioをテーブルデータサイエンスワークフローに使用

関連スペース: https://huggingface.co/spaces/scikit-learn/gradio-skops-integration, https://huggingface.co/spaces/scikit-learn/tabular-playground, https://huggingface.co/spaces/merve/gradio-analysis-dashboard

## はじめに

テーブルデータサイエンスは、顧客セグメンテーションからチー予知まで、幅広い問題を持つ機械学習で最も広く使用されているドメインです。テーブルデータサイエンスワークフローのさまざまな段階を通じて、ステークホルダーやクライアントにあなたの仕事を伝えるのは煩雑な場合があります。これは、データサイエンティストがデータ分析やモデル構築など、重要なことに集中するのを防ぎます。データサイエンティストは、データフレームを受け取りプロットを返す、またはデータセットの予測またはクラスタのプロットを返すダッシュボードを構築するのに数時間を費やす可能性があります。このガイドでは、`gradio`を使用してデータサイエンスワークフローを改善する方法について説明します。また、`gradio`と[skops](https://skops.readthedocs.io/en/stable/)を使用して、わずか1行のコードでインターフェースを構築する方法についても説明します。

### 前提条件

`gradio`Pythonパッケージが既に[インストール](/getting_started)されていることを確認してください。

## シンプルなインターフェースを作成しましょう！

製品情報に基づいて障害を予測するシンプルなUIをどのように作成できるかを見てみましょう。

```python
import gradio as gr
import pandas as pd
import joblib
import datasets


inputs = [gr.Dataframe(row_count = (2, "dynamic"), col_count=(4,"dynamic"), label="入力データ", interactive=1)]

outputs = [gr.Dataframe(row_count = (2, "dynamic"), col_count=(1, "fixed"), label="予測", headers=["障害"])]

model = joblib.load("model.pkl")

# データフレームを例として渡します
df = datasets.load_dataset("merve/supersoaker-failures")
df = df["train"].to_pandas()

def infer(input_dataframe):
  return pd.DataFrame(model.predict(input_dataframe))

gr.Interface(fn = infer, inputs = inputs, outputs = outputs, examples = [[df.head(2)]]).launch()
```

上記のコードを分解しましょう。

- `fn`：入力データフレームを受け取り、予測を返す推論関数。
- `inputs`：入力を受けるコンポーネント。入力を入力データフレームとして定義します。2行4列で、最初は上記の形状の空のデータフレームのように見えます。`row_count`が`dynamic`に設定されている場合、入力で事前定義されたコンポーネントに依存する必要はありません。
- `outputs`：出力を格納するデータフレームコンポーネント。このUIは単一または複数のサンプルを入力して推論でき、各サンプルに対して1つの列で0または1を返すので、`row_count`を2、`col_count`を1として上記に与えます。`headers`はデータフレームの見出し名で作られたリストです。
- `examples`：CSVファイルをドラッグ＆ドロップして入力するか、見出しがインターフェースによって自動的に取得されるpandas DataFrameを例として渡すことができます。

次に、最小限のデータ可視化ダッシュボードの例を作成しましょう。より包括的なバージョンは関連スペースで見つかります。

<gradio-app space="gradio/tabular-playground"></gradio-app>

```python
import gradio as gr
import pandas as pd
import datasets
import seaborn as sns
import matplotlib.pyplot as plt

df = datasets.load_dataset("merve/supersoaker-failures")
df = df["train"].to_pandas()
df.dropna(axis=0, inplace=True)

def plot(df):
  plt.scatter(df.measurement_13, df.measurement_15, c = df.loading,alpha=0.5)
  plt.savefig("scatter.png")
  df['failure'].value_counts().plot(kind='bar')
  plt.savefig("bar.png")
  sns.heatmap(df.select_dtypes(include="number").corr())
  plt.savefig("corr.png")
  plots = ["corr.png","scatter.png", "bar.png"]
  return plots

inputs = [gr.Dataframe(label="Supersoaker生産データ")]
outputs = [gr.Gallery(label="プロファイリングダッシュボード", columns=(1,3))]

gr.Interface(plot, inputs=inputs, outputs=outputs, examples=[df.head(100)], title="Supersoaker障害分析ダッシュボード").launch()
```

<gradio-app space="gradio/gradio-analysis-dashboard-minimal"></gradio-app>

モデルをトレーニングするために使用したのと同じデータセットを使用しますが、今回はそれを可視化するダッシュボードを作成します。

- `fn`：データに基づいてプロットを作成する関数。
- `inputs`：上記で上記と同じ`Dataframe`コンポーネントを使用します。
- `outputs`：`Gallery`コンポーネントを使用して、可視化を保持します。
- `examples`：データセット自体を例として使用します。

## skopsを使用して1行のコードでテーブルデータインターフェースを簡単にロード

`skops`は、`huggingface_hub`と`sklearn`の上に構築されたライブラリです。`skops`の最近の`gradio`統合により、1行のコードでテーブルデータインターフェースを構築できます！

```python
import gradio as gr

# タイトルと説明はオプションです
title = "Supersoaker欠陥製品予測"
description = "このモデルはSupersoaker生産ラインの障害を予測します。データセットから任意のスライスをドラッグ＆ドロップするか、下のデータフレームコンポーネントで値を編集してください。"

gr.load("huggingface/scikit-learn/tabular-playground", title=title, description=description).launch()
```

<gradio-app space="gradio/gradio-skops-integration"></gradio-app>

`skops`を使用してHugging Face Hubにプッシュされた`sklearn`モデルには、カラム名、解決されているタスク（`tabular-classification`または`tabular-regression`のいずれか）、例の入力を含む`config.json`ファイルが含まれています。タスクタイプから、`gradio`は`Interface`を構築し、カラム名と例の入力を消費して構築します。`skops`を使用してモデルをHubにプッシュする方法については、[skopsドキュメントのHubでのモデルホスティングを参照](https://skops.readthedocs.io/en/latest/auto_examples/plot_hf_hub.html#sphx-glr-auto-examples-plot-hf-hub-py)してください。
