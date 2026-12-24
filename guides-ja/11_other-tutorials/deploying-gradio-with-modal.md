# ModalでGradioアプリをデプロイ

Tags: DEPLOYMENT, MODAL

### はじめに

Gradioは、シンプルで直感的なPython APIを使用して機械学習アプリをテストしてデモするのに最適です。Modalの開発者第一のクラウドインフラストラクチャと組み合わせることで、パワフルなGPUを活用してより大きなモデルをより高速に実行できます。クラウドプロバイダーのアカウントや設定ファイルは不要です。

このチュートリアルでは、Modalアカウントのセットアップ、Modal上にシンプルなGradioアプリをデプロイする方法、およびGradioアプリを自動的にスケールするために使用できるModalプリミティブについて説明します。

## ModalでシンプルなGradioアプリをデプロイ

ユーザーが名前を入力すると短い挨拶を返す、Gradioスタイルの「Hello, world」アプリをデプロイしましょう。このコードをそのままアプリで使用することはありませんが、初期のGradioバージョンがどのように見えるかを確認するのに役立ちます。

```python
import gradio as gr

# 挨拶関数のシンプルなGradioインターフェース
def greet(name):
    return f"Hello {name}!"

demo = gr.Interface(fn=greet, inputs="text", outputs="text")
demo.launch()
```

このアプリをModalでデプロイするには：
- コンテナイメージを定義し、
- GradioアプリをModal関数でラップし、
- ModalのCLIを使用してデプロイする必要があります！

### 前提条件: Modalのインストールとセットアップ

始める前に、すでに持っていない場合はModalアカウントを作成する必要があります。その後、そのアカウント資格情報で認証して環境をセットアップできます。

