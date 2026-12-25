Tags: internationalization, i18n, language
Related spaces:

# インターナショナル化（i18n）

Gradioは、すぐに使用できるインターナショナル化（i18n）サポートが付属しています：

- 内蔵翻訳: Gradioは、ユーザーのブラウザロケールに基づいて、40以上の言語で標準的なUI要素（「送信」、「クリア」、「キャンセル」など）を自動的に翻訳します。
- カスタム翻訳: アプリ固有のテキストの場合、GradioはI18nクラスを提供しており、独自の変換で内蔵システムを拡張できます。

## 翻訳の設定

複数の言語辞書で`I18n`クラスを初期化し、カスタム翻訳を追加できます：

```python
import gradio as gr

# 複数の言語の翻訳でI18nインスタンスを作成
i18n = gr.I18n(
    en={"greeting": "こんにちは、ようこそ！", "submit": "送信"},
    es={"greeting": "¡Hola, bienvenido a mi aplicación!", "submit": "Enviar"},
    fr={"greeting": "Bonjour, bienvenue dans mon application!", "submit": "Soumettre"}
)

with gr.Blocks() as demo:
    # i18nメソッドを使用して挨拶を翻訳
    gr.Markdown(i18n("greeting"))
    with gr.Row():
        input_text = gr.Textbox(label="Input")
        output_text = gr.Textbox(label="Output")
    
    submit_btn = gr.Button(i18n("submit"))

# i18nインスタンスをlaunchメソッドに渡す
demo.launch(i18n=i18n)
```

## 仕組み

翻訳キーを使用して`i18n`インスタンスを使用すると、Gradioはユーザーのブラウザの言語設定またはアプリで選択した言語に基づいて、対応する翻訳をユーザーに表示します。

ユーザーのロケールに対して翻訳が利用できない場合、システムは英語（利用可能な場合）にフォールバックするか、キー自体を表示します。

## 有効なロケールコード

ロケールコードはBCP 47形式（例えば、'en'、'en-US'、'zh-CN'）に従う必要があります。`I18n`クラスは、無効なロケールコードを使用した場合に警告します。

## サポートされるコンポーネントプロパティ

次のコンポーネントプロパティは通常、インターナショナル化をサポートしています：

- `description`
- `info`
- `title`
- `placeholder`
- `value`
- `label`

サポートはコンポーネントによって異なる場合があり、インターナショナル化が適用されないプロパティの例外がある場合もあります。これは、パラメータの型ヒントを参照して、`I18nData`が含まれているかどうかを確認することで確認できます。
