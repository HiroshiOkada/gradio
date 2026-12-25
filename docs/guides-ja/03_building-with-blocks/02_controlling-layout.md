# レイアウトの制御

デフォルトでは、Blocks内のコンポーネントは垂直に配置されます。コンポーネントをどのように再配置できるかを見てみましょう。内部では、このレイアウト構造はWeb開発の[flexboxモデル](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_Flexible_Box_Layout/Basic_Concepts_of_Flexbox)を使用しています。

## 行（Row）

`with gr.Row`句内の要素はすべて横に表示されます。例えば、2つのボタンを並べて表示する場合：

```python
with gr.Blocks() as demo:
    with gr.Row():
        btn1 = gr.Button("Button 1")
        btn2 = gr.Button("Button 2")
```

Row内のすべての要素に同じ高さを設定できます。`equal_height`引数で設定します。

```python
with gr.Blocks() as demo:
    with gr.Row(equal_height=True):
        textbox = gr.Textbox()
        btn2 = gr.Button("Button 2")
```

Row内の要素の幅は、すべてのコンポーネントに存在する`scale`と`min_width`引数の組み合わせで制御できます。

- `scale`は、Row内で要素がスペースをどのように占有するかを定義する整数です。`scale`が`0`に設定されている場合、要素はスペースを占有するために拡張されません。`scale`が`1`以上に設定されている場合、要素は拡張されます。Row内の複数の要素は、スケールに比例して拡張されます。以下では、`btn2`は`btn1`の2倍拡張され、`btn0`はまったく拡張されません：

```python
with gr.Blocks() as demo:
    with gr.Row():
        btn0 = gr.Button("Button 0", scale=0)
        btn1 = gr.Button("Button 1", scale=1)
        btn2 = gr.Button("Button 2", scale=2)
```

- `min_width`は、要素が占有する最小の幅を設定します。十分なスペースがない場合、Rowは折り返されます。

[ドキュメント](https://gradio.app/docs/row)でRowについて詳しく学ぶことができます。

## 列と入れ子

Column内のコンポーネントは、垂直に積み重ねて配置されます。垂直レイアウトはBlocksアプリのデフォルトのレイアウトであるため、有用にするにはColumnを通常Row内にネストします。例えば：

$code_rows_and_columns
$demo_rows_and_columns

最初の列に垂直に配置された2つのTextboxがある方法に注目してください。2番目の列には、垂直に配置されたImageとButtonがあります。2つの列の相対的な幅が`scale`パラメータによって設定されていることに注目してください。`scale`値が2倍の列は、2倍の幅を占めます。

[ドキュメント](https://gradio.app/docs/column)でColumnについて詳しく学ぶことができます。

# ブラウザの高さ/幅いっぱいに広げる

サイドパディングを削除してアプリをブラウザの幅いっぱいに広げるには、`gr.Blocks(fill_width=True)`を使用します。

最上位のコンポーネントがブラウザの高さいっぱいになるように拡張するには、`fill_height`を使用し、拡張するコンポーネントにスケールを適用します。

```python
import gradio as gr

with gr.Blocks(fill_height=True) as demo:
    gr.Chatbot(scale=1)
    gr.Textbox(scale=0)
```

## 寸法

一部のコンポーネントは高さと幅の設定をサポートしています。これらのパラメータは、数値（ピクセルとして解釈される）または文字列のいずれかを受け取ります。文字列を使用すると、任意のCSSユニットを包囲するBlock要素に直接適用できます。

以下は、ビューポート幅（vw）の使用を示す例です：

```python
import gradio as gr

with gr.Blocks() as demo:
    im = gr.ImageEditor(width="50vw")

demo.launch()
```

## タブとアコーディオン

`with gr.Tab('tab_name'):`句を使用して、タブも作成できます。`with gr.Tab('tab_name'):`コンテキスト内に作成されたコンポーネントは、そのタブに表示されます。連続するTab句は一緒にグループ化されるため、一度に単一のタブを選択でき、そのタブのコンテキスト内のコンポーネントのみが表示されます。

例えば：

$code_blocks_flipper
$demo_blocks_flipper

また、この例の`gr.Accordion('label')`にも注目してください。アコーディオンは、開閉できるレイアウトです。`Tabs`と同様に、コンテンツを選択的に非表示または表示できるレイアウト要素です。`with gr.Accordion('label'):`内で定義されたすべてのコンポーネントは、アコーディオンのトグルアイコンがクリックされたときに非表示または表示されます。

[ドキュメント](https://gradio.app/docs/tab)で[タブ](https://gradio.app/docs/tab)と[アコーディオン](https://gradio.app/docs/accordion)について詳しく学ぶことができます。

## サイドバー

サイドバーは、画面の左側に子コンポーネントをレンダリングし、拡張または折りたたみできる折りたたみパネルです。

例えば：

$code_blocks_sidebar

[ドキュメント](https://gradio.app/docs/gradio/sidebar)で[サイドバー](https://gradio.app/docs/gradio/sidebar)について詳しく学ぶことができます。

## マルチステップウォークスルー

ガイド付きの順序付けられたステップセット、制御されたワークフローを提供するために、`Walkthrough`コンポーネントとそれに付随する`Step`コンポーネントを使用できます。

`Walkthrough`コンポーネントは、このユースケースに特化したビジュアルスタイルとユーザーエクスペリエンスを持っています。

このコンポーネントの作成は`Tab`に非常に似ていますが、各ステップを進行するには、個々の`Step`に提供されたIDに対応する親`Walkthrough`の適切なIDを設定するのはアプリ開発者の責任です。

$demo_walkthrough

[ドキュメント](https://gradio.app/docs/gradio/walkthrough)で[Walkthrough](https://gradio.app/docs/gradio/walkthrough)について詳しく学ぶことができます。

## 表示

コンポーネントとレイアウト要素の両方に、初期値を設定し、更新できる`visible`引数があります。Columnに`gr.Column(visible=...)`を設定することで、コンポーネントのセットを表示または非表示にできます。

$code_blocks_form
$demo_blocks_form

## コンポーネントの別々の定義とレンダリング

場合によっては、UIで実際にレンダリングする前にコンポーネントを定義したいかもしれません。例えば、対応する`gr.Textbox`入力の前に`gr.Examples`を使用して例セクションを表示したい場合などです。`gr.Examples`は入力コンポーネントオブジェクトをパラメータとして必要とするため、まず入力コンポーネントを定義する必要がありますが、`gr.Examples`オブジェクトを定義した後にレンダリングする必要があります。

この解決策は、`gr.Textbox`を`gr.Blocks()`スコープの外で定義し、UI上で配置したい箇所でコンポーネントの`.render()`メソッドを使用することです。

以下に完全なコード例を示します：

```python
input_textbox = gr.Textbox()

with gr.Blocks() as demo:
    gr.Examples(["hello", "bonjour", "merhaba"], input_textbox)
    input_textbox.render()
```

同様に、Gradioアプリで既にコンポーネントを定義したが、アンレンダリングしてアプリケーションの別の部分で定義したい場合は、`.unrender()`メソッドを呼び出すことができます。以下の例では、`Textbox`は3番目の列に表示されます：

```py
import gradio as gr

with gr.Blocks() as demo:
    with gr.Row():
        with gr.Column():
            gr.Markdown("Row 1")
            textbox = gr.Textbox()
        with gr.Column():
            gr.Markdown("Row 2")
            textbox.unrender()
        with gr.Column():
            gr.Markdown("Row 3")
            textbox.render()

demo.launch()
```
