# クイックスタート

GradioはオープンソースのPythonパッケージで、機械学習モデル、API、または任意のPython関数のためのデモやWebアプリケーションを素早く**構築**できます。その後、Gradioの内蔵共有機能を使って、デモやWebアプリケーションへのリンクを数秒で**共有**できます。*JavaScript、CSS、またはWebホスティングの経験は不要です！*

<img src="https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/gradio-guides/gif-version.gif" style="padding-bottom: 10px">

独自のデモを作成するにはPythonコードを数行書くだけです。始めましょう 💫

## インストール

**前提条件**: Gradioには[Python 3.10以上](https://www.python.org/downloads/)が必要です。

Gradioを`pip`を使ってインストールすることをお勧めします。`pip`はPythonにデフォルトで含まれています。ターミナルまたはコマンドプロンプトで以下を実行してください：

```bash
pip install --upgrade gradio
```

ヒント: Gradioは仮想環境にインストールするのが最も良いでしょう。すべての主要なオペレーティングシステム向けの詳細なインストール手順は<a href="https://www.gradio.app/main/guides/installing-gradio-in-a-virtual-environment">こちら</a>で提供されています。

## 最初のデモの構築

Gradioはお使いの好きなコードエディタ、Jupyterノートブック、Google Colab、Pythonを記述する他のあらゆる場所で実行できます。最初のGradioアプリを書いてみましょう：

$code_hello_world_4

ヒント: インポート名を<code>gradio</code>から<code>gr</code>に短くしています。これはコードの可読性を向上させるために広く採用されている規約です。

これでコードを実行しましょう。`app.py`という名前のファイルにPythonコードを記述した場合は、ターミナルから`python app.py`を実行します。

ファイルから実行している場合、デモはブラウザの[http://localhost:7860](http://localhost:7860)で開きます。ノートブック内で実行している場合、デモはノートブック内に埋め込まれて表示されます。

$demo_hello_world_4

左側のテキストボックスに名前を入力し、スライダーをドラッグして、[送信]ボタンを押してください。右側に挨拶メッセージが表示されるはずです。

ヒント: ローカルで開発している場合、<strong>ホットリロードモード</strong>でGradioアプリを実行できます。これにより、ファイルに変更を加えるたびにGradioアプリが自動的にリロードされます。そのためには、`python`の代わりにファイル名の前に`gradio`と入力するだけです。上記の例では、ターミナルで`gradio app.py`と入力します。また、<code>--vibe</code>フラグを使用して<strong>vibeモード</strong>を有効にすることもできます。例えば、<code>gradio --vibe app.py</code>のようにします。これにより、ブラウザ内のチャットを使って自然言語でGradioアプリの作成や編集を行うことができます。詳しくは、<a href="https://www.gradio.app/guides/developing-faster-with-reload-mode">ホットリローディングガイド</a>をご覧ください。

**`Interface`クラスについて**

最初のデモを作成するために、`gr.Interface`クラスのインスタンスを作成したことに気づいたと思います。`Interface`クラスは、1つ以上の入力を受け取り、1つ以上の出力を返す機械学習モデルのデモを作成するために設計されています。

`Interface`クラスには3つの必須引数があります：

- `fn`: ユーザーインターフェース（UI）でラップする関数
- `inputs`: 入力の用に使用するGradioコンポーネント。コンポーネントの数は、関数の引数の数と一致する必要があります。
- `outputs`: 出力の用に使用するGradioコンポーネント。コンポーネントの数は、関数の戻り値の数と一致する必要があります。

`fn`引数は非常に柔軟です。UIでラップしたい*任意*のPython関数を渡すことができます。上記の例では比較的一般的な関数を見ましたが、その関数は音楽ジェネレーターから税務計算機、事前学習済み機械学習モデルの予測関数まで、あらゆるものになり得ます。

`inputs`および`outputs`引数は1つ以上のGradioコンポーネントを受け取ります。後で見ていくように、Gradioには[30以上の内蔵コンポーネント](https://www.gradio.app/docs/gradio/introduction)（`gr.Textbox()`、`gr.Image()`、`gr.HTML()`コンポーネントなど）が含まれており、機械学習アプリケーションのために設計されています。

ヒント: `inputs`および`outputs`引数には、これらのコンポーネントの名前を文字列（`"textbox"`）またはクラスのインスタンス（`gr.Textbox()`）のどちらでも渡すことができます。

上記のように、関数が1つ以上の引数を受け取る場合は、関数の各引数に対応する入力コンポーネントを`inputs`にリストとして渡し、順番に一致させてください。同様に、関数が複数の値を返す場合も、コンポーネントのリストを`outputs`に渡すだけです。この柔軟性が`Interface`クラスをデモ作成のための非常に強力な方法にしています。

`gr.Interface`については、[Interfaceの構築](https://www.gradio.app/main/guides/the-interface-class)に関するシリーズで詳しく解説します。

## デモの共有

共有できない美しいデモにどんな意味があるでしょうか？Gradioを使えば、Webサーバーへのホスティングの手間を心配することなく、機械学習デモを簡単に共有できます。`launch()`で`share=True`を設定するだけで、デモへの公開URLが作成されます。例のデモに戻り、最後の行を以下のように変更しましょう：

```python
import gradio as gr

def greet(name):
    return "Hello " + name + "!"

demo = gr.Interface(fn=greet, inputs="textbox", outputs="textbox")
    
demo.launch(share=True)  # 追加パラメータ1つでデモを共有 🚀
```

このコードを実行すると、数秒以内にデモの公開URLが生成されます。以下のようなURLになります：

👉 &nbsp; `https://a23dsf231adb.gradio.live`

これで、世界中の誰でもブラウザからGradioのデモを試すことができ、機械学習モデルとすべての計算は引き続きローカルのコンピュータで実行され続けます。

デモの共有について詳しくは、[Gradioアプリケーションの共有](https://www.gradio.app/guides/sharing-your-app)に関する専用ガイドをお読みください。

## Gradioの概要

ここまでは、Gradioで素早くデモを構築できる高レベルクラスの`Interface`クラスについて話してきました。では、Gradioには他に何が含まれているのでしょうか？

### `gr.Blocks`によるカスタムデモ

Gradioは、よりカスタマイズ可能なレイアウトとデータフローを持つWebアプリケーションを設計するための低レベルのアプローチとして、`gr.Blocks`クラスを提供しています。Blocksには、ページ上のコンポーネントの配置の制御、複数のデータフローやより複雑な対話の処理（例えば、出力を他の関数の入力として使用できるなど）、ユーザーの操作に基づいたコンポーネントのプロパティ/表示の更新などがサポートされています。これらすべてをPythonで実行できます。

`gr.Blocks()`を使用して非常にカスタマイズされた複雑なアプリケーションを構築できます。例えば、人気のある画像生成[Automatic1111 Web UI](https://github.com/AUTOMATIC1111/stable-diffusion-webui)はGradio Blocksを使用して構築されています。`gr.Blocks`については、[Blocksによる構築](https://www.gradio.app/guides/blocks-and-event-listeners)のシリーズで詳しく解説します。

### `gr.ChatInterface`によるチャットボット

Gradioには、チャットボットUIの作成に特にもう一つの高レベルクラス、`gr.ChatInterface`が含まれています。`Interface`と同様に、関数を提供すると、Gradioが完全に機能するチャットボットUIを作成します。チャットボットを作成したい場合は、[`gr.ChatInterface`に関する専用ガイド](https://www.gradio.app/guides/creating-a-chatbot-fast)に直接ジャンプしてください。

### Gradio Python & JavaScriptエコシステム

ここまではコアの`gradio`Pythonライブラリの大まかな内容でしたが、Gradioはさらに多くのものを持っています！これはPythonおよびJavaScriptライブラリのエコシステム全体で、PythonやJavaScriptで機械学習アプリケーションを構築したり、プログラムでクエリを実行したりできます。以下はGradioエコシステムの他の関連部分です：

* [Gradio Pythonクライアント](https://www.gradio.app/guides/getting-started-with-the-python-client) (`gradio_client`): Pythonで任意のGradioアプリをプログラムでクエリ。
* [Gradio JavaScriptクライアント](https://www.gradio.app/guides/getting-started-with-the-js-client) (`@gradio/client`): JavaScriptで任意のGradioアプリをプログラムでクエリ。
* [Hugging Face Spaces](https://huggingface.co/spaces): 無料でGradioアプリケーションをホスティングできる最も人気のある場所！
* [サーバーモード](https://www.gradio.app/guides/server-mode) (`gradio.Server`): Gradioのバックエンドのみを使用して完全にカスタムなフロントエンドを構築（キュー、ストリーミング、MCP、ZeroGPU、およびSpacesホスティングを含む）。

## 次に何をするか？

Gradioガイドを使用して、Gradioについて順を追って学び続けましょう。ここでは説明、サンプルコード、埋め込みインタラクティブデモが含まれています。次は：[Interfaceクラスについてさらに詳しく](https://www.gradio.app/guides/the-interface-class)をご覧ください。

または、すでに基本的な内容を把握しており、特定の何かを探している場合は、より[技術的なAPIドキュメント](https://www.gradio.app/docs/)を検索できます。
