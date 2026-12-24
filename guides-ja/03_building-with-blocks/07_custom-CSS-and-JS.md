# CSSとJavaScriptによるデモのカスタマイズ

Gradioを使用すると、デモをいくつかの方法でカスタマイズできます。デモのレイアウトをカスタマイズし、カスタムHTMLを追加し、カスタムテーマ設定を追加できます。このチュートリアルでは、さらに一歩踏み込んで、カスタムスタイリング、アニメーション、カスタムUI機能、分析などを追加するために、カスタムCSSとJavaScriptコードをデモに追加する方法を順を追って説明します。

## デモにカスタムCSSを追加する

Gradioテーマは、アプリの外観をカスタマイズする最も簡単な方法です。さまざまなテーマから選択するか、独自に作成できます。そのためには、`Blocks`コンストラクタの`launch()`メソッドに`theme=`キーワード引数を渡します。例えば：

```python
with gr.Blocks() as demo:
    ... # ここにコードを記述
demo.launch(theme=gr.themes.Glass())
    ...
```

Gradioには、`gr.themes.*`から読み込めるプリビルドテーマのセットが含まれています。これらのテーマを拡張するか、ゼロから独自のテーマを作成できます。詳しくは、[テーマ設定ガイド](/guides/theming-guide)をご覧ください。

より多くのスタイリング機能のため、`launch()`メソッドの`css=`キーワード引数を使用して、CSSを文字列としてアプリに渡すことができます。また、`launch()`メソッドの`css_paths=`キーワード引数にcssファイルへのpathlib.Path、またはそのようなパスのリストを渡すこともできます。

**警告**: カスタムJSとCSSでのクエリセレクタの使用は、GradioのHTML要素にバインドされるGradioバージョン間で_動作しないことが保証されません_。GradioのHTML DOMは変更される可能性があるからです。クエリセレクタの使用は控えめにすることを推奨します。

Gradioアプリの基本クラスは`gradio-container`であるため、以下はGradioアプリの背景色を変更する例です：

```python
with gr.Blocks() as demo:
    ... # ここにコードを記述
demo.launch(css=".gradio-container {background-color: red}")
    ...
```

cssで外部ファイルを参照したい場合、ファイルパス（相対パスまたは絶対パスのいずれか）の前に`"/gradio_api/file="`をプレフィックスとして付けます。例えば：

```python
with gr.Blocks() as demo:
    ... # ここにコードを記述
demo.launch(css=".gradio-container {background: url('/gradio_api/file=clouds.jpg')}")
    ...
```

注: デフォルトでは、ホストマシンのほとんどのファイルは、Gradioアプリを実行しているユーザーからアクセスできません。その結果、参照されるファイル（ここでは`clouds.jpg`など）がURLまたは[許可されたパス](/main/guides/file-access)のいずれかであることを確認する必要があります。

## `elem_id`および`elem_classes`引数

`elem_id`を使用して任意のコンポーネントにHTML要素`id`を追加し、`elem_classes`を使用してクラスまたはクラスのリストを追加できます。これにより、CSSで要素をより簡単に選択できるようになります。このアプローチは、内蔵のクラス名やidが変更される可能性があるため、Gradioバージョン間でより安定している可能性が高いです（ただし、前述の警告にあるように、カスタムCSSを使用するとDOM要素自体が変更される可能性があるため、Gradioバージョン間の完全な互換性は保証できません）。

```python
css = """
#warning {background-color: #FFCCCB}
.feedback textarea {font-size: 24px !important}
"""

with gr.Blocks() as demo:
    box1 = gr.Textbox(value="Good Job", elem_classes="feedback")
    box2 = gr.Textbox(value="Failure", elem_id="warning", elem_classes="feedback")
demo.launch(css=css)
```

CSSの`#warning`ルールセットは2番目のTextboxのみをターゲットにし、`.feedback`ルールセットは両方をターゲットにします。クラスをターゲットにする場合、デフォルトのGradioスタイルを上書きするために`!important`セレクタを置く必要があることに注意してください。

## デモにカスタムJavaScriptを追加する

GradioデモにJavaScriptコードを追加する方法は3つあります：

