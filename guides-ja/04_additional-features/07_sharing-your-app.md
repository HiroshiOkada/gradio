# アプリの共有

このガイドでは、Gradioアプリを他人と共有するさまざまな側面について詳しく解説します。以下をカバーします：

1. [shareパラメータによるデモの共有](#sharing-demos)
2. [HF Spacesでのホスティング](#hosting-on-hf-spaces)
3. [ディープリンクの共有](#sharing-deep-links)
4. [ホストされたスペースの埋め込み](#embedding-hosted-spaces)
5. [APIページの使用](#api-page)
6. [ネットワークアクセスへの直接アクセス](#accessing-the-network-request-directly)
7. [FastAPI内へのマウント](#mounting-within-another-fast-api-app)
8. [認証](#authentication)
9. [MCPサーバー](#mcp-servers)
10. [レート制限](#rate-limits)
11. [分析](#analytics)
12. [プログレッシブWebアプリ（PWA）](#progressive-web-app-pwa)

## デモの共有

Gradioデモは、`launch()`メソッドで`share=True`を設定することで、簡単に公開共有できます。以下のようにします：

```python
import gradio as gr

def greet(name):
    return "Hello " + name + "!"

demo = gr.Interface(fn=greet, inputs="textbox", outputs="textbox")

demo.launch(share=True)  # 追加パラメータ1つでデモを共有 🚀
```

これは、誰でも送信できる公開の共有リンクを生成します！このリンクを送信すると、相手側のユーザーはブラウザでモデルを試すことができます。処理はあなたのデバイス上で行われるため（デバイスがオンである限り）、依存関係をパッケージ化することを心配する必要はありません。

![sharing](https://github.com/gradio-app/gradio/blob/main/guides/assets/sharing.svg?raw=true)

共有リンクは通常、以下のような形式になります：**https://07ff8706ab.gradio.live**。このリンクはGradio共有サーバーを介して提供されますが、これらのサーバーはローカルサーバーのプロキシとしてのみ機能し、アプリを介して送信されたデータを一切保存しません。共有リンクは1週間後に期限切れになります。（この制限を回避するために、[独自の共有サーバーを自分のクラウドサーバーに設定することも可能です](https://github.com/huggingface/frp/)）。

ヒント: 共有リンクは誰でもアクセス可能であることに注意してください。つまり、誰でもあなたのモデルを使用して予測を行うことができます！したがって、記述する関数を介して機密情報を一切公開しないようにするか、デバイス上で重要な変更が発生しないようにしてください。または、以下で議論されているように[Gradioアプリに認証を追加](#authentication)することもできます。

デフォルトでは、`share=False`であり、サーバーはローカルでのみ実行されていることを意味することに注意してください（Google Colabノートブックを除く。ここでは共有リンクが自動的に作成されます）。共有リンクを使用する代わりに、[SSHポートフォワーディング](https://www.ssh.com/ssh/tunneling/example)を使用して、特定のユーザーとローカルサーバーを共有できます。

## HF Spacesでのホスティング

Gradioデモへの恒久的なインターネットリンクを持ちたい場合は、Hugging Face Spacesを使用してください。[Hugging Face Spaces](http://huggingface.co/spaces/)は、機械学習モデルを無料で恒久的にホスティングするためのインフラストラクチャを提供します！

[無料のHugging Faceアカウントを作成](https://huggingface.co/join)した後、GradioアプリをHugging Face Spacesにデプロイするために2つの方法があります：

1. ターミナルから: アプリディレクトリで`gradio deploy`を実行します。CLIは基本的なメタデータを収集し、現在のディレクトリ内のすべてのファイル（ディレクトリのルートに`.gitignore`ファイルがある場合はそれを尊重）をアップロードし、その後Spacesでアプリを起動します。Spaceを更新するには、このコマンドを再実行するか、CLIでGithub Actionsオプションを有効にして、`git push`時にSpacesを自動的に更新できます。

2. ブラウザから: Gradioモデルと関連するすべてのファイルを含むフォルダを[こちら](https://huggingface.co/new-space)にドラッグアンドドロップします。詳しくは、[Hugging Face Spacesでのホスティングに関するガイド](https://huggingface.co/blog/gradio-spaces)をご覧ください。または、埋め込みビデオをご覧ください：

<video autoplay muted loop>
  <source src="https://github.com/gradio-app/gradio/blob/main/guides/assets/hf_demo.mp4?raw=true" type="video/mp4" />
</video>

## ディープリンクの共有

Gradioアプリに、アプリとすべてのコンポーネントを**現在の状態**で他人と共有するために使用できる一意のURLを作成するボタンを追加できます。これは、アプリからの一意で興味深い生成結果を共有する場合や、特定の時点でのアプリのスナップショットを保存する場合に役立ちます。

アプリにディープリンクボタンを追加するには、`gr.DeepLinkButton`コンポーネントをアプリ内の任意の場所に配置します。URLが他人からアクセス可能であるためには、アプリが公開URLで利用可能である必要があります。したがって、Hugging Face Spacesでアプリをホスティングするか、アプリを起動する際に`share=True`パラメータを使用してください。

これがどのように機能するか例を見てみましょう。以下は、`gr.DeepLinkButton`コンポーネントを使用するシンプルなGradioチャットアプリです。数通のメッセージの後、ディープリンクボタンをクリックし、新しいブラウザタブに貼り付けて、その時点でのアプリを確認してください。

$code_deep_link
$demo_deep_link

## ホストされたスペースの埋め込み

Hugging Face Spaces（または独自のサーバー）でアプリをホストした後、ブログやポートフォリオなど、別のWebサイトにデモを埋め込みたくなるかもしれません。インタラクティブなデモを埋め込むと、ユーザーはブラウザ内で何もダウンロードしたりインストールしたりせずに、構築した機械学習モデルを試すことができます！最も素晴らしい点は、GitHubページなどの静的Webサイトにインタラクティブなデモを埋め込めることです。

Gradioデモを埋め込む方法は2つあります。両方のオプションへのクイックリンクは、Hugging Face Spaceページ上の「Embed this Space」ドロップダウンオプションで直接確認できます：

![Embed this Space dropdown option](https://github.com/gradio-app/gradio/blob/main/guides/assets/embed_this_space.png?raw=true)

### Webコンポーネントによる埋め込み

Webコンポーネントは、Iframeよりもユーザーにより良い体験を提供します。Webコンポーネントは遅延読み込みされ、Webサイトの読み込み時間を遅くせず、Gradioアプリのサイズに基づいて自動的に高さを調整します。

Webコンポーネントで埋め込むには：

1. サイトに以下のスクリプトを追加して、gradio JSライブラリをサイトにインポートします（URLの{GRADIO_VERSION}を使用しているGradioのライブラリバージョンに置き換えてください）。

```html
<script
	type="module"
	src="https://gradio.s3-us-west-2.amazonaws.com/{GRADIO_VERSION}/gradio.js"
></script>
```

2. アプリを配置したい場所に以下の要素を追加します：

```html
<gradio-app src="https://$your_space_host.hf.space"></gradio-app>
```

`src=`属性をSpaceの埋め込みURLに設定します。これは「Embed this Space」ボタンで見つけることができます。例えば：

```html
<gradio-app
	src="https://abidlabs-pytorch-image-classifier.hf.space"
></gradio-app>
```

<script>
fetch("https://pypi.org/pypi/gradio/json"
).then(r => r.json()
).then(obj => {
    let v = obj.info.version;
    content = document.querySelector('.prose');
    content.innerHTML = content.innerHTML.replaceAll("{GRADIO_VERSION}", v);
});
</script>

Webコンポーネントがどのように見えるかの例は、[Gradioランディングページ](https://www.gradio.app)で確認できます。

`<gradio-app>`タグに渡す属性を使用して、Webコンポーネントの外観と動作をカスタマイズすることもできます：

- `src`: 前述したように、`src`属性は埋め込みたいホストされたGradioデモのURLにリンクします
- `space`: GradioデモがHugging Face Spaceでホスティングされている場合に使用するためのオプションのショートハンド。完全なURLの代わりに`username/space_name`を受け入れます。例：`gradio/Echocardiogram-Segmentation`。この属性が提供される場合、`src`を指定する必要はありません。
- `control_page_title`: ページのHTMLタイトルをGradioアプリのタイトルに設定するかどうかを指定するブール値（デフォルトは`"false"`）
- `initial_height`: WebコンポーネントがGradioアプリを読み込んでいる間の一時的な高さ（デフォルトは`"300px"`）。最終的な高さはGradioアプリのサイズに基づいて設定されることに注意してください。
- `container`: 境界線フレームとSpaceがホストされている場所に関する情報を表示するかどうか（デフォルトは`"true"`）
- `info`: 埋め込まれたアプリの下にSpaceがホストされている場所に関する情報のみを表示するかどうか（デフォルトは`"true"`）
- `autoscroll`: 予測が終了したときに出力に自動的にスクロールするかどうか（デフォルトは`"false"`）
- `eager`: ページが読み込まれた瞬間にGradioアプリを読み込むかどうか（デフォルトは`"false"`）
- `theme_mode`: `dark`、`light`、またはデフォルトの`system`テーマモードを使用するかどうか（デフォルトは`"system"`）
- `render`: 埋め込まれたスペースのレンダリングが完了した後にトリガーされるイベント

これらの属性を使用して、遅延読み込みされず、初期高さが0pxのGradioアプリを作成する方法の例を以下に示します。

```html
<gradio-app
	space="gradio/Echocardiogram-Segmentation"
	eager="true"
	initial_height="0px"
></gradio-app>
```

`render`イベントの使用例を以下に示します。イベントリスナーを使用して`render`イベントをキャプチャし、レンダリングが完了すると`handleLoadComplete()`関数を呼び出します。

```html
<script>
	function handleLoadComplete() {
		console.log("Embedded space has finished rendering");
	}

	const gradioApp = document.querySelector("gradio-app");
	gradioApp.addEventListener("render", handleLoadComplete);
</script>
```

_注: GradioのCSSが埋め込みページに影響を与えることはありませんが、埋め込みページは埋め込まれたGradioアプリのスタイルに影響を与える可能性があります。親ページ内のCSSが埋め込まれたGradioアプリにも適用される可能性があるほど一般的でないことを確認し、スタイリングが壊れないようにしてください。`header { ... }`や`footer { ... }`のような要素セレクタが問題を引き起こす可能性が最も高いです。_

### Iframeによる埋め込み

Iframeで埋め込む場合（例えば、WebサイトにJavaScriptを追加できない場合）、以下の要素を追加します：

```html
<iframe src="https://$your_space_host.hf.space"></iframe>
```

同様に、Spaceの埋め込みURLに対する`src=`属性は、「Embed this Space」ボタンで見つけることができます。

注: Iframeを使用する場合、固定の`height`属性を追加し、`style="border:0;"`を設定して境界線を削除したいでしょう。さらに、アプリにウェブカムまたはマイクへのアクセスなどの権限が必要な場合、`allow`属性を使用してそれらを提供する必要があります。

## APIページ

ほぼすべてのGradioアプリをAPIとして使用できます！以下の[このような](https://huggingface.co/spaces/gradio/hello_world)Gradioアプリのフッターには、「Use via API」リンクが表示されます。

![Use via API](https://github.com/gradio-app/gradio/blob/main/guides/assets/use_via_api.png?raw=true)

これは、サポートされているクライアント（[Pythonクライアント](https://gradio.app/guides/getting-started-with-the-python-client/)または[JavaScriptクライアント](https://gradio.app/guides/getting-started-with-the-js-client/)）を介してGradioアプリをクエリするために使用できるエンドポイントを一覧表示するページです。各エンドポイントについて、Gradioはパラメータとそのタイプ、および以下の例のような例の入力を自動的に生成します。

![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/gradio-guides/view-api.png)

エンドポイントは、Gradioアプリケーションを起動する際に自動的に作成されます。Gradio`Blocks`を使用している場合、各イベントリスナーに名前を付けることもできます。例えば：

```python
btn.click(add, [num1, num2], output, api_name="addition")
```

これにより、自動的に生成されたAPIページに`/addition/`エンドポイントが追加され、文書化されます。[APIページについてはこちら](./view-api-page)で詳しく読むことができます。

## ネットワークリクエストへの直接アクセス

ユーザーがアプリに予測を行う際、高度な認証のためにリクエストヘッダーを取得する、クライアントのIPアドレスをログに記録する、クエリパラメータを取得する、その他の理由など、基盤となるネットワークリクエストが必要になる場合があります。GradioはFastAPIと同様にこれをサポートしています。型ヒントが`gr.Request`である関数パラメータを追加するだけで、Gradioがネットワークリクエストをそのパラメータとして渡します。以下に例を示します：

```python
import gradio as gr

def echo(text, request: gr.Request):
    if request:
        print("Request headers dictionary:", request.headers)
        print("IP address:", request.client.host)
        print("Query parameters:", dict(request.query_params))
    return text

io = gr.Interface(echo, "textbox", "textbox").launch()
```

注: 関数がUIを介而不是直接呼び出された場合（例えば、例がキャッシュされている場合、またはGradioアプリがAPIを介して呼び出されている場合）、`request`は`None`になります。アプリがエラーを投げないことを確認するために、この場合を明示的に処理する必要があります。そのため、明示的なチェック`if request`があるのです。

## 別のFastAPIアプリ内へのマウント

場合によっては、既存のFastAPIアプリがあり、Gradioデモ用のパスを追加したい場合があります。`gradio.mount_gradio_app()`を使用して、これを簡単に行えます。

以下に完全な例を示します：

$code_custom_path

このアプローチにより、カスタムパスでGradioアプリを実行することもできることに注意してください（上記の例では`http://localhost:8000/gradio`）。

## 認証

### ログインとその他のWebサイト

訪問者のログインは、アプリ自体のページによって行われるリクエストにのみカウントされます。他のウェブサイトのページが訪問者のブラウザからアプリを呼び出す場合、Gradioは訪問者のcookieを無視し、ログアウトしているかのようにリクエストを処理します。これにより、他のウェブサイトが（`auth`、OAuth、または独自の`auth_dependency` cookieを介して）ログインしている人物としてアプリで行動することを防ぎます。アプリは、iframeで読み込まれたり、別のサイトのリンクから開かれた場合でも正常に機能し続けます。

別のオリジンの自分のサイトが、サインインした訪問者としてアプリを呼び出す必要がある場合（例えば、`@gradio/client`を`credentials: "include"`で使用する別のフロントエンドなど）、そのサイトを`trusted_origins`（またはカンマ区切りの`GRADIO_TRUSTED_ORIGINS`環境変数）にリストしてください。Own FastAPI `CORSMiddleware`ですでに資格情報に対して許可されているオリジンは、自動的に信頼されます。

```python
demo.launch(auth=("admin", "pass1234"), trusted_origins=["https://example.com", "https://*.example.org"])
```

### パスワード保護されたアプリ

アプリの前に認証ページを配置して、アプリを開ける人を制限したい場合があります。`launch()`メソッドの`auth=`キーワード引数を使用して、ユーザー名とパスワードのタプル、または許容されるユーザー名/パスワードのタプルのリストを提供できます。以下は、「admin」という単一ユーザーに対してパスワードベースの認証を提供する例です：

```python
demo.launch(auth=("admin", "pass1234"))
```

より複雑な認証処理の場合、ユーザー名とパスワードを引数として取り、アクセスを許可するために`True`、それ以外の場合は`False`を返す関数を渡すこともできます。

以下は、ユーザー名とパスワードが同じである場合のみ受け入れる関数の例です：

```python
def same_auth(username, password):
    return username == password
demo.launch(auth=same_auth)
```

複数のユーザーがいる場合、ログインしているユーザーに応じて表示される内容をカスタマイズしたいかもしれません。前述したように、[ネットワークリクエストに直接アクセス](#accessing-the-network-request-directly)することでログインしているユーザーを取得し、その後、リクエストの`.username`属性を読み取ることができます。以下に例を示します：

```python
import gradio as gr

def update_message(request: gr.Request):
    return f"Welcome, {request.username}"

with gr.Blocks() as demo:
    m = gr.Markdown()
    demo.load(update_message, None, m)

demo.launch(auth=[("Abubakar", "Abubakar"), ("Ali", "Ali")])
```

注: 認証が正常に機能するには、ブラウザでサードパーティのcookieを有効にする必要があります。これはSafariやChromeのシークレットモードではデフォルトではありません。

ユーザーがGradioアプリの`/logout`ページを訪問すると、自動的にログアウトし、セッションcookieが削除されます。これにより、Gradioアプリにログアウト機能も追加できます。前の例を更新して、ログアウトボタンを含めましょう：

```python
import gradio as gr

def update_message(request: gr.Request):
    return f"Welcome, {request.username}"

with gr.Blocks() as demo:
    m = gr.Markdown()
    logout_button = gr.Button("Logout", link="/logout")
    demo.load(update_message, None, m)

demo.launch(auth=[("Pete", "Pete"), ("Dawood", "Dawood")])
```

デフォルトでは、`/logout`を訪問すると、ユーザーが**すべてのセッション**からログアウトされます（複数のブラウザやデバイスからログインしている場合、すべてがサインアウトされます）。**現在のセッション**のみからログアウトしたい場合は、クエリパラメータ`all_session=false`を追加します（つまり、`/logout?all_session=false`）。

注: Gradioの内蔵認証は、シンプルな基本レベルのアクセス制御を提供しますが、厳格なアクセス制御が必要なアプリケーション（例えば、多要素認証、レート制限、または自動ロックアウトポリシーなど）のために堅牢なセキュリティ機能を提供するものではありません。

### OAuth（Hugging Face経由でログイン）

Gradioは、Hugging Faceを介したOAuthログインをネイティブにサポートしています。つまり、デモに「_Sign in with Hugging Face_」ボタンを簡単に追加でき、これにより、ユーザーのHFユーザー名やその他のHFプロフィール情報を取得できます。ライブデモについては、[このSpace](https://huggingface.co/spaces/Wauplin/gradio-oauth-demo)をご覧ください。

OAuthを有効にするには、README.mdファイルのSpaceメタデータとして`hf_oauth: true`を設定する必要があります。これにより、SpaceがHugging FaceでOAuthアプリケーションとして登録されます。次に、`gr.LoginButton`を使用して、Gradioアプリにログインボタンを追加できます。ユーザーがHFアカウントでログインすると、`gr.OAuthProfile`タイプのパラメータを任意のGradio関数に追加することで、プロフィールを取得できます。ユーザープロフィールは、パラメータ値として自動的に注入されます。ユーザーに代わってアクションを実行したい場合（例えば、ユーザーのプライベートリポジトリを一覧表示する、リポジトリを作成するなど）、`gr.OAuthToken`タイプのパラメータを追加することで、ユーザートークンを取得できます。Spaceメタデータで使用する方法を定義する必要があります（詳しくは[ドキュメント](https://huggingface.co/docs/hub/spaces-oauth#scopes)をご覧ください）。

以下に短い例を示します：

$code_login_with_huggingface

ユーザーがログインボタンをクリックすると、新しいページにリダイレクトされてSpaceを承認します。

<center>
<img src="https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/gradio-guides/oauth_sign_in.png" style="width:300px; max-width:80%">
</center>

ユーザーは、[設定](https://huggingface.co/settings/connected-applications)でいつでもプロフィールへのアクセスを取り消すことができます。

前述したように、OAuth機能は、アプリがSpaceで実行されている場合にのみ利用可能です。ただし、デプロイする前にローカルでアプリをテストしたいことがよくあります。ローカルでOAuth機能をテストするには、マシンでHugging Faceにログインしている必要があります。`huggingface-cli login`を実行するか、`HF_TOKEN`をアクセストokenのいずれかで環境変数として設定してください。新しいtokenは、設定ページ（https://huggingface.co/settings/tokens）で生成できます。その後、`gr.LoginButton`をクリックすると、ローカルのHugging Faceプロフィールにログインし、Spaceにデプロイする前にHugging Faceアカウントでアプリをデバッグできるようになります。

**セキュリティ注**: `gr.LoginButton`を追加しても、アプリの使用が制限されないことに注意してください。これは、[ユーザー名-パスワード認証](/guides/sharing-your-app#password-protected-app)を追加しても同様です。つまり、Hugging Faceでログインしていないアプリのユーザーは、Still Gradioアプリ内のイベントにアクセスして実行できます。違いは、対応する関数で`gr.OAuthProfile`または`gr.OAuthToken`が`None`になることです。

### OAuth（外部プロバイダー）

Gradioアプリで外部OAuthプロバイダー（例えば、Google OAuth）で認証することもできます。そのためには、まずGradioアプリをFastAPIアプリ内にマウントします（[前述した通り](#mounting-within-another-fast-api-app))。次に、*認証関数*を作成する必要があります。この関数は、OAuthプロバイダーからユーザーのユーザー名を取得し、それを返します。この関数は、`gr.mount_gradio_app`の`auth_dependency`パラメータに渡す必要があります。

[FastAPI依存関数](https://fastapi.tiangolo.com/tutorial/dependencies/)と同様に、`auth_dependency`で指定された関数は、FastAPIアプリ内のGradio関連ルートの前に実行されます。関数は1つのパラメータ（FastAPIの`Request`）を受け取り、文字列（ユーザーのユーザー名を表す）または`None`を返す必要があります。文字列が返された場合、ユーザーはFastAPIアプリ内のGradio関連ルートにアクセスできるようになります。

まず、`auth_dependency`パラメータを説明するために、簡単な例を示します：

```python
from fastapi import FastAPI, Request
import gradio as gr

app = FastAPI()

def get_user(request: Request):
    return request.headers.get("user")

demo = gr.Interface(lambda s: f"Hello {s}!", "textbox", "textbox")

app = gr.mount_gradio_app(app, demo, path="/demo", auth_dependency=get_user)

if __name__ == '__main__':
    uvicorn.run(app)
```

この例では、「user」ヘッダーを含むリクエストのみがGradioアプリにアクセスできるようになります。もちろん、これはあまりセキュリティを追加しません。なぜなら、あらゆるユーザーがリクエストでこのヘッダーを追加できるからです。

以下は、GradioアプリにGoogle OAuthを追加する方法を示す、より完全な例です（[Google Developer Console](https://console.cloud.google.com/project)でOAuth資格情報を既に作成していると仮定）：

```python
import os
from authlib.integrations.starlette_client import OAuth, OAuthError
from fastapi import FastAPI, Depends, Request
from starlette.config import Config
from starlette.responses import RedirectResponse
from starlette.middleware.sessions import SessionMiddleware
import uvicorn
import gradio as gr

app = FastAPI()

# これらを独自のOAuth設定に置き換えてください
GOOGLE_CLIENT_ID = "..."
GOOGLE_CLIENT_SECRET = "..."
SECRET_KEY = "..."

config_data = {'GOOGLE_CLIENT_ID': GOOGLE_CLIENT_ID, 'GOOGLE_CLIENT_SECRET': GOOGLE_CLIENT_SECRET}
starlette_config = Config(environ=config_data)
oauth = OAuth(starlette_config)
oauth.register(
    name='google',
    server_metadata_url='https://accounts.google.com/.well-known/openid-configuration',
    client_kwargs={'scope': 'openid email profile'},
)

SECRET_KEY = os.environ.get('SECRET_KEY') or "a_very_secret_key"
app.add_middleware(SessionMiddleware, secret_key=SECRET_KEY)

# 現在のユーザーを取得するための依存関係
def get_user(request: Request):
    user = request.session.get('user')
    if user:
        return user['name']
    return None

@app.get('/')
def public(user: dict = Depends(get_user)):
    if user:
        return RedirectResponse(url='/gradio')
    else:
        return RedirectResponse(url='/login-demo')

@app.route('/logout')
async def logout(request: Request):
    request.session.pop('user', None)
    return RedirectResponse(url='/')

@app.route('/login')
async def login(request: Request):
    redirect_uri = request.url_for('auth')
    # アプリがhttpsで実行されている場合、`redirect_uri`がhttpsであることを確認する必要があります
    # 例えば、以下の行のコメントを解除します：
    #
    # from urllib.parse import urlparse, urlunparse
    # redirect_uri = urlunparse(urlparse(str(redirect_uri))._replace(scheme='https'))
    return await oauth.google.authorize_redirect(request, redirect_uri)

@app.route('/auth')
async def auth(request: Request):
    try:
        access_token = await oauth.google.authorize_access_token(request)
    except OAuthError:
        return RedirectResponse(url='/')
    request.session['user'] = dict(access_token)["userinfo"]
    return RedirectResponse(url='/')

with gr.Blocks() as login_demo:
    gr.Button("Login", link="/login")

app = gr.mount_gradio_app(app, login_demo, path="/login-demo")

def greet(request: gr.Request):
    return f"Welcome to Gradio, {request.username}"

with gr.Blocks() as main_demo:
    m = gr.Markdown("Welcome to Gradio!")
    gr.Button("Logout", link="/logout")
    main_demo.load(greet, None, m)

app = gr.mount_gradio_app(app, main_demo, path="/gradio", auth_dependency=get_user)

if __name__ == '__main__':
    uvicorn.run(app)
```

この例には、実際には2つの別のGradioアプリがあります！ログインボタンのみを表示するデモ（このデモはあらゆるユーザーがアクセス可能）と、ログインしているユーザーのみがアクセスできるメインデモです。[このSpace](https://huggingface.co/spaces/gradio/oauth-example)でこの例を試すことができます。

## MCPサーバー

GradioアプリはMCP（Model Context Protocol）サーバーとして機能でき、LLMがアプリの関数をツールとして使用できるようにします。`.launch()`メソッドで`mcp_server=True`を設定するだけで、Gradioはアプリの関数をMCPツールとして自動的に変換し、Claude Desktop、Cursor、ClineなどのMCPクライアントから呼び出すことができます。サーバーは、関数名、docstrings、型ヒントに基づいてツールを公開し、ファイルアップロード、認証ヘッダー、進捗更新を処理できます。`gr.api`を使用してMCP専用関数を作成し、デコーレーターを使用してリソースとプロンプトを公開することもできます。Gradioを使用したMCPサーバーの構築に関する包括的なガイドについては、[GradioによるMCPサーバーの構築](https://www.gradio.app/guides/building-mcp-server-with-gradio)をご覧ください。

## レート制限

アプリを公開し、APIまたはMCPサーバーを介して利用可能にする場合、ユーザーがアプリを濫用しないようにレート制限を設定したいかもしれません。ユーザーは、IPアドレスを使用して（[前述した通り](#accessing-the-network-request-directly)`gr.Request`オブジェクトを使用）、またはHugging Face OAuth経由でログインしている場合は、ユーザー名を使用してユーザーを識別できます。レート制限の設定方法の完全な例については、[このGradioアプリ](https://github.com/gradio-app/gradio/blob/main/demo/rate_limit/run.py)をご覧ください。

## 分析

デフォルトでは、Gradioは`gradio`ライブラリの使用状況をより良く理解するために、特定の分析を収集します。これには以下の情報が含まれます：

* Gradioアプリが実行されている環境（例えば、Colabノートブック、Hugging Face Spaces）
* Gradioアプリで使用されている入力/出力コンポーネント
* Gradioアプリが`auth`や`show_error`などの特定の高度な機能を利用しているかどうか
* Gradioを使用しているユニークな開発者の数を測定するためにのみ使用されるIPアドレス
* 実行されているGradioのバージョン

Gradioアプリの_ユーザー_から情報は収集されません。分析を完全に無効にしたい場合は、`gr.Blocks`、`gr.Interface`、または`gr.ChatInterface`の`analytics_enabled`パラメータを`False`に設定することで、それを無効にできます。または、`GRADIO_ANALYTICS_ENABLED`環境変数を`"False"`に設定することで、システム全体で作成されるすべてのGradioアプリにこれを適用できます。

*注*: これは`gradio>=4.32.0`時点の分析ポリシーを反映しています。

## プログレッシブWebアプリ（PWA）

[プログレッシブWebアプリ（PWA）](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps)は、通常のWebページまたはウェブサイトですが、ユーザーにはインストール可能なプラットフォーム固有のアプリケーションのように見えるWebアプリケーションです。

Gradioアプリは、`launch()`メソッドで`pwa=True`パラメータを設定することで、簡単にPWAとして提供できます。以下に例を示します：

```python
import gradio as gr

def greet(name):
    return "Hello " + name + "!"

demo = gr.Interface(fn=greet, inputs="textbox", outputs="textbox")

demo.launch(pwa=True)  # PWAとしてアプリを起動
```

これにより、デバイスにインストールできるPWAが生成されます。以下のように表示されます：

![Installing PWA](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/gradio-guides/install-pwa.gif)

`launch()`メソッドで`favicon_path`を指定すると、そのアイコンがアプリのアイコンとして使用されます。以下に例を示します：

```python
demo.launch(pwa=True, favicon_path="./hf-logo.svg")  # PWAのカスタムアイコンを使用
```

![Custom PWA Icon](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/gradio-guides/pwa-favicon.png)
