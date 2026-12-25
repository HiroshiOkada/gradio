# サーバーモード

Tags: API, MCP, FASTAPI, SERVER

この投稿では、Gradioのバックエンドを活用しながら、Gradioアプリケーションの完全にカスタムなフロントエンドを構築する方法を示します。つまり、キューとストリーミング、MCPツールサポート、ZeroGPUサポート、Hugging Face Spacesでのホスティングを含むAPIサーバーをstill获得できます。

これを行うには、**サーバーモード**を使用します：`gradio.Server`を直接インスタンス化します。`gradio.Server`クラスは、GradioのAPIエンジンが内蔵されたFastAPIサーバーであるため、バックエンドのすべてのメリットを、_frontend（Reactアプリ、シンプルなHTMLページ、または任意のvibe-codedフロントエンド）の種類の完全な柔軟性とともに获得できます。

## `gradio.Server`の使用時機

次のいずれかが当てはまる場合に、`gr.Blocks`の代わりに`gradio.Server`を使用します：

- Gradioのバックエンドによる**完全にカスタム（おそらくvibe-codedな）UI**（独自のHTML、React、Svelteなど）が欲しい
- Gradio APIエンドポイント alongside **フルFastAPIコントロール**（カスタムGET/POSTルーター、ミドルウェア、依存性注入）が欲しい
- ZeroGPU付きまたはなしで**Spacesにホストするサービス**を構築中だが、Gradioコンポーネントを必要としない

GradioのビルトインUIコンポーネントに満足している場合は、代わりに`gr.Blocks`、`gr.ChatInterface`、または`gr.Interface`を使用します。

## インストール

`gradio.Server`はメインのGradioパッケージに含まれています。MCPサポートを望む場合は、エクストラをインストールします：

```bash
pip install "gradio[mcp]"
```

## 最小限の例

以下が、サーバーモードアプリの最もシンプルなものです - UIなしの単一APIエンドポイント：

```python
from gradio import Server

app = Server()

@app.api(name="hello")
def hello(name: str) -> str:
    return f"こんにちは、{name}さん！"

app.launch()
```

これだけです。このスクリプトを実行すると、以下が得られます：

- キューとSSEストリーミングを備えた`/gradio_api/call/hello`のGradio APIエンドポイント
- `/gradio_api/info`の自動生成されたAPIドキュメント
- `/hello`を名前で呼び出せるPythonおよびJavaScriptクライアント

Gradio Pythonクライアントでテストできます：

```python
from gradio_client import Client

client = Client("http://localhost:7860")
result = client.predict("世界", api_name="/hello")
print(result)  # "こんにちは、世界さん！"
```

## カスタムルーター

`gradio.Server`はFastAPIを継承しているため、あらゆるルーターを直接追加できます：

```python
from gradio import Server
from fastapi.responses import HTMLResponse

app = Server()

@app.api(name="hello")
def hello(name: str) -> str:
    return f"こんにちは、{name}さん！"

@app.get("/", response_class=HTMLResponse)
async def homepage():
    return "<h1>私のAPIへようこそ</h1>"

@app.get("/health")
async def health():
    return {"status": "ok"}

app.launch()
```

カスタムルーターはGradioのデフォルトルーターより優先されます。例えば、`GET /`はGradioのデフォルトUIページを置き換えます。

`app.add_middleware()`、`app.include_router()`、依存性注入、例外ハンドラーなど、すべての標準FastAPI機能も使用できます。

## MCPツール

APIエンドポイントをMCPツールとして公開するには、`@app.mcp.tool()`デコレータを追加し、`launch()`に`mcp_server=True`を渡します：

```python
from gradio import Server

app = Server()

@app.mcp.tool(name="hello")
@app.api(name="hello")
def hello(name: str) -> str:
    """名前で挨拶する。"""
    return f"こんにちは、{name}さん！"

app.launch(mcp_server=True)
```

`@app.mcp.tool()`および`@app.api()`デコレータは独立しています - APIのみのエンドポイントまたはMCPのみのツールを持つことができます。両方を通じた関数を使用可能にしたい場合は、両方を積み重ねます。

## JavaScriptクライアントを使用した完全な例

この例は、すべてを結合します：`/`で提供されるカスタムHTML、同時実行数制限を備えたGradio APIエンドポイント、MCPツール、カスタムRESTエンドポイント、および[Gradio JavaScriptクライアント](/guides/getting-started-with-the-js-client)を介して接続された2つ。

$code_server_app

以下で実行します：

```bash
python run.py
```

その後、ブラウザで`http://localhost:7860`を開きます。カスタムHTMLページは`@gradio/client`JavaScriptライブラリを使用してGradio APIエンドポイントを呼び出します。同時に、同じエンドポイントがMCPツールおよび`/gradio_api/call/add`および`/gradio_api/call/multiply`のREST APIでも利用可能です。

注：`Server`アプリがZeroGPUを使用する場合、ブラウザから`@gradio/client`を介してGradio APIエンドポイントを呼び出す_必要があります_。JavaScriptクライアントは、ZeroGPUクォータ処理に必要なHugging Face iframe認証ヘッダーを転送します。

## 同時実行とストリーミング

`app.api()`は、`gr.api()`と同じ同時実行およびストリーミングオプションのすべてをサポートします：

```python
@app.api(name="generate", concurrency_limit=2, stream_every=0.5)
async def generate(prompt: str):
    for token in model.generate(prompt):
        yield token
```

ジェネレーター関数は、通常のGradioアプリと同じく、自動的にSSEを介して結果をストリーミングします。`concurrency_limit`パラメータは、このエンドポイントへの同時呼び出しの数を制御します。デフォルトでは、GPUで実行される多くのMLワークロードは1人のユーザーのみをサポートできるため、1に設定されています。ただし、外部APIを呼び出す場合など、この値を増やすか、`None`に設定してFastAPIのデフォルトを使用できます。

完全なAPIリファレンスについては、[`Server`ドキュメント](/docs/gradio/server)を参照してください。
