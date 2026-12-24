# Gradio Docs MCPサーバーの使用

Tags: MCP, TOOL, LLM, SERVER, DOCS

このガイドでは、公式のGradio Docs MCPサーバーを使用する方法について説明します。

### 前提条件

MCPプロトコルを使用してツール呼び出しをサポートするLLMアプリケーションが必要です。例：Claude Desktop、Cursor、またはCline（これらは「MCPクライアント」と呼ばれます）。

## なぜMCPサーバー？

ワークフローでLLMを使用している場合、このサーバーを追加することで、Gradioに関する適切なコンテキストで強化され、体験がはるかに高速でスムーズになります。

<video src="https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/gradio-guides/mcp-docs.mp4" style="width:100%" controls preload> </video>

サーバーはスペースで実行されており、Gradioを使用して完全に起動されました。すべてのコードは[こちら](https://huggingface.co/spaces/gradio/docs-mcp)でご覧になれます。GradioでMCPサーバーを構築する方法については、[前のガイド](./building-an-mcp-client-with-gradio)を参照してください。

## クライアントへのインストール

ストリーマブルHTTPをサポートするクライアント（例：Cursor、Windsurf、Cline）の場合、MCP構成に次の構成を追加するだけです：

```json
{
  "mcpServers": {
    "gradio": {
      "url": "https://gradio-docs-mcp.hf.space/gradio_api/mcp/"
    }
  }
}
```

以下にCursorの手順を示しますが、Windsurfのドキュメントは[こちら](https://docs.windsurf.com/windsurf/mcp)、Clineのドキュメントは[こちら](https://docs.cline.bot/mcp-servers/configuring-mcp-servers)で、セットアップは類似しています。

### Cursor

1. Cursorの最新バージョンを使用していることを確認し、Cursor > Settings > Cursor Settings > MCPに移動します。
2. '+ Add new global MCP server'をクリックします。
3. 次のJSONをファイルにコピーペーストし、保存します。
```json
{
  "mcpServers": {
    "gradio": {
      "url": "https://gradio-docs-mcp.hf.space/gradio_api/mcp/"
    }
  }
}
```
4. これですべてです！ツールがロードされ、設定ページでステータスが緑色になるはずです。更新アイコンをクリックするか、数秒待つ必要がある場合があります。

![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/gradio-guides/cursor-mcp.png)

### Claude Desktop

1. Claude Desktopはstdioのみをサポートしているため、[Node.jsをインストール](https://nodejs.org/en/download/)する必要があります。
2. Claude Desktopの最新バージョンを使用していることを確認し、Claude > Settings > Developer > Edit Configに移動します。
3. お気に入りのエディタでファイルを開き、次のJSONをコピーペーストし、ファイルを保存します。
```json
{
  "mcpServers": {
    "gradio": {
      "command": "npx",
      "args": [
        "mcp-remote",
        "https://gradio-docs-mcp.hf.space/gradio_api/mcp/"
      ]
    }
  }
}
```
4. Claude Desktopを再起動し、準備完了です。検索とツールアイコン、または開発者設定ページにロードされているのが表示されるはずです。

![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/gradio-guides/claude-desktop-mcp.gif)

## ツール

現在、サーバーには2つのツールがあります：`gradio_docs_mcp_load_gradio_docs`および`gradio_docs_mcp_search_gradio_docs`です。

これらのツールは、Gradioのドキュメントをロードして、特定のトピックについて検索するために使用できます。

## 結論

このガイドでは、Gradio Docs MCPサーバーを設定して使用する方法を説明しました。これにより、LLMアプリケーションでGradioのドキュメントに簡単にアクセスできます。
