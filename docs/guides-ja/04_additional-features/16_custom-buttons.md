# カスタムボタン

多くのGradioコンポーネントはツールバーにカスタムボタンをサポートしており、Python関数、JavaScript関数、またはその両方をトリガーできるインタラクティブなボタンを追加できます。カスタムボタンは、コンポーネントのツールバーで内蔵ボタン（「コピー」や「ダウンロード」など）と一緒に表示されます。

## 基本的な使用方法

コンポーネントにカスタムボタンを追加するには、`gr.Button()`インスタンスのリストを`buttons`パラメータに渡します：

```python
import gradio as gr

refresh_btn = gr.Button("Refresh", variant="secondary", size="sm")
clear_btn = gr.Button("Clear", variant="secondary", size="sm")

textbox = gr.Textbox(
    value="Sample text",
    label="Text Input",
    buttons=[refresh_btn, clear_btn]
)
```

組み込みボタン（文字列として）とカスタムボタンを混ぜることもできます：

```python
code = gr.Code(
    value="print('Hello')",
    language="python",
    buttons=["copy", "download", refresh_btn, export_btn]
)
```

## ボタンのイベント接続

カスタムボタンは、通常の`gr.Button`コンポーネントと同様に動作します。`.click()`メソッドを使用して、Python関数またはJavaScript関数に接続できます：

### Python関数

```python
def refresh_data():
    import random
    return f"更新完了: {random.randint(1000, 9999)}"

refresh_btn.click(refresh_data, outputs=textbox)
```

### JavaScript関数

```python
clear_btn.click(
    None,
    inputs=[],
    outputs=textbox,
    js="() => ''"
)
```

### PythonとJavaScriptの組み合わせ

同じボタンをPythonとJavaScriptのロジックの両方に使用できます：

```python
alert_btn.click(
    None,
    inputs=textbox,
    outputs=[],
    js="(text) => { alert('テキスト: ' + text); return []; }"
)
```

## 完全な例

Python関数とJavaScript関数の両方を持つカスタムボタンの完全な例を以下に示します：

$code_textbox_custom_buttons

## 注

- カスタムボタンは、通常、右上隅に、コンポーネントのツールバーに表示されます
- ボタンの`value`のみが使用され、`icon`などの他の属性は使用されません
- ボタンは`buttons`リストに出現する順序でレンダリングされます
- 「copy」「download」などの組み込みボタンは、リストから省略することで非表示にできます
- カスタムボタンは、通常のボタンと同じ方法でコンポーネントイベントと連携します