1. デモの最初に読み込まれたときにJavaScriptコードを実行するには、JavaScriptコードを文字列として`Blocks`または`Interface`のイニシャライザの`js`パラメータに追加できます。

以下は、デモが最初に読み込まれたときにアニメーションされたメッセージを表示するためにカスタムjsを追加する例です。

$code_blocks_js_load
$demo_blocks_js_load

2. `Blocks`とイベントリスナーを使用する場合、イベントには`js`引数があり、JavaScript関数を文字列として受け取り、Pythonのイベントリスナー関数と同じように扱うことができます。JavaScript関数とPython関数の両方（この場合、JavaScript関数が先に実行される）またはJavaScriptのみ（Pythonの`fn`を`None`に設定）を渡すことができます。以下のコードをご覧ください：

$code_blocks_js_methods
$demo_blocks_js_methods

3. 最後に、`Blocks`のイニシャライザの`head`パラメータにJavaScriptコードを追加できます。これにより、コードがHTMLドキュメントのヘッドに追加されます。例えば、以下のようにGoogle Analyticsをデモに追加できます：

```python
head = f"""
<script async src="https://www.googletagmanager.com/gtag/js?id={google_analytics_tracking_id}"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){{dataLayer.push(arguments);}}
  gtag('js', new Date());
  gtag('config', '{google_analytics_tracking_id}');
</script>
"""

with gr.Blocks() as demo:
    gr.HTML("<h1>My App</h1>")

demo.launch(head=head)
```

`head`パラメータは、ページに`<head>`として通常挿入する任意のHTMLタグを受け取ります。例えば、`<meta>`タグを`head`に含めることで、以下のようにGradioアプリのソーシャル共有プレビューを更新することもできます：

```py
import gradio as gr

custom_head = """
<!-- HTML Meta Tags -->
<title>Sample App</title>
<meta name="description" content="An open-source web application showcasing various features and capabilities.">

<!-- Facebook Meta Tags -->
<meta property="og:url" content="https://example.com">
<meta property="og:type" content="website">
<meta property="og:title" content="Sample App">
<meta property="og:description" content="An open-source web application showcasing various features and capabilities.">
<meta property="og:image" content="https://cdn.britannica.com/98/152298-050-8E45510A/Cheetah.jpg">

<!-- Twitter Meta Tags -->
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:creator" content="@example_user">
<meta name="twitter:title" content="Sample App">
<meta name="twitter:description" content="An open-source web application showcasing various features and capabilities.">
<meta name="twitter:image" content="https://cdn.britannica.com/98/152298-050-8E45510A/Cheetah.jpg">
<meta property="twitter:domain" content="example.com">
<meta property="twitter:url" content="https://example.com">  
"""

with gr.Blocks(title="My App") as demo:
    gr.HTML("<h1>My App</h1>")

demo.launch(head=custom_head)
```

カスタムJSを注入すると、ブラウザの動作とアクセシビリティに影響を与える可能性があることに注意してください（例えば、キーボードショートカットは、Gradioアプリが別のWebページに埋め込まれている場合、予期せぬ動作を引き起こす可能性があります）。異なるブラウザでインターフェースをテストし、スクリプトがブラウザのデフォルトとどのように相互作用するかに注意を払ってください。以下は、`Shift + s`を押すと、ブラウザのフォーカスが_入力コンポーネント上（例えば、`Textbox`コンポーネント）にない_場合に、特定の`Button`コンポーネントの`click`イベントをトリガーする例です：

```python
import gradio as gr

shortcut_js = """
<script>
function shortcuts(e) {
    var event = document.all ? window.event : e;
    switch (e.target.tagName.toLowerCase()) {
        case "input":
        case "textarea":
        break;
        default:
        if (e.key.toLowerCase() == "s" && e.shiftKey) {
            document.getElementById("my_btn").click();
        }
    }
}
document.addEventListener('keypress', shortcuts, false);
</script>
"""

with gr.Blocks() as demo:
    action_button = gr.Button(value="Name", elem_id="my_btn")
    textbox = gr.Textbox()
    action_button.click(lambda : "button pressed", None, textbox)
    
demo.launch(head=shortcut_js)
```