- [modal.com](https://www.modal.com?utm_source=partner&utm_medium=github&utm_campaign=livekit)でサインアップ。
- ローカル開発環境にModalクライアントをインストールします。
```bash
pip install modal
```
- アカウントを認証します。
```
modal setup
```

素晴らしい、これでアプリの構築を開始できます！

### ステップ1: `modal.Image`を定義する

まず、`gradio_app.py`という新しいファイルを作成し、`modal`をインポートして、イメージを定義しましょう。Modal `Image`は、`Image`インスタンスでメソッドを順に呼び出すことで定義されます。

このシンプルなアプリでは：
- `debian_slim`イメージから始め、
- Pythonバージョン（3.12）を選択し、
- 依存関係をインストールします -- `fastapi`と`gradio`のみ。

```python
import modal

app = modal.App("gradio-app")
web_image = modal.Image.debian_slim(python_version="3.12").uv_pip_install(
    "fastapi[standard]",
    "gradio",
)
```

注：ローカル環境に`gradio`または`fastapi`をインストールする必要はありません -- ローカルには`modal`のみが必要です。

### ステップ2: GradioアプリをModalデプロイされたFastAPIアプリでラップ

多くのGradioアプリと同様に、上記の例はスクリプトの最後にデモで`launch()`を呼び出すことで実行されます。しかし、Modalはスクリプトを実行せず、関数を実行します -- 正確にはサーバーレス関数です。

`demo`をサーブするためにModalを取得するには、GradioとModalの`fastapi`アプリのサポートを活用できます。`@modal.asgi_app()`関数デコレーターを使用して、関数が返すウェブアプリをデプロイします。そして`mount_gradio_app`関数を使用して、Gradio `demo`をウェブアプリのルートとして追加します。

```python
with web_image.imports():
    import gradio as gr
    from gradio.routes import mount_gradio_app
    from fastapi import FastAPI
     
@app.function(
    image=web_image,
    max_containers = 1, # これについては後で説明します
)
@modal.concurrent(max_inputs=100) # 同時に複数のユーザーを許可
@modal.asgi_app()
def ui():
    """挨拶関数のシンプルなGradioインターフェース。"""
    def greet(name):
        return f"Hello {name}!"

    demo = gr.Interface(fn=greet, inputs="text", outputs="text")

    return mount_gradio_app(app=FastAPI(), blocks=demo, path="/")
```

ここで何が起こっているのかを簡単にレビューしましょう：
- `Image.imports`コンテキストマネージャーを使用してインポートを定義します。これらはクラウドで関数が実行する際に利用可能になります。
- コードをPython関数`ui`内に移動し、`@app.function`デコレーターでラップしてModalサーバーレス関数として包みます。デコレーターにイメージや他のパラメータ（後で説明します）を入力として提供します。
- `@modal.concurrent`デコレーターを追加して、コンテナあたりの複数のリクエストを同時に処理できるようにします。
- `@modal.asgi_app`デコレーターを追加して、この特定関数がASGIアプリ（ここでは`fastapi`アプリ）をサーブすることをModalに伝えます。このデコレーターを使用するには、ASGIアプリは関数の戻り値である必要があります。

### ステップ3: Modalにデプロイ

アプリをデプロイするには、次のコマンドを実行するだけです：
```bash
modal deploy <パス-to-file>
```

初めてアプリを実行すると、Modalはイメージをビルドしてキャッシュします。これには約30秒かかります。イメージを変更しない限り、その後のデプロイメントは数秒しかかかりません。

イメージがビルドされた後、ModalはウェブアプリのURLとModalダッシュボードのURLをプリントします。ウェブアプリURLは以下のようなものになるはずです：`https://{workspace}-{environment}--gradio-app-ui.modal.run`。ウェブブラウザに貼り付けてアプリを試してみてください！

## 重要な考慮事項

### スティッキーセッション

Gradioはそれ自体がステートレスなREST APIに依存しています。ただし、スティッキーセッションが必要です。つまり、特定のクライアントからのすべてのリクエストは同じコンテナにルーティングされる必要があります。

この制約を満たすシンプルな方法は、`@app.function`デコレーターで`max_containers = 1`を設定し、`@modal.concurrent`の`max_inputs`引数をかなり大きな数に設定することです（上記のように）。これにより、Modalはアプリへのリクエストをサーブするために1つ以上のコンテナを起動せず、効果的にスティッキーセッションの要件を満たします。

1つのコンテナを超えてスケールする必要があるマルチコンテナデプロイメントの場合、Modalの[スティッキーセッション](https://modal.com/docs/guide/sticky-sessions)は[Modal Servers](https://modal.com/docs/guide/servers)上に強力なアフィニティを提供しつつ、サーバーレスオートスケーリングを保持します。

Modal Serverは`@modal.enter()`メソッド内で開始するHTTPサーバーを実行します。そのため、`demo.launch()`を直接呼び出すことができます。`@modal.sessioned()`デコレーターを追加することで、Modal Serverのスティッキーセッションを有効にできます。

```python
@app.server(
    image=web_image,
    port=8000,
    max_concurrency=1, # Modalがスケールアップする前のコンテナあたりのセッション数
    unauthenticated=true
)
@modal.sessioned()
class GradioServer:
    @modal.enter()
    def start(self):
        import gradio as gr

        """挨拶関数のシンプルなGradioインターフェース。"""
        def greet(name):
            return f"Hello {name}!"

        demo = gr.Interface(fn=greet, inputs="text", outputs="text")
        demo.launch(server_name="0.0.0.0", server_port=8000, prevent_thread_lock=True)
```

セッション化されたServerへのすべてのリクエストにはセッショントークンが必要なので、何かしらの手段で各新しい訪問者のためにセッションを開始する必要があります。セッションの開始はSDK経由（[sessions.start()](https://modal.com/docs/sdk/py/latest/Server#sessionsstart)）またはHTTPエンドポイント（`$SERVER_URL/_modal/sessions/start`）を呼び出すことで行われます。これにより、`modal_session_token`が返され、クエリパラメータ `$SERVER_URL/?modal_session_token=$SESSION_TOKEN` として追加して、認証し、リクエストを正しいコンテナにルーティングできます。

Modalはクエリパラメータをクッキーに置き換えるため、Gradioのその後のすべてのリクエストが同じコンテナに到達します。小さなModal関数は、セッションを開始し、訪問者をGradioアプリにリダイレクトするエントリポイントとして機能できます。

```python
@app.function(image=web_image)
@modal.fastapi_endpoint()
def ui():
    from fastapi.responses import RedirectResponse

    server = modal.Server.from_name("gradio-app", "GradioServer")
    session = server.sessions.start(idle_timeout=600)
    return RedirectResponse(f"{server.get_url()}/?modal_session_token={session.token}")
```

ServerをFastAPIデモに使用したのと同じコマンドでデプロイします。

```bash
modal deploy <パス-to-file>

✓ オブジェクトを作成しました。
├── ✓ <パス-to-file>をアップロードしました
├── ✓ Function uiを作成しました
│   └── https://modal-labs--gradio-app-ui.modal.run（未認証）
└── ✓ Server GradioServerを作成しました
    └── https://modal-labs--gradio-app-gradioserver.modal.direct（未認証）
```

訪問者は`ui`エンドポイントのURLを訪問し、独自スティッキーセッションでGradioアプリにリダイレクトされます。セッションは、アイドル状態のリクエストが`idle_timeout`秒間ない状態で終了します。

### 同時実行とキュー

GradioとModalの両方に同時実行とキューの概念があり、計算リソースを最大限に活用するには、これらがどのように相互作用するかを理解する必要があります。

Modalはクライアントリクエストを展開された各関数にキューに入れ、その関数の同時実行制限までリクエストを同時に実行します。リクエストが来て、同時実行制限がすでに満たされている場合、Modalは関数で設定された最大値まで新しいコンテナを起動します。私たちの場合、Gradioアプリは1つのModal関数で表されるので、すべてのリクエストが1つのキューと同時実行制限を共有します。したがって、Modalはそれらが何をしているかに関係なく、1つの時点で実行されるリクエストの_合計_数を制限します。

一方、Gradioは開発者がそれぞれが独自の同時実行制限を持つ複数のキューを利用できます。1つ以上のイベントリスナーをキューに割り当てることができ、計算リソースの重いリクエストのGPUリソースを管理するのに役立ちます。

これらのキューと制限がどのように相互作用するかを注意深く検討することで、共有または失われた状態のような望ましくない結果を避けながら、アプリのパフォーマンスとリソース最適化を最適化できます。

### GPU関数の作成

GPUリソースを管理する別のオプションは、GPU計算を独自のModal関数でデプロイし、Gradioアプリ内でこのリモート関数を呼び出すことです。これにより、Modalのサーバーレスオートスケーリングを最大限に活用しながら、すべてのクライアントHTTPリクエストを単一のGradio CPUコンテナにルーティングできます。
