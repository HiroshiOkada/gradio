# 5分でカスタムコンポーネント

Gradioには、開発者が独自のカスタムコンポーネントを作成し、Gradioアプリで使用できる機能が含まれています。コンポーネントをPythonパッケージとして公開することで、他のユーザーも使用できるようになります。

ユーザーは、カスタムコンポーネントで`gr.Blocks`、`gr.Interface`、API使用、テーマなど、Gradioの既存のすべての機能を使用できます。このガイドでは、カスタムコンポーネントの作成方法について解説します。

## インストール

以下が必要です：

* Python 3.10+ (<a href="https://www.python.org/downloads/" target="_blank">こちらからインストール</a>)
* pip 21.3+ (`python -m pip install --upgrade pip`)
* Node.js 24+ (<a href="https://nodejs.dev/en/download/package-manager/" target="_blank">こちらからインストール</a>)
* npm 9+ (<a href="https://docs.npmjs.com/downloading-and-installing-node-js-and-npm/" target="_blank">こちらからインストール</a>)
* Gradio 5+ (`pip install --upgrade gradio`)

## ワークフロー

カスタムコンポーネントのワークフローは4つのステップで構成されています：作成、開発、ビルド、公開。

1. 作成：カスタムコンポーネントの開発を始めるためのテンプレートを作成します。
2. 開発：サンプルアプリとホットリロードで開発サーバーを起動し、カスタムコンポーネントを簡単に開発できます。
3. ビルド：カスタムコンポーネントのPythonとJavaScriptコードを含むPythonパッケージをビルドします。これで公式になります！
4. 公開：パッケージを[PyPi](https://pypi.org/)と/またはサンプルアプリを[HuggingFace Spaces](https://hf.co/spaces)にアップロードします。

これらの各ステップは、カスタムコンポーネントCLIを介して実行されます。`gradio cc`または`gradio component`で呼び出せます。

ヒント: `gradio cc --help`を実行して、利用可能なすべてのコマンドのヘルプメニューを取得します。このガイドではカバーされていないコマンドもあります。任意のコマンド名に`--help`を付けて、そのコマンドのヘルプページを表示できます。例えば、`gradio cc create --help`。

## 1. 作成

以下のコマンドを任意の作業ディレクトリで実行して、新しいテンプレートをブートストラップします：

```bash
gradio cc create MyComponent --template SimpleTextbox
```

`MyComponent`の代わりに、コンポーネントに任意の名前を付けます。

`SimpleTextbox`の代わりに、任意のGradioコンポーネントをテンプレートとして使用できます。`SimpleTextbox`は、`Textbox`コンポーネントの簡略化バージョンで、最初のカスタムコンポーネントを作成する際に特に有用です。
他に、始めるのに良いコンポーネント：`SimpleDropdown`、`SimpleImage`、または`File`。

ヒント: 利用可能なコンポーネントテンプレートのリストを取得するには、`gradio cc show`を実行します。

`create`コマンドは以下を行います：

1. コンポーネント名を小文字にして、以下の構造でディレクトリを作成します：
```directory
- backend/ <- カスタムコンポーネントのPythonコード
- frontend/ <- カスタムコンポーネントのJavaScriptコード
- demo/ <- カスタムコンポーネントを使用するサンプルアプリ。コンポーネントの開発のためにこれを修正！
- pyproject.toml <- パッケージのビルドとパッケージメタデータの指定に使用。
```

2. 開発モードでコンポーネントをインストール

各ディレクトリには、開発を開始するのに必要なコードが含まれています！

## 2. 開発

新しいコンポーネントを作成したら、`ディレクトリに移動して`以下を実行することで開発サーバーを起動できます

```bash
gradio cc dev
```

コンソールに印刷されるいくつかの行が表示されます。

最も重要なのは、以下が表示される行です：

> フロントエンドサーバー（ここへ）：http://localhost:7861/

ポート番号は異なる場合があります。

そのリンクをクリックして、ホットリロードモードでデモアプリを起動します。これで、バックエンドとフロントエンドに変更を加えると、サンプルアプリで結果がリアルタイムに反映されます！後のガイドで実際の例を見ていきます。

ヒント: カスタムコンポーネントディレクトリから開発モードを実行する必要はありません。`dev`モードの最初の引数はディレクトリへのパスです。デフォルトでは現在のディレクトリを使用します。

## 3. ビルド

カスタムコンポーネントの実装に満足したら、開発サーバーの外で使用するために`build`できます。

コンポーネントディレクトリから、以下を実行します：

```bash
gradio cc build
```

これにより、`dist/`サブディレクトリに`tar.gz`と`.whl`ファイルが作成されます。
あなたや他の人がその`.whl`ファイルをインストール（`pip install <whlへのパス>`）すると、あらゆるgradioアプリでカスタムコンポーネントを使用できます！

`build`コマンドはまた、カスタムコンポーネントのドキュメントも生成します。これはインタラクティブなスペースと静的な`README.md`の形式を取ります。`--no-generate-docs`を渡してこれを無効にできます。[専用ガイド](https://gradio.app/guides/documenting-custom-components)でドキュメントジェネレーターについて詳しく読むことができます。

## 4. 公開

現在、パッケージはあなたのコンピュータ上の`.whl`ファイルでのみ利用可能です。
`publish`コマンドでそのファイルを世界と共有できます！

コンポーネントディレクトリから以下のコマンドを実行するだけです：

```bash
gradio cc publish
```

これにより、次のプロセスがガイドされます：

1. 配布ファイルをPyPiにアップロードします。これにより、デモをHugging Face Spacesにアップロードしやすくなります。それ以外の場合、パッケージはパブリックに利用可能なURLに存在する必要があります。PyPiへのアップロードを決定した場合、PyPIユーザー名とパスワードが必要です。[こちら](https://pypi.org/account/register/)で取得できます。
2. コンポーネントのデモをHugging Face Spacesにアップロードします。これもオプションです。

以下は公開の例です：

<video autoplay muted loop>
  <source src="https://gradio-builds.s3.amazonaws.com/assets/text_with_attachments_publish.mov" type="video/mp4" />
</video>

## 結論

カスタムコンポーネントの作成に関する高レベルなワークフローを知った今、次のガイドで詳しく学ぶことができます！ガイドを読んだ後、HuggingFace Hubの[コレクション](https://huggingface.co/collections/gradio/custom-components-65497a761c5192d981710b12)をチェックして、他の人のコードから学んでください。

ヒント: 他の人からのカスタムコンポーネントから始めたい場合は、[ガイド](./frequently-asked-questions#do-i-always-need-to-start-my-component-from-scratch)をご覧ください。
