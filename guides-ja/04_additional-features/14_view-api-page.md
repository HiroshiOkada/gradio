# APIページ

内蔵APIを介して、ほぼすべてのGradioアプリをプログラムで使用できます！任意のGradioアプリのフッターには、「Use via API」リンクが表示されます。リンクをクリックすると、Gradioアプリ内の関数シグネチャに基づいてGradioが生成するAPIの詳細なドキュメントページが開きます。

![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/gradio-guides/view-api-animated.gif)

## APIページの設定

**APIエンドポイント名**

Gradioアプリケーションを作成すると、APIエンドポイント名は関数名に基づいて自動的に生成されます。`gr.Interface`または`gr.ChatInterface`の`api_name`パラメータを使用して、これを変更できます。Gradio`Blocks`を使用している場合、以下のように各イベントリスナーに名前を付けられます：

```python
btn.click(add, [num1, num2], output, api_name="addition")
```

**APIエンドポイントの表示制御**

複雑なGradioアプリを構築する場合、APIエンドポイントがどのように表示され、動作するかを制御したい場合があります。すべての`Blocks`イベントリスナーの`api_visibility`パラメータを使用して、これを制御できます：

- `"public"`（デフォルト）: エンドポイントはAPIドキュメントに表示され、すべてがアクセス可能
- `"undocumented"`: エンドポイントはAPIドキュメントから非表示ですが、下流のアプリからstillアクセス可能
- `"private"`: エンドポイントはAPIドキュメントから非表示で、Gradioクライアントライブラリ（例えば、`gradio_client`や`@gradio/client`）からは呼び出せません。注: これはエンドポイントへの直接HTTPリクエストを**ブロックするものではありません** — セキュリティ対策として信頼すべきではありません。

APIエンドポイントをドキュメントから非表示にし、プログラムでのアクセスをstill許可するには：

```python
btn.click(add, [num1, num2], output, api_visibility="undocumented")
```

**クライアントライブラリからのエンドポイントの非表示**

APIドキュメントからAPIエンドポイントを非表示にし、Gradioクライアントライブラリによって呼び出されないようにするには、`api_visibility="private"`を設定します：

```python
btn.click(add, [num1, num2], output, api_visibility="private")
```

注: `api_visibility="private"`を設定すると、下流のアプリが`gr.load()`を使用してGradioアプリを読み込めなくなります。これは関数が内部でGradio APIを使用するためです。ただし、基盤となるHTTPエンドポイントにはstillアクセス可能です — この設定をセキュリティに依存すべきではありません。

**APIエンドポイントの追加**

UIのイベントに対応しない新しいAPIルートをGradioアプリケーションに追加することもできます。

例えば、このGradioアプリケーションでは、数を加算し、リストをスライスする新しいルートを追加しています：

```py
import gradio as gr
with gr.Blocks() as demo:
    with gr.Row():
        input = gr.Textbox()
        button = gr.Button("Submit")
    output = gr.Textbox()
    def fn(a: int, b: int, c: list[str]) -> tuple[int, str]:
        return a + b, c[a:b]
    gr.api(fn, api_name="add_and_slice")

_, url, _ = demo.launch()
```

これにより、"view API"ページに表示される新しいルート`/add_and_slice`が作成されます。以下のように、PythonまたはJSクライアント（以下で解説）からプログラムで呼び出すことができます：

```py
from gradio_client import Client

client = Client(url)
result = client.predict(
        a=3,
        b=5,
        c=[1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
        api_name="/add_and_slice"
)
print(result)
```

## クライアント

