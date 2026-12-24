# マルチページアプリ

Gradioアプリは、`Blocks.route()`メソッドを使用して複数のページをサポートできます。マルチページGradioアプリのおおまかな外観を以下に示します：

```python
with gr.Blocks() as demo:  # メインページ
    name = gr.Textbox(label="Name")
    ...
with demo.route("Second page", "/second"):
    num = gr.Number()
    ...

demo.launch()
```

これにより、個別のURLを持つ別々のページへのリンクを定義でき、それらは自動的に生成されたナビゲーションバーにGradioアプリの上部にリンクされます。

以下に完全な例を示します：

$code_multipage

これらのページはすべて、同じキューを含む同じバックエンドを共有します。

注: マルチページアプリはページ間の相互作用をサポートしていません。つまり、1つのページのイベントリスナーは別のページのコンポーネントに出力できません。このタイプの機能については、ページの代わりに`gr.Tabs()`を使用してください。

**別々のファイル**

保守性を高めるために、異なるページのコードを別々のファイルに記述したい場合があります。任意のGradio Blocksは`.render()`メソッドを使用して他のBlocks内でインポートおよびレンダリングできるため、以下のように実行できます。

メインファイル（例えば、`app.py`）を作成し、各ページ用に別々のPythonファイルを作成します：

```
- app.py
- main_page.py
- second_page.py
```

各ページに対応するPythonファイルは、通常のGradio Blocks、Interface、またはChatInterfaceアプリケーションで構成されます。例えば：

`main_page.py`

```py
import gradio as gr

with gr.Blocks() as demo:
    gr.Image()

if __name__ == "__main__":
    demo.launch()
```

`second_page.py`

```py
import gradio as gr

with gr.Blocks() as demo:
    t = gr.Textbox()
    demo.load(lambda : "Loaded", None, t)

if __name__ == "__main__":
    demo.launch()
```

メインの`app.py`ファイルでは、ページファイルからGradioデモをインポートして`.render()`するだけです：

`app.py`

```py
import gradio as gr

import main_page, second_page

with gr.Blocks() as demo:
    main_page.demo.render()
with demo.route("Second Page"):
    second_page.demo.render()

if __name__ == "__main__":
    demo.launch()
```

これにより、テスト目的で各ページを独立したGradioアプリとして実行しながら、完全なマルチページアプリのエントリポイントとして機能する単一のファイル`app.py`を作成できます。

## ナビバーのカスタマイズ

デフォルトでは、Gradioはマルチページアプリのナビゲーションバーを自動的に生成し、メインページのタイトルを「Home」としてすべてのページを表示します。`gr.Navbar`コンポーネントを使用して、ナビバーの動作をカスタマイズできます。

### ページごとのナビバー設定

アプリの各ページに異なるナビバー設定を持たせることができます：

```python
import gradio as gr

with gr.Blocks() as demo:
    # メインページのナビバー
    navbar = gr.Navbar(
        visible=True,
        main_page_name="Dashboard",
        value=[("About", "https://example.com/about")]
    )
    
    gr.Textbox(label="Main page content")

with demo.route("Settings"):
    # Settingsページの異なるナビバー
    navbar = gr.Navbar(
        visible=True,
        main_page_name="Home",
        value=[("Documentation", "https://docs.example.com")]
    )
    gr.Textbox(label="Settings page")

demo.launch()
```

**重要な注記:**
- 1ページにつき1つの`gr.Navbar`コンポーネントを持つことができます。各ページのナビバー設定は独立しています。
- `main_page_name`パラメータは、ナビバーのホームページのタイトルをカスタマイズします。
- `value`パラメータにより、ナビバーに追加のリンクを追加できます。内部ページまたは外部URLのいずれかです。
- ページに`gr.Navbar`コンポーネントがない場合、デフォルトのナビバー動作が使用されます（「Home」がホームページタイトルとして表示されます）。
- 標準的なGradioイベント処理を使用して、ナビバーのプロパティを更新できます。他のコンポーネントと同様です。

最後のポイントを示す例を以下に示します：

$code_navbar_customization
