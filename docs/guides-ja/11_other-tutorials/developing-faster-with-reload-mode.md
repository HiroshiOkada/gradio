# リロードモードとVibeモードで高速開発

**前提条件**: このガイドではBlocksの知識が必要です。まず[Blocksガイド](https://gradio.app/blocks-and-event-listeners)をお読みください。

このガイドでは、ホットリロード、Python IDEでのリロード、およびJupyter NotebookでのGradioの使用について説明します。

## なぜホットリロード？

Gradioデモを構築しているとき、特にBlocksから構築している場合、変更をテストするためにコードを継続的に再実行するのが面倒だと感じるかもしれません。

コードを書くのを高速化し、便利にするために、**Python IDE**（VS Code、Sublime Text、PyCharmなど）で開発している場合、または generally ターミナルからPythonコードを実行している場合に、Gradioアプリを即座に「リロード」しやすくしました。**Jupyter Notebook**（またはColabなどの類似環境）を使用している場合も、セルをより速く再実行できる同様の「マジックコマンド」を開発しました。

この短いガイドでは、これらの両方の方法をカバーします。Pythonの書き方に関係なく、Gradioアプリをより速く構築する方法を理解できます。

## Python IDEリロード 🔥

Python IDEを使用してGradio Blocksを構築している場合、コードファイル（`run.py`と呼びましょう）は以下のようになるかもしれません：

```python
import gradio as gr

with gr.Blocks() as demo:
    gr.Markdown("# Gradioからの挨拶！")
    inp = gr.Textbox(placeholder="お名前は何ですか？")
    out = gr.Textbox()

    inp.change(fn=lambda x: f"ようこそ、{x}！",
               inputs=inp,
               outputs=out)

if __name__ == "__main__":
    demo.launch()
```

問題は、レイアウト、イベント、またはコンポーネントに変更を加えるたびに、`python run.py`を書いてアプリを閉じて再実行する必要があることです。

これを行う代わりに、1語を変更することで**リロードモード**でコードを実行できます：`python`を`gradio`に変更します：

ターミナルで`gradio run.py`を実行します。それだけです！

次に、以下のようなものが表示されるのがわかるでしょう：

```bash
Watching: '/Users/freddy/sources/gradio/gradio', '/Users/freddy/sources/gradio/demo/'

Running on local URL:  http://127.0.0.1:7860
```

ここで重要な部分は`Watching...`と表示されている行です。ここで何が起こっているかというと、Gradioは`run.py`ファイルが存在するディレクトリを観察し、ファイルが変更された場合は自動的にファイルを再実行します。これでコードを書くことに集中でき、Gradioデモが自動的に更新されます🥳

ヒント：`gradio`コマンドは、リロードモードでは`launch()`メソッドが呼び出されないため、`launch()`メソッドに渡されるパラメータを検出しません。例えば、`launch()`で`auth`や`show_error`を設定しても、アプリには反映されません。

リロードモードを使用する際に覚えておくべき重要なことがあります：Gradioはコード内のGradio Blocks/Interfaceデモを`demo`として具体的に探します。デモに別の名前を付けた場合は、コードでデモの名前を2番目のパラメータとして渡す必要があります。つまり、`run.py`ファイルが以下のようだった場合：

```python
import gradio as gr

with gr.Blocks() as my_demo:
    gr.Markdown("# Gradioからの挨拶！")
    inp = gr.Textbox(placeholder="お名前は何ですか？")
    out = gr.Textbox()

    inp.change(fn=lambda x: f"ようこそ、{x}！",
               inputs=inp,
               outputs=out)

if __name__ == "__main__":
    my_demo.launch()
```

次に、以下のようにリロードモードで起動します：`gradio run.py --demo-name=my_demo`。

デフォルトでは、GradioはスクリプトにUTF-8エンコーディングを使用します。**リロードモードの場合**、UTF-8以外のエンコーディング形式（例えばcp1252）を使用している場合は、以下のようにしてください：

1. Pythonスクリプトのエンコーディング宣言を設定します。例：`# -*- coding: cp1252 -*-`
2. コードエディタがそのエンコーディング形式を識別していることを確認します。
3. 以下のように実行します：`gradio run.py --encoding cp1252`

🔥 アプリがコマンドライン引数を受け取る場合、それらも渡すことができます。以下が例です：

```python
import gradio as gr
import argparse

parser = argparse.ArgumentParser()
parser.add_argument("--name", type=str, default="User")
args, unknown = parser.parse_known_args()

with gr.Blocks() as demo:
    gr.Markdown(f"# {args.name}さん、こんにちは！")
    inp = gr.Textbox()
    out = gr.Textbox()

    inp.change(fn=lambda x: x, inputs=inp, outputs=out)

if __name__ == "__main__":
    demo.launch()
```

以下のように実行できます：`gradio run.py -- --name Gretel`

`--`セパレータの後はすべてアプリにそのまま渡されるので、アプリの引数は自由に名前を付けられます -- `gradio`オプションと一致するものでも！

```bash
gradio run.py --demo-name my_demo -- --demo-name production
```

ここで、`gradio`は最初の`--demo-name`を読み取り、アプリは2番目を受け取ります。

余談ですが、この自動リロードは、`run.py`ソースコードまたはGradioソースコードを変更した場合に発生します。つまり、[Gradio自体に貢献する](https://github.com/gradio-app/gradio/blob/main/CONTRIBUTING.md)場合、これは役に立つかもしれません✅

## リロードの制御 🎛️

デフォルトでは、リロードモードは、あなたが加えたすべての変更に対してスクリプト全体を再実行します。しかし、望ましくない場合もあります。例えば、機械学習モデルの読み込みは、時間を節約するために一度だけ実行するのが良いでしょう。また、`numpy`や`tiktoken`のように、リロードされるとエラーをスローするCやRustの拡張を使用するPythonライブラリもあります。

これらの状況では、`if gr.NO_RELOAD:` コードブロック内に再実行したくないコードを配置できます。開発プロセス中にtransformersモデルを一度だけ読み込むための使用方法の例を以下に示します。

ヒント：`gr.NO_RELOAD`の値は`True`です。つまり、開発が終了して本番で実行したい場合にスクリプトを変更する必要はありません。単に`gradio`の代わりに`python`でファイルを実行するだけです。

```python
import gradio as gr

if gr.NO_RELOAD:
	from transformers import pipeline
	pipe = pipeline("text-classification", model="cardiffnlp/twitter-roberta-base-sentiment-latest")

demo = gr.Interface(lambda s: {d["label"]: d["score"] for d in pipe(s)}, gr.Textbox(), gr.Label())

if __name__ == "__main__":
    demo.launch()
```

## Vibeモード

Gradioの**Vibeモード**を有効にすることもできます。これは、自然言語を使用してGradioアプリを書いたり編集したりするためのブラウザ内のチャットを提供します。これを有効にするには、Gradioで`--vibe`フラグを使用して実行するだけです。例：`gradio --vibe app.py`。

Vibeモードでは、自然言語でコマンドを記述し、LLMがGradioアプリのコードを書いたり編集したりできます。LLMはHugging Faceの[Inference Providers](https://huggingface.co/docs/inference-providers/en/index)によって駆動されるので、これを使用するにはHugging Faceにローカルでログインしている必要があります。

注：Vibeモードが有効になっている場合、Gradioエンドポイントにアクセスできる誰でもファイルを変更し、ホストマシンで任意のコードを実行できます。ローカル開発のみで使用してください。

## Jupyter Notebookのマジック 🔮

Jupyter Notebook（またはColab Notebookなど）を使用してコードを開発している場合はどうすればよいでしょうか？私たちにも何かあります！

ブロックデモを作成して実行する**マジックコマンド**を開発しました。そのためには、ノートブックの先頭でgradio拡張をロードします：

`%load_ext gradio`

次に、Gradioデモを開発しているセルで、単に先頭にマジックコマンド **`%%blocks`** を書き、通常どおりレイアウトとコンポーネントを書きます：

```py
%%blocks

import gradio as gr

with gr.Blocks() as demo:
    gr.Markdown(f"# {args.name}さん、こんにちは！")
    inp = gr.Textbox()
    out = gr.Textbox()

    inp.change(fn=lambda x: x, inputs=inp, outputs=out)
```

以下に注目してください：

- デモを起動する必要はありません -- Gradioが自動的にそれをやります！

- セルを再実行するたびに、Gradioは同じポートで同じ基盤となるウェブサーバーを使用してアプリを再レンダリングします。つまり、通常通りにセルを再実行するよりも_はるかに速く_変更を見ることができます。

以下がJupyterノートブックでの見た目です：

![](https://gradio-builds.s3.amazonaws.com/demo-files/jupyter_reload.gif)

🪄 これはColabノートブックでも機能します！[こちらがColabノートブック](https://colab.research.google.com/drive/1zAuWoiTIb3O2oitbtVb2_ekv1K6ggtC1?usp=sharing)で、Blocksマジックが実際に動作しているのを見ることができます。変更を加えて、Gradioコードを含むセルを再実行してみてください！

ヒント：Colabでデモをセルに表示させるには、`%%blocks --share`を使用する必要があるかもしれません。

ノートブックマジックは теперь著者のGradioデモ構築方法の優先オプションです。Pythonの書き方に関係なく、これらの方法のいずれかがGradioを使用するはるかに良い開発体験を提供できることを願っています。

---

## 次のステップ

Gradioでどのように高速に開発できるかを知った今、自分で構築を始めましょう！

インスピレーションを探している場合は、他の人がGradioで構築したデモを探検してみてください。[公開Hugging Faceスペースを閲覧](http://hf.space/) 🤗
