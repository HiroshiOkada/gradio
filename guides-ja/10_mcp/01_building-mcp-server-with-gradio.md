# GradioによるMCPサーバーの構築

Tags: MCP, TOOL, LLM, SERVER

このガイドでは、GradioアプリをMCPサーバーとして機能するように起動する方法について説明します。

結論：`.launch()`で`mcp_server=True`を設定するだけです。

### 前提条件

まだインストールしていない場合は、MCPエクストラ付きでGradioをインストールしてください：

```bash
pip install "gradio[mcp]"
```

これにより、`mcp`パッケージを含む必要な依存関係がインストールされます。また、MCPプロトコルを使用してツール呼び出しをサポートするLLMアプリケーション（例：Claude Desktop、Cursor、またはCline）が必要です（これらは「MCPクライアント」と呼ばれます）。

## MCPサーバーとは？

MCP（Model Control Protocol）サーバーは、ツールを公開し、LLMが使用できるようにするための標準化された方法です。ツールは、LLMが本来持っていない機能（例：画像を生成する能力や、数の素因数を計算する能力など）を提供できます。

## 例：単語の文字数を数える

LLMは、単語の文字数を数えるのが苦手であることで有名です（例："strawberry"の"r"の数）。しかし、それを補助するツールを与えたらどうなるでしょうか？単語またはフレーズの文字数を数えるシンプルなGradioアプリを作成することから始めましょう：

$code_letter_counter

次のことに注目してください：（1）関数の詳細なdocstringを含め、（2）`.launch()`で`mcp_server=True`を設定しました。これだけで、GradioアプリをMCPサーバーとして機能させることができます！今、このアプリを実行すると、以下が行われます：

1. 通常のGradioウェブインターフェースを開始
2. MCPサーバーを開始
3. MCPサーバーURLをコンソールに印刷

MCPサーバーは以下でアクセス可能です：
```
http://your-server:port/gradio_api/mcp/
```

Gradioは`letter_counter`関数を、LLMが使用できるMCPツールに自動的に変換します。関数のdocstringと引数の型ヒントは、ツールの説明とそのパラメータを生成するために使用されます。関数名がツールの名前に使用されます。入力コンポーネント（上の`gr.Textbox`コンポーネントの"strawberry"や"r"など）に提供する初期値は、LLMがその特定の入力パラメータの値を指定しない場合、デフォルト値として使用されます。

今、行う必要があるのは、MCPクライアント（例：Claude Desktop、Cursor、またはCline）にこのURLエンドポイントを追加することだけです。通常、これは設定にこの構成を貼り付けることを意味します：

```
{
  "mcpServers": {
    "gradio": {
      "url": "http://your-server:port/gradio_api/mcp/"
    }
  }
}
```

（ちなみに、Gradioアプリのフッターの「View API」リンクにアクセスし、次に「MCP」をクリックすることで、コピーペーストする正確な構成を見つけることができます。）

![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/gradio-guides/view-api-mcp.png)

## Gradio<>MCP統合の主要機能

1. **ツール変換**: Gradioアプリの各APIエンドポイントは、対応する名前、説明、入力スキーマを持つMCPツールに自動的に変換されます。ツールとスキーマを表示するには、http://your-server:port/gradio_api/mcp/schemaにアクセスするか、Gradioアプリのフッターの「View API」リンクにアクセスし、次に「MCP」をクリックします。

2. **環境変数サポート**: MCPサーバー機能を有効にするには、2つの方法があります：

   * 上記のように`mcp_server`パラメータを使用：
     ```python
     demo.launch(mcp_server=True)
     ```

   * 環境変数を使用：
     ```bash
     export GRADIO_MCP_SERVER=True
     ```

3. **ファイル処理**: Gradio MCPサーバーは、ファイルデータの变換を自動的に処理します。以下を含みます：
   - 画像ファイルを処理し、正しい形式で返す
   - 一時ファイルストレージの管理

   デフォルトでは、Gradio MCPサーバーは、入力画像およびファイルを完全なURLとして受け入れます（"http://..."または"https://..."）。便宜上、STDIOベースのMCPサーバーも生成され、これはリモートGradioアプリにファイルをアップロードし、後のツール呼び出しに使用できるURLを返すために使用できます。