このAPIページは、Gradioアプリをクエリするために使用できるすべてのエンドポイントをリスト表示するだけでなく、[Gradio Pythonクライアント](https://gradio.app/guides/getting-started-with-the-python-client/)と[Gradio JavaScriptクライアント](https://gradio.app/guides/getting-started-with-the-js-client/)の両方の使用方法も示しています。

各エンドポイントについて、Gradioはパラメータとそのタイプ、および例の入力を含む完全なコードスニペットを自動的に生成し、エンドポイントをすぐにテストできるようにします。以下は、画像ファイル入力と`str`出力を示す例です：

![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/gradio-guides/view-api-snippet.png)

## APIレコーダー 🪄

APIページを読み通す代わりに、Gradioの内蔵APIレコーダーを使用して、関連するコードスニペットを生成することもできます。「API Recorder」ボタンをクリックし、通常通りUIを介してGradioアプリを使用すると、APIレコーダーがクライアントを使用して、すべての対話をプログラムで再現するコードを生成します。

![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/gradio-guides/api-recorder.gif)

## 実行履歴

「Use via API」リンクの隣に、フッターに**Runs**リンクがあります。これは、`<your-gradio-app-url>/gradio_api/runs`のページを開き、エンドポイント別にグループ化された、このブラウザから行われた実行を一覧表示します。各実行には、入力、出力、関数の所要時間、成功したかどうかが表示されます。**Load run**をクリックすると、保存された実行の値が関数を再度呼び出すことなくページに戻され、気に入った入力に戻ったり、2つの結果を並べて比較したりする quick な方法です。

実行履歴は、このAPIページと同じエンドポイントをカバーしています。`api_visibility="undocumented"`または`"private"`のイベントリスナーは記録されず、例の読み込みなど、Gradioが代わりに設定する anything も記録されません。

デフォルトでは、実行はブラウザのローカルストレージに保存され、サーバーに一切送信されないため、各訪問者は自分のもののみ表示します。アプリが`auth`を使用している場合、このブラウザ履歴はログインしているユーザーにもスコープされます。最新の100回のブラウザ実行は、実行中のアプリごとに保持されます。

このページの**History storage**コントロールは、代わりにプライベートなHugging Faceバケットに接続できます。接続後、将来の実行はそのバケットに保存され、それにアクセスできるあらゆるブラウザから開くことができます。既存のブラウザ実行は移行されず、**This browser**に切り替えると、それらが再度表示されます。Spacesでは、Hugging Face OAuthが必要です。localhostで直接実行している場合、Gradioは`hf auth login`からのトークンを使用します。バケットレコードも現在のアプリインスタンスにスコープされます。アプリを再起動すると、エンドポイントまたは入力・出力スキーマが変更される可能性があるためです。

`gr.State`に保持される値はサーバー上に存在するため、どちらの保存先からも表示されず、復元もされません。

リンクは、ブラウザが最初の実行を保存すると表示されます。リンクを非表示にして記録をkeepするには、表示したいフッターリンクをリストしてください：

```py
demo.launch(footer_links=["api", "gradio", "settings"])
```

機能全体を無効にするには、`run_history=False`を設定します。何も記録されず、実行履歴ページは404を返し、このアプリがすでに保存していた実行は、次に誰かが開いたときにブラウザからクリアされます：

```py
demo.launch(run_history=False)
```

これは、`GRADIO_RUN_HISTORY`環境変数で設定することもでき、コードを編集したくないSpaceには便利です。

### クライアントを介して行われた実行

JavaScriptクライアントを使用して行われた呼び出しは、クライアントがブラウザで実行される際にいつでも同じ方法で記録されます。これが、独自のUIを持たない`gr.Server`アプリが実行履歴を構築する方法です。単一のクライアントをオプトアウトするには、`record_history: false`を渡します：

```js
const app = await Client.connect("abidlabs/my-app", { record_history: false });
```

JavaScriptクライアントがNodeで実行されている場合、ブラウザの履歴先がないため、何も記録されません。Pythonクライアントは実行を一切記録しません。アプリの`run_history=False`が、いずれのクライアントよりも優先されます。

## MCPサーバー

APIページには、GradioアプリをModel Context Protocol（MCP）サーバーとして使用方法についても説明されており、これは関数をツールとして公開してLLMで使用するための標準化された方法です。

![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/gradio-guides/view-api-mcp.png)

MCPサーバーの場合、各ツール、その説明、およびそのパラメータが一覧表示され、人気のあるMCPクライアントとの統合方法についての説明も含まれています。Gradioの[MCP統合についてはこちら](https://www.gradio.app/guides/building-mcp-server-with-gradio)で詳しく読むことができます。

## OpenAPI仕様

GradioアプリのAPIの完全なOpenAPI（旧Swagger）仕様は、エンドポイント`<your-gradio-app-url>/gradio_api/openapi.json`でアクセスできます。OpenAPI仕様は、REST APIのための標準化された言語非依存のインターフェース記述で、人間とコンピュータの両方がサービスの機能を検出和理解できるようにします。
