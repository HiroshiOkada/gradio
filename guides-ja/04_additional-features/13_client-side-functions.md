# クライアント側関数

Gradioを使用すると、イベントリスナーで`js=True`を設定することで、ブラウザ上で「単純な」関数を直接実行できます。これにより、**Pythonコードが自動的にJavaScriptに変換**され、単純なUI更新のためにサーバーへの往復を回避することで、アプリの応答性が大幅に向上します。

応答性の変化は、ホストされたアプリケーション（Hugging Face Spacesなど）、サーバーが重い負荷下にある場合、レイテンシの高い接続、または多くのユーザーが同時にアプリにアクセスする場合に最も顕著です。

## クライアント側関数の使用时机

クライアント側関数は、コンポーネントプロパティの更新（表示、プレースホルダー、インタラクティブ状態、またはスタイリングなど）に最適です。

以下は基本的な例です：

```py
import gradio as gr

with gr.Blocks() as demo:
    with gr.Row() as row:
        btn = gr.Button("Hide this row")
    
    # この関数はサーバーへの往復なしでブラウザ内で実行されます
    btn.click(
        lambda: gr.Row(visible=False), 
        None, 
        row, 
        js=True
    )

demo.launch()
```

## 制限事項

クライアント側関数には、いくつかの重要な制限があります：
* コンポーネントプロパティのみを更新できます（値ではありません）
* いかなる入力も受け取れません

以下の関数は`js=True`で機能します：

```py
# 単純なプロパティ更新
lambda: gr.Textbox(lines=4)

# 複数のコンポーネント更新
lambda: [gr.Textbox(lines=4), gr.Button(interactive=False)]

# プロパティ変更用のgr.update()の使用
lambda: gr.update(visible=True, interactive=False)
```

ブラウザで実行できるように、トランスパイル可能な関数の範囲を広げるために取り組んでいます。[Groovyライブラリで詳細を確認してください](https://github.com/abidlabs/groovy-transpiler)。

## 完全な例

クライアント側関数がユーザー体験をどのように向上させるかを示す、より完全な例を以下に示します：

$code_todo_list_js

## 裏側で

`js=True`を設定すると、Gradioは以下を行います：

1. Python関数をJavaScriptにトランスパイル

2. ブラウザ内で関数を直接実行

3. 一貫性を保つために、サーバーにもリクエストを送信する（任意の副作用を処理するため）

これにより、視覚的なフィードバックを即座に提供しながら、アプリケーションの状態が一貫したまま保たれます。