4. **🤗 Spacesでのホスト済みMCPサーバー**: Hugging Face SpacesでGradioアプリケーションを無料で公開でき、無料でホストされたMCPサーバーを持つことができます。そのようなスペースの例：https://huggingface.co/spaces/abidlabs/mcp-tools。以下のように、MCPクライアントにこの構成を追加して、このスペースからのツールをすぐに使用開始できることに注目してください：

```
{
  "mcpServers": {
    "gradio": {
      "url": "https://abidlabs-mcp-tools.hf.space/gradio_api/mcp/"
    }
  }
}
```

<video src="https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/gradio-guides/mcp_guide1.mp4" style="width:100%" controls preload> </video>

ヒント：レイテンシーを最小限に抑え、スループットを最大10倍まで向上させるには、Gradioアプリのイベントリスナーで`queue=False`を設定します。ただし、これにより進行状況通知が無効になるため、長時間実行されるイベントには`queue=True`を設定することをお勧めします。

## 既存のスペースの変換

MCPサーバーとして使用したい既存のスペースがある場合、3つのことをする必要があります：

1. まず、自分のスペースではない場合は、[スペースを複製](https://huggingface.co/docs/hub/en/spaces-more-ways-to-create#duplicating-a-space)します。これにより、アプリに変更を加えることができます。スペースがGPUを必要とする場合、複製されたスペースのハードウェアを元のスペースと同じに設定します。スペースを公開スペースまたはプライベートスペースのいずれかに設定できます。以下で説明するように、MCPサーバーとして両方を使用可能です。
2. 次に、LLMがツールとして呼び出せる関数にdocstringを追加します。docstringは、上記の例コードと同じ形式である必要があります。
3. 最後に、`.launch()`に`mcp_server=True`を追加します。

これですべてです！

## プライベートスペース

公開スペースまたはプライベートスペースのいずれかをMCPサーバーとして使用できます。プライベートスペースをMCPサーバーとして使用したい場合（または、独自のクォータを持つZeroGPUスペース）、リクエストを送信する際に[Hugging Faceトークン](https://huggingface.co/settings/token)を提供する必要があります。これを行うには、構成にヘッダーとして以下のように追加するだけです：

```
{
  "mcpServers": {
    "gradio": {
      "url": "https://abidlabs-mcp-tools.hf.space/gradio_api/mcp/",
      "headers": {
        "Authorization": "Bearer <YOUR-HUGGING-FACE-TOKEN>"
      }
    }
  }
}
```

## 認証と認証情報

アプリが`auth=`（または`auth_dependency`）で起動されている場合、MCPサーバーはアプリの他の部分と同じ認証情報を必要とし、それらなしのリクエストは`401`応答を取得します。MCPクライアントは、各リクエストでログインクッキーを送信するか、`auth_dependency`が読み取る任意のヘッダー（例：`Authorization`ヘッダー）を送信する必要があります。ツール、リソース、プロンプトは、ログインしたユーザーとして実行されるため、関数内で`request.username`が設定されます。

ユーザーをより正確に認証するか、他の種類の認証情報またはトークンを提供让他们して、異なるユーザーにカスタム体験を提供したい場合があります。

Gradioを使用すると、ツール呼び出しを行った基础`starlette.Request`にアクセスでき、ヘッダー、発信IPアドレス、またはネットワークリクエストの一部である任何其他の情報にアクセスできます。これを行うには、関数に`gr.Request`型のパラメータを追加するだけです。Gradioは自動的にリクエストオブジェクトをパラメータとして注入します。

以下が例です：

```py
import gradio as gr

def echo_headers(x, request: gr.Request):
    return str(dict(request.headers))

gr.Interface(echo_headers, "textbox", "textbox").launch(mcp_server=True)
```

このMCPサーバーは、ユーザーの入力を無視し、ユーザーのリクエストからのすべてのヘッダーをエコーバックします。同じアイデアを使用して、より複雑なアプリを構築できます。詳細については、[`gr.Request`のドキュメント](https://www.gradio.app/main/docs/gradio/request)を参照してください（`gr.Request`オブジェクトの基础Starlette属性のみが存在し、Gradioの`.session_hash`などの属性は存在しないことに注意）。

### gr.Headerクラスの使用

MCPサーバー開発における一般的なパターンは、認証ヘッダーを使用してユーザーに代わってサービスを呼び出すことです。上記の例の`gr.Request`オブジェクトの代わりに、`gr.Header`引数を使用できます。Gradioは、受信リクエストからそのヘッダーを自動的に抽出し、関数に渡します。

以下の例では、`X-API-Token`ヘッダーが受信リクエストから抽出され、`make_api_request_on_behalf_of_user`への`x_api_token`引数として渡されます。

`gr.Header`を使用する利点は、MCP接続ドキュメントが、サーバーに接続する際に必要なヘッダーを自動的に表示することです！以下の画像を参照してください：

```python
import gradio as gr

def make_api_request_on_behalf_of_user(prompt: str, x_api_token: gr.Header):
    """みんなのお気に入りのAPIへのリクエストを作成。
    引数:
        prompt: APIに送信するプロンプト。
    戻り値:
        APIからの応答。
    例外:
        AssertionError: APIトークンが有効でない場合。
    """
    return "APIからこんにちは" if not x_api_token else "トークン付きのAPIからこんにちは！"


demo = gr.Interface(
    make_api_request_on_behalf_of_user,
    [
        gr.Textbox(label="プロンプト"),
    ],
    gr.Textbox(label="応答"),
)

demo.launch(mcp_server=True)
```

![MCPヘッダー接続ページ](https://github.com/user-attachments/assets/e264eedf-a91a-476b-880d-5be0d5934134)

### 進行状況の更新送信

Gradio MCPサーバーは、Gradioアプリケーションのキューに基づいて、自動的に進行状況更新をMCPクライアントに送信します。カスタム進行状況更新を送信したい場合は、GradioアプリのUIで進行状況更新を表示するために使用のと同じメカニズムを使用して、`gr.Progress`クラスを使用して行うことができます！

これを行う方法の例：

$code_mcp_progress

`gr.Progress`クラスの[ドキュメント](https://www.gradio.app/docs/gradio/progress)があり、これは`tqdm`呼び出しも自動的に追跡できます。

注：デフォルトでは、対応するGradio関数に`gr.Progress`が含まれていない場合でも、すべてのMCPツールで進行状況通知が有効になっています。ただし、これによりMCPツールにいくつかのオーバーヘッド（通常〜500ms）が追加される可能性があります。進行状況通知を無効にするには、Gradioイベントハンドラーで`queue=False`を設定して、キューの進行状況購読に関連するオーバーヘッドをスキップできます。

## ツール説明の変更

Gradioは、関数名に基づいてツール名を自動的に設定し、関数のdocstringから説明を取得します。ただし、LLMに表示される説明を変更したい場合があります。これを行うには、`Interface`、`ChatInterface`、または任意のイベントリスナーの`api_description`パラメータを使用できます。このパラメータは、3つの異なる種類の値を受け取ります：

* `None`（デフォルト）：ツール説明は、関数のdocstringから自動的に作成されます（docstringがないが、docstringを持つメソッドから継承する場合、親のdocstringから）。
* `False`：ツール説明はLLMに表示されません。
* `str`：ツール説明として使用する任意の文字列。

ツール説明を変更するに加えて、LLMに表示されるツールを切り替えることもできます。これを行うには、デフォルトで`True`である`show_api`パラメータを設定します。これを`False`に設定すると、APIドキュメントとMCPサーバーの両方からエンドポイントを非表示にします。複数のツールを公開している場合、アプリのユーザーは、「MCPまたはAPIを表示」パネルでチェックボックスをチェックして、MCPサーバーに追加したいツールを切り替えることもできます。

以下が、`api_description`および`show_api`パラメータのアクションを示す例です：

$code_mcp_tools

## MCPリソースとプロンプト

ツール（一般的な関数を実行し、Gradio MCP統合を通じて公開される任意の関数のデフォルト）に加えて、MCPは2つの他の主要なプリミティブをサポートしています：**リソース**（データ公開用）および**プロンプト**（再利用可能なテンプレートの定義用）。Gradioは、すべての3つの機能を持つMCPサーバーを簡単に作成するためのデコレータを提供します。

### MCPリソースの作成

任意の関数に`@gr.mcp.resource`デコレータを使用して、Gradioアプリを介してデータを公開します。リソースは、固定URIで常に利用可能な静的なものか、テンプレート付き（URI内のパラメータ）のいずれかです。

$code_mcp_resources_and_prompts

この例では：
- `get_greeting`関数は、URIテンプレート`greeting://{name}`を持つリソースとして公開されます
- MCPクライアントが`greeting://Alice`をリクエストすると、「こんにちは、Alice！」を受け取ります
- リソースは、画像やその他のタイプのファイルまたはバイナリデータも返すことができます。テキスト以外のデータを返すには、`@gr.mcp.resource()`で`mime_type`パラメータを指定し、関数からBase64文字列を返す必要があります。

### MCPプロンプトの作成

プロンプトは、ユーザーがツールと対話する方法を標準化するために役立ちます。特定のフォーマットまたは複数のステップを必要とする複雑なワークフローに特に有用です。

上記の例の`greet_user`関数は、`@gr.mcp.prompt()`でデコレートされており、以下を行います：
- MCPクライアントでプロンプトテンプレートとして利用可能にする
- 出力をカスタマイズするためのパラメータ（`name`および`style`）を受け入れる
- LLMの動作をガイドする構造化プロンプトを返す

## MCP专用関数の追加

これまでに、すべてのMCPツール、リソース、またはプロンプトは、UIのイベントリスナーに対応していました。これは、UIを直接更新する関数にはうまく機能しますが、「純粋なロジック」関数を公開したい場合は機能しない場合があります。これは、UI更新を直接引き起こすことなく、生データ（例：JSONオブジェクト）を返すことを意図した関数です。

そのようなMCPツールを公開するには、`gr.api`を使用して純粋なGradio APIエンドポイントを作成できます（[完全なドキュメントはこちら](https://www.gradio.app/main/docs/gradio/api)）。リストをスライスするMCPツールを作成する例：

$code_mcp_tool_only

このアプローチを使用する場合、関数シグネチャは完全に型付けられている必要があり、戻り値も含みます。これらは、MCPツールの型情報を決定するために使用されるためです。

## FastMCPとのGradio

いくつかの場合、Gradioのビルトイン統合を使用せず、代わりにGradioアプリを呼び出すFastMCPサーバーを手動で作成することを選択するかもしれません。このアプローチは、以下の場合に役立ちます：

- 呼び出しの間に状態を保存/ユーザーを識別する - 各ツール呼び出しを完全に独立して扱うのではなく
- ツールが呼び出されたときにGradioアプリMCPサーバーを開始する（複数のGradioアプリをローカルで実行していて、メモリ/GPUを節約したい場合）

これは、[Gradio Pythonクライアント](https://www.gradio.app/guides/getting-started-with-the-python-client)および[MCP Python SDK](https://github.com/modelcontextprotocol/python-sdk)の`FastMCP`クラスのおかげで非常に可能です。以下が、`stdio`プロトコルを使用して[HuggingFace Spaces](https://huggingface.co/spaces)にホストされているさまざまなGradioアプリに接続するカスタムMCPサーバーを作成する例です：

```python
from mcp.server.fastmcp import FastMCP
from gradio_client import Client
import sys
import io
import json 

mcp = FastMCP("gradio-spaces")

clients = {}

def get_client(space_id: str) -> Client:
    """指定されたスペースのGradioクライアントを取得または作成。"""
    if space_id not in clients:
        clients[space_id] = Client(space_id)
    return clients[space_id]


@mcp.tool()
async def generate_image(prompt: str, space_id: str = "ysharma/SanaSprint") -> str:
    """Fluxを使用して画像を生成。
    
    引数:
        prompt: 生成する画像を説明するテキストプロンプト
        space_id: 使用するHuggingFaceスペースID
    """
    client = get_client(space_id)
    result = client.predict(
            prompt=prompt,
            model_size="1.6B",
            seed=0,
            randomize_seed=True,
            width=1024,
            height=1024,
            guidance_scale=4.5,
            num_inference_steps=2,
            api_name="/infer"
    )
    return result


@mcp.tool()
async def run_dia_tts(prompt: str, space_id: str = "ysharma/Dia-1.6B") -> str:
    """音声合成。
    
    引数:
        prompt: スピーカーS1、S2間の会話を説明するテキストプロンプト
        space_id: 使用するHuggingFaceスペースID
    """
    client = get_client(space_id)
    result = client.predict(
            text_input=f"""{prompt}""",
            audio_prompt_input=None, 
            max_new_tokens=3072,
            cfg_scale=3,
            temperature=1.3,
            top_p=0.95,
            cfg_filter_top_k=30,
            speed_factor=0.94,
            api_name="/generate_audio"
    )
    return result


if __name__ == "__main__":
    import sys
    import io
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
    
    mcp.run(transport='stdio')
```

このサーバーは2つのツールを公開します：
1. `run_dia_tts` - 与えられた転写稿の会話を、`[S1]最初の文。[S2]2番目の文。[S1]...`の形式で生成
2. `generate_image` - 高速テキストから画像へのモデルを使用して画像を生成

Claude Desktop（MCPクライアントとして）でこのMCPサーバーを使用するには：

1. コードをファイルに保存（例：`gradio_mcp_server.py`）
2. 必要な依存関係をインストール：`pip install mcp gradio-client`
3. `~/Library/Application Support/Claude/claude_desktop_config.json`（macOS）または`%APPDATA%\Claude\claude_desktop_config.json`（Windows）の構成ファイルを編集して、サーバーを使用するようにClaude Desktopを構成します：

```json
{
    "mcpServers": {
        "gradio-spaces": {
            "command": "python",
            "args": [
                "/absolute/path/to/gradio_mcp_server.py"
            ]
        }
    }
}
```

4. Claude Desktopを再起動

これで、画像の生成やオーディオの文字起こしについてClaudeに質問すると、Gradio搭載のツールを使用してこれらのタスクを完了できます。

## MCPサーバーのトラブルシューティング

MCPプロトコルはまだ初期段階にあり、構築したMCPサーバーに接続する際に問題が発生する場合があります。一般的には、[MCPインスペクターツール](https://github.com/modelcontextprotocol/inspector)を使用して、MCPサーバーの接続とデバッグを試すことをお勧めします。

以下が役立つ可能性があります：

**1. 関数に型ヒントと有効なdocstringを提供していることを確認**

前述したように、Gradioは関数のdocstringと入力引数の型ヒントを読み取り、ツールの説明とパラメータを生成します。有効な関数とdocstringは以下のようになります（インデントされたパラメータ名の下の「Args:」ブロックに注意）：

```py
def image_orientation(image: Image.Image) -> str:
    """
    画像がポートレートかランドスケープかを返す。

    引数:
        image (Image.Image): チェックする画像。
    """
    return "Portrait" if image.height > image.width else "Landscape"
```

注：`http://your-server:port/gradio_api/mcp/schema`URLにアクセスして、MCPサーバーに対して作成されたスキーマをプレビューできます。

**2. 入力引数を`str`として受け入れることを試す**

一部のMCPクライアントは、数値またはその他の複合型のパラメータを認識しない場合がありますが、テストしたすべてのMCPクライアントは`str`入力パラメータを受け入れます。疑問がある場合は、入力パラメータを`str`に変更し、上記の例のように関数内で特定の型にキャストしてください：

```py
def prime_factors(n: str):
    """
    正の整数の素因数分解を計算。

    引数:
        n (str): 因数分解する整数。1より大きい必要があります。
    """
    n_int = int(n)
    if n_int <= 1:
        raise ValueError("入力は1より大きい整数である必要があります。")

    factors = []
    while n_int % 2 == 0:
        factors.append(2)
        n_int //= 2

    divisor = 3
    while divisor * divisor <= n_int:
        while n_int % divisor == 0:
            factors.append(divisor)
            n_int //= divisor
        divisor += 2

    if n_int > 1:
        factors.append(n_int)

    return factors
```

**3. MCPクライアントがStreamable HTTPをサポートしていることを確認**

一部のMCPクライアントは、まだstreamable HTTPベースのMCPサーバーをサポートしていません。そのような場合は、[mcp-remote](https://github.com/geelen/mcp-remote)などのツールを使用できます。まず、[Node.js](https://nodejs.org/en/download/)をインストールします。その後、自分のMCPクライアント構成に以下を追加します：

```
{
  "mcpServers": {
    "gradio": {
      "command": "npx",
      "args": [
        "mcp-remote",
        "http://your-server:port/gradio_api/mcp/"
      ]
    }
  }
}
```

**4. MCPクライアントとMCPサーバーを再起動**

一部のMCPクライアントは、MCP構成を更新するたびに再起動する必要があります。別の機会に、MCPクライアントとサーバー間の接続が切断された場合、MCPサーバーを再起動する必要があるかもしれません。その他の手段が失敗した場合は、MCPクライアントとMCPサーバーの両方を再起動してみてください！
