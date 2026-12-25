# よくある質問（FAQ）

## カスタムコンポーネントを使用する前に何をインストールする必要がありますか？

カスタムコンポーネントを使用する前に、Python 3.10+、Node.js v18+、npm 9+、Gradio 4.0+（ preferably Gradio 5.0+）がインストールされていることを確認してください。

## Gradio 4.0と5.0のカスタムコンポーネントは互換性がありますか？

Gradio 5.0で構築されたカスタムコンポーネントはGradio 4.0と互換性があるはずです。Gradio 4.0でカスタムコンポーネントを構築した場合は、Gradio 5.0と互換性を持つようにコンポーネントを再構築する必要があります。以下の手順に従ってください：
1. `@gradio/preview`パッケージを更新します。`frontend`ディレクトリに`cd`して、`npm update`を実行します。
2. `pyproject.toml`の`dependencies`キーを変更して、最大許容Gradioバージョンをバージョン5にピンの設定します。例えば、`dependencies = ["gradio>=4.0,<6.0"]`。
3. ビルドと公開コマンドを実行します。

## カスタムコンポーネントの作成に使用できるテンプレートは何ですか？
`gradio cc show`を実行して、ビルトインテンプレートのリストを表示します。
他の人のカスタムコンポーネントから始めることもできます！
単に`git clone`して、修正を加えてください。

## 開発サーバーとは何ですか？
`gradio cc dev`を実行すると、開発サーバーがロードされ、選択したGradioアプリが実行されます。
これは`python <app-file>.py`を実行するのと似ていますが、`gradio`コマンドはホットリロードされるため、変更を即座に確認できます。

## 開発サーバーが動作しませんでした

**1. ターミナルとブラウザコンソールを確認してください**

コードに構文エラーや他の明らかな問題がないことを確認してください。Pythonからトリガーされた例外はターミナルに表示されます。JavaScriptからの例外はブラウザコンソールおよび/またはターミナルに表示されます。

**2. Windowsで開発していますか？**

WindowsのChromeはセキュリティ上の理由でローカルにコンパイルされたsvelteファイルをブロックします。この問題が調査されるまで、Windows Subsystem for Linux（WSL）でカスタムコンポーネントを開発することをお勧めします。

**3. window.__GRADIO_CC__変数を調査してください**

ブラウザコンソールで、`window.__GRADIO__CC`変数を印刷します（コンソールに入力するだけです）。空のオブジェクトの場合、CLIがカスタムコンポーネントのソースコードを見つけられなかったことを意味します。通常、これはカスタムコンポーネントがdevコマンドを実行するために使用された仮想環境とは異なる仮想環境にインストールされている場合に発生します。`--python-path`および`gradio-path`CLI引数を使用して、コンポーネントがインストールされている環境のPythonおよびGradioの実行可能ファイルのパスを指定してください。例えば、`/Users/mary/venv`にあるvirtualenvを使用している場合、それぞれ`/Users/mary/bin/python`および`/Users/mary/bin/gradio`を渡します。

`window.__GRADIO__CC`変数が空でない場合（以下の例を参照）、devサーバーは正しく動作しているはずです。

![](https://gradio-builds.s3.amazonaws.com/demo-files/gradio_CC_DEV.png)

**4. 仮想環境を使用していることを確認してください**
システムにインストールされている他のPython依存関係との競合を防ぐために、仮想環境を使用することを強くお勧めします。

## コンポーネントを毎回ゼロから始める必要がありますか？
いいえ！既存のGradioコンポーネントをテンプレートとして始めることができます。[5分ガイド](./custom-components-in-five-minutes)をご覧ください。
さらに微調整したい場合は、既存のカスタムコンポーネントから始めることもできます。気に入ったカスタムコンポーネントのソースコードを見つけると、そのコードをコンピュータにクローンして`gradio cc install`を実行します。その後、開発サーバーを実行して変更を加えることができます。問題が発生した場合は、リポジトリでissueを開いてコンポーネントの作者に連絡してください。[ギャラリー](https://www.gradio.app/custom-components/gallery)は、公開されているコンポーネントを探すのに最適な場所です。例えば、[PDFコンポーネント](https://www.gradio.app/custom-components/gallery?id=freddyaboulton%2Fgradio_pdf)から始めるには、`git clone https://huggingface.co/spaces/freddyaboulton/gradio_pdf`でスペースをクローンし、`src`ディレクトリに`cd`して`gradio cc install`を実行します。

## カスタムコンポーネントをHuggingFace Spacesにホストする必要がありますか？
HuggingFaceにホストまたは接続せずに、カスタムコンポーネントを開発およびビルドできます。
コンポーネントをGradioコミュニティと共有したい場合は、パッケージをPyPiに公開し、HuggingFaceにデモをホストすることをお勧めします。そうすれば、誰でもそれをインストールまたは試すことができます。

## Gradioでカスタムコンポーネントを実装するために必須のメソッドは何ですか？

`preprocess`、`postprocess`、`example_payload`、`example_value`メソッドを実装する必要があります。コンポーネントがデータモデルを使用しない場合、`api_info`、`flag`、`read_from_flag`メソッドも定義する必要があります。詳しくは[バックエンドガイド](./backend)をお読みください。

## Gradioカスタムコンポーネントの`data_model`の目的は何ですか？

`data_model`は、コンポーネントの期待されるデータ形式を定義し、コンポーネント開発プロセスを簡素化し、コードを自己文書化します。APIの使用と例のキャッシュを合理化します。

## ファイルアップロードを扱うコンポーネントで`FileData`を使用することが重要な理由は？

`FileData`の利用は、ファイルアップロードを期待するコンポーネントにとって重要です。安全なファイル処理、自動キャッシュ、クライアントライブラリ機能の合理化を保証します。

## カスタムGradioコンポーネントにイベントトリガーを追加するには？

`EVENTS`クラス属性でイベントトリガーを定義でき、 desired イベント名をリストすることで、対応するメソッドがコンポーネントに自動的に追加されます。

## `data_model`を定義せずにカスタムGradioコンポーネントを実装できますか？

はい、`data_model`なしでカスタムコンポーネントを作成することは可能ですが、`api_info`、`flag`、`read_from_flag`メソッドを手動で実装する必要があります。

## 学習できるサンプルカスタムコンポーネントはありますか？

スタートするのに使用できるHuggingFace Hubに[コレクション](https://huggingface.co/collections/gradio/custom-components-65497a761c5192d981710b12)の.custom componentsを準備しました！

## Gradioコミュニティによって作成されたカスタムコンポーネントを見つける方法は？

新しいカスタムコンポーネントを発見しやすくするためのギャラリーを作成しています。
その間、`gradio-custom-component`としてタグ付けされたHuggingFace Spacesを[こちら](https://huggingface.co/search/full-text?q=gradio-custom-component&type=space)で検索できます。
