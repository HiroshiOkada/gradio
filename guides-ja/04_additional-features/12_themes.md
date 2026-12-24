# Gradioテーマ

Gradioテーマは、アプリの外観をカスタマイズする最も簡単な方法です。さまざまなテーマから選択するか、独自に作成できます。そのためには、`Interface`、`ChatInterface`、または`Blocks`の`launch()`メソッドに`theme=`キーワード引数を渡します。例えば：

```python
demo = gr.Interface()
demo.launch(theme=gr.themes.Monochrome())
```

または

```python
with gr.Blocks() as demo:
    ... # ここにコードを記述
demo.launch(theme=gr.themes.Soft())
    ...
```

Gradioには、`gr.themes.*`から読み込めるプリビルドテーマのセットが含まれています。これらのテーマを拡張するか、ゼロから独自のテーマを作成できます。詳しくは、[テーマ設定ガイド](https://gradio.app/guides/theming-guide)をご覧ください。

より多くのスタイリング機能のため、Gradioアプリに任意のCSS（およびカスタムJavaScript）を渡すことができます。これは、[カスタムJSとCSSガイド](/guides/custom-CSS-and-JS)でより詳細に解説されています。
