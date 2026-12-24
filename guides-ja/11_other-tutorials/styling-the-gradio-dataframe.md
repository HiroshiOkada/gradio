# Gradio Dataframeのスタイリング方法

Tags: DATAFRAME, STYLE, COLOR

## はじめに

データ可視化はデータ分析と機械学習の重要な側面です。Gradio `DataFrame`コンポーネントは、ウェブアプリケーション内で表形式データを表示するための一般的な方法です。

しかし、データテーブルにスタイリングを追加したい場合はどうすればよいでしょうか？背景色を追加したり、セルを部分的に強調表示したり、数値の表示精度を変更したりしたい場合はどうすればよいでしょうか？このガイドはあなたのためのものです！

始めましょう！

**前提条件**：例では`gradio.Blocks`クラスを使用します。すでに馴染みがない場合は、まず[Blocksガイド](https://gradio.app/blocks-and-event-listeners)をお読みください。また、Gradioの**最新バージョン**を使用していることを確認してください：`pip install --upgrade gradio`。

## Pandasの`Styler`

Gradio `DataFrame`コンポーネントは now `pandas`クラスからの`Styler`タイプの値をサポートしています。これにより、独自のスタイル形式を発明する代わりに、`Styler`クラスの既存の豊富なAPIとドキュメントを再利用できます。以下が外観の完全な例です：

```python
import pandas as pd 
import gradio as gr

# サンプルデータフレームの作成
df = pd.DataFrame({
    "A" : [14, 4, 5, 4, 1], 
    "B" : [5, 2, 54, 3, 2], 
    "C" : [20, 20, 7, 3, 8], 
    "D" : [14, 3, 6, 2, 6], 
    "E" : [23, 45, 64, 32, 23]
}) 

# 各行の最大値を強調表示するスタイルを適用
styler = df.style.highlight_max(color = 'lightgreen', axis = 0)

# Gradioでスタイリングされたデータフレームを表示
with gr.Blocks() as demo:
    gr.DataFrame(styler)
    
demo.launch()
```

Stylerクラスは、データフレームに条件付きフォーマットとスタイリングを適用するために使用でき、視覚的に魅力的で解釈しやすいものにします。特定の値を強調表示したり、グラデーションを適用したり、DataFrameにスタイリングするためにカスタムCSSを使用することさえできます。Stylerオブジェクトはデータフレームに適用され、関連するスタイリングプロパティを持つ新しいオブジェクトを返し、これは直接プレビューするか、Gradioインターフェースで動的にレンダリングできます。

Stylerオブジェクトについて詳しく読むには、公式の`pandas`ドキュメントを参照してください：https://pandas.pydata.org/docs/user_guide/style.html

以下で、いくつかの例を探索しましょう：

### セルの強調表示

OK、前の例を再訪しましょう。`pd.DataFrame`オブジェクトを作成することから始め、次に各行の最高値を薄い緑色で強調表示します：

```python
import pandas as pd 

# サンプルデータフレームの作成
df = pd.DataFrame({
    "A" : [14, 4, 5, 4, 1], 
    "B" : [5, 2, 54, 3, 2], 
    "C" : [20, 20, 7, 3, 8], 
    "D" : [14, 3, 6, 2, 6], 
    "E" : [23, 45, 64, 32, 23]
}) 

# 各行の最大値を強調表示するスタイルを適用
styler = df.style.highlight_max(color = 'lightgreen', axis = 0)
```

次に、このオブジェクトをGradio `DataFrame`に渡すだけで、4行のPythonでカラフルなデータテーブルを可視化できます：

```python
import gradio as gr

with gr.Blocks() as demo:
    gr.Dataframe(styler)
    
demo.launch()
```

以下のような見た目になります：

![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/df-highlight.png)

### フォントカラー

セルを強調表示する besides、セル内の特定のテキストに色を付けたい場合もあります。以下は、特定のカラムのテキスト色を変更する方法です：

```python
import pandas as pd 
import gradio as gr

# サンプルデータフレームの作成
df = pd.DataFrame({
    "A" : [14, 4, 5, 4, 1], 
    "B" : [5, 2, 54, 3, 2], 
    "C" : [20, 20, 7, 3, 8], 
    "D" : [14, 3, 6, 2, 6], 
    "E" : [23, 45, 64, 32, 23]
}) 

# テキスト色を適用する関数
def highlight_cols(x): 
    df = x.copy() 
    df.loc[:, :] = 'color: purple'
    df[['B', 'C', 'E']] = 'color: green'
    return df 

# スタイル関数を適用
s = df.style.apply(highlight_cols, axis = None)

# Gradioでスタイリングされたデータフレームを表示
with gr.Blocks() as demo:
    gr.DataFrame(s)
    
demo.launch()
```

このスクリプトでは、カスタム関数highlight_colsを定義し、すべてのセルのテキスト色をパープルに変更しますが、B、C、Eカラムについては緑色にオーバーライドします。以下のような見た目になります：

![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/df-color.png)

### 表示精度

時々、扱っているデータには長い浮動小数点数があり、シンプルにするために固定された小数点以下の桁数のみを表示したい場合があります。pandas Stylerオブジェクトは、表示される数値の精度をフォーマットすることを可能にします。以下がその方法です：

```python
import pandas as pd
import gradio as gr

# 浮動小数点数を含むサンプルデータフレームの作成
df = pd.DataFrame({
    "A" : [14.12345, 4.23456, 5.34567, 4.45678, 1.56789], 
    "B" : [5.67891, 2.78912, 54.89123, 3.91234, 2.12345], 
    # ... 他のカラム
}) 

# 数値の精度を2桁に設定
s = df.style.format("{:.2f}")

# Gradioでスタイリングされたデータフレームを表示
with gr.Blocks() as demo:
    gr.DataFrame(s)
    
demo.launch()
```

このスクリプトでは、Stylerオブジェクトのformatメソッドを使用して、数値の精度を2桁に設定します。かなりすっきりしました：

![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/df-precision.png)

## カスタムスタイリング

これまで、Pandas `Styler`クラスがサポートするスタイリングに限定してきました。しかし、値に基づいてセルを部分的に強調表示するなど、カスタムスタイルを作成したい場合はどうすればよいでしょうか：

![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/gradio-guides/dataframe_custom_styling.png)

これは`Styler`では不可能ですが、データと同じサイズと形状を持つ2次元配列である独自の**スタイリング**配列を作成することで、これを行うことができます。このリストの各要素は、セル値を含む`<td>`要素に適用されるCSSスタイル文字列（例：`"background-color: green"`）です（カスタムCSSを適用しない場合は空の文字列）。同様に、各セルに表示される値を制御する**display_value**配列を作成できます（これは検索/ソートに使用される基底値とは異なる場合があります）。

以下が、上記のスクリーンショットのように`gr.Dataframe`でカスタムスタイリングを使用する方法の完全なコードです：

$code_dataframe_custom_styling

## インタラクティブ性についての注意

覚えておくべきことは、gradio `DataFrame`コンポーネントはインタラクティブでない場合（つまり「静的」モード）のみカスタムスタイリングオブジェクトを受け付けるということです。`DataFrame`コンポーネントがインタラクティブな場合、スタイリング情報は無視され、代わりに生のテーブル値が表示されます。

`DataFrame`コンポーネントはデフォルトでインタラクティブでなく、イベントの入力として使用されない限りです。その場合、以下のように`interactive`プロパを設定して、コンポーネントをインタラクティブでなく強制できます：

```python
c = gr.DataFrame(styler, interactive=False)
```

## 結論 🎉

これは`pandas`からの`Styler`クラスを使用して`gradio.DataFrame`コンポーネントを使用するために可能なことのいくつかの taste です。試してみて、感想をお聞かせください！
