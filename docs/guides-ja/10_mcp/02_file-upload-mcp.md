# ファイルアップロードMCPサーバー

Tags: MCP, TOOL, LLM, SERVER, DOCS

リモートのGradio MCPサーバーをファイル（画像、ビデオ、オーディオ）を入力として使用しようとした場合、次のエラーに遭遇したことがあるかもしれません：

<img src="https://huggingface.co/datasets/freddyaboulton/bucket/resolve/main/MCPError.png">

理由は、Gradioサーバーが別のマシンでホストされているため、入力ファイルは公開URL経由で利用可能であり、リモートマシンでダウンロード可能である必要があるからです。

インターネット上にファイルをホストする方法は多くありますが、すべてワークフローに手動ステップを追加する必要があります。LLMエージェントの時代、このステップを自動的に処理してくれることを期待しないといけない不是吗？

この投稿では、LLMを「ファイルアップロード」MCPサーバーに接続して、適切な場合にファイルアップロードを処理する方法を示します！

## ファイルアップロードMCPサーバーの使用

バージョン5.36.0以降、Gradioには実行中のGradioアプリケーションにファイルをアップロードするビルトインMCPサーバーが含まれています。サーバーの`View API`ページで、ツールのいずれかがファイル入力を必要とする場合、次のコードスニペットが表示されるはずです：

<img src="https://huggingface.co/datasets/freddyaboulton/bucket/resolve/main/MCPConnectionDocs.png">

MCPサーバーを開始するコマンドは2つの引数を受け取ります：

- ファイルをアップロードするGradioアプリケーションのURL（またはHugging FaceスペースID）。この場合、`http://127.0.0.1:7860`。
- サーバーがファイルからアップロードを許可するコンピューターのローカルディレクトリ（`<UPLOAD_DIRECTORY>`）。セキュリティのため、このディレクトリを可能な限り狭くして、意図しないファイルアップロードを防止してください。

画像で述べたように、MCPクライアントから接続する前に[uv](https://docs.astral.sh/uv/getting-started/installation/)（Pythonスクリプトを実行できるPythonパッケージマネージャー）をインストールする必要があります。

Gradioがローカルにインストールされていて、uvをインストールしたくない場合は、`uvx`コマンドをgradioバイナリのパスに置き換えることができます。以下のようなものになります：

```json
"upload-files": {
    "command": "<gradioバイナリの絶対パス>",
    "args": [
    "upload-mcp",
    "http://localhost:7860/",
    "/Users/freddyboulton/Pictures"
    ]
}
```

アップロードサーバーに接続した後、LLMエージェントは自動的にファイルをアップロードするタイミングを知るようになります！

<img src="https://huggingface.co/datasets/freddyaboulton/bucket/resolve/main/Ghibliafy.png">

## 結論

このガイドでは、エージェントがGradio MCPサーバーを使用する前にファイルをアップロードできるように、アップロードファイルMCPサーバーに接続する方法について説明しました。意図しないファイルアップロードを防止するために、`<UPLOAD_DIRECTORY>`を可能な限り小さく設定することを忘れないでください！
