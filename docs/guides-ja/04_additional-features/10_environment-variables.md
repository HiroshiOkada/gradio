# 環境変数

Gradioの環境変数は、コードベースを変更せずにアプリケーションと起動設定をカスタマイズする方法を提供します。このガイドでは、Gradioでサポートされている主要な環境変数と、それらの設定方法について解説します。

## 主要な環境変数

### 1. `GRADIO_SERVER_PORT`

- **説明**: Gradioアプリが実行されるポートを指定します。
- **デフォルト**: `7860`
- **例**:
  ```bash
  export GRADIO_SERVER_PORT=8000
  ```

### 2. `GRADIO_SERVER_NAME`

- **説明**: Gradioサーバーのホスト名を定義します。GradioをあらゆるIPアドレスからアクセス可能にするには、これを`"0.0.0.0"`に設定します。
- **デフォルト**: `"127.0.0.1"`
- **例**:
  ```bash
  export GRADIO_SERVER_NAME="0.0.0.0"
  ```

### 3. `GRADIO_NUM_PORTS`

- **説明**: Gradioサーバーを起動する際に試すポートの数を定義します。
- **デフォルト**: `100`
- **例**:
  ```bash
  export GRADIO_NUM_PORTS=200
  ```

### 4. `GRADIO_ANALYTICS_ENABLED`

- **説明**: Gradioが分析情報を提供するかどうか。
- **デフォルト**: `"True"`
- **オプション**: `"True"`, `"False"`
- **例**:
  ```sh
  export GRADIO_ANALYTICS_ENABLED="True"
  ```

### 5. `GRADIO_DEBUG`

- **説明**: Gradioのデバッグモードを有効または無効にします。デバッグモードが有効な場合、メインスレッドは終了せず、Google Colabなどの環境でエラーメッセージを印刷できるようにします。
- **デフォルト**: `0`
- **例**:
  ```sh
  export GRADIO_DEBUG=1
  ```

### 6. `GRADIO_FLAGGING_MODE`

- **説明**: ユーザーがGradioインターフェースで入出力をフラグ付けできるかどうかを制御します。詳しくは、[フラギングに関するガイド](/guides/using-flagging)をご覧ください。
- **デフォルト**: `"manual"`
- **オプション**: `"never"`, `"manual"`, `"auto"`
- **例**:
  ```sh
  export GRADIO_FLAGGING_MODE="never"
  ```

### 7. `GRADIO_TEMP_DIR`

- **説明**: Gradioによって作成された一時ファイルが保存されるディレクトリを指定します。
- **デフォルト**: システムのデフォルトの一時ディレクトリ
- **例**:
  ```sh
  export GRADIO_TEMP_DIR="/path/to/temp"
  ```

### 8. `GRADIO_ROOT_PATH`

- **説明**: Gradioアプリケーションのルートパスを設定します。[リバースプロキシの背後でGradioを実行する場合](/guides/running-gradio-on-your-web-server-with-nginx)に役立ちます。
- **デフォルト**: `""`
- **例**:
  ```sh
  export GRADIO_ROOT_PATH="/myapp"
  ```

### 9. `GRADIO_SHARE`

- **説明**: Gradioアプリの共有を有効または無効にします。
- **デフォルト**: `"False"`
- **オプション**: `"True"`, `"False"`
- **例**:
  ```sh
  export GRADIO_SHARE="True"
  ```

### 10. `GRADIO_ALLOWED_PATHS`

- **説明**: gradioが提供することを許可される完全なファイルパスまたは親ディレクトリのリストを設定します。絶対パスである必要があります。警告: ディレクトリを提供した場合、これらのディレクトリまたはそのサブディレクトリ内のファイルは、アプリのすべてのユーザーにアクセス可能です。複数の項目はカンマで区切って指定できます。
- **デフォルト**: `""`
- **例**:
  ```sh
  export GRADIO_ALLOWED_PATHS="/mnt/sda1,/mnt/sda2"
  ```

### 11. `GRADIO_BLOCKED_PATHS`

- **説明**: gradioが提供することを許可されない完全なファイルパスまたは親ディレクトリのリストを設定します（つまり、アプリのユーザーはアクセスできません）。絶対パスである必要があります。警告: `allowed_paths`とGradioがデフォルトで公開するすべてのディレクトリよりも優先されます。複数の項目はカンマで区切って指定できます。
- **デフォルト**: `""`
- **例**:
  ```sh
  export GRADIO_BLOCKED_PATHS="/users/x/gradio_app/admin,/users/x/gradio_app/keys"
  ```

### 12. `FORWARDED_ALLOW_IPS`

- **説明**: これはGradio固有の環境変数ではなく、Gradio internalsで使用されるサーバー設定（特に`uvicorn`）で使用される変数です。この環境変数は、リバースプロキシの背後でアプリケーションをデプロイする場合に役立ちます。この変数は、トラフィックをアプリケーションに転送することが信頼されるIPアドレスのリストを定義します。設定されると、アプリケーションは、リクエスト元のユーザーの元のIPアドレスを決定するために、これらのIPアドレスからの`X-Forwarded-For`ヘッダーを信頼します。つまり、`gr.Request`[オブジェクト](https://www.gradio.app/docs/gradio/request)の`client.host`プロパティを使用する場合、リバースプロキシサーバーのIPアドレスではなく、ユーザーのIPアドレスが正しく取得されます。注意: 信頼できるIPアドレス（つまり、リバースプロキシサーバーのIPアドレス）のみを追加する必要があります。これらのIPアドレスを持つあらゆるサーバーが`X-Forwarded-For`ヘッダーを変更し、クライアントのIPアドレスを偽装できるためです。
- **デフォルト**: `"127.0.0.1"`
- **例**:
  ```sh
  export FORWARDED_ALLOW_IPS="127.0.0.1,192.168.1.100"
  ```

### 13. `GRADIO_CACHE_EXAMPLES`

- **説明**: `cache_examples`パラメータに明示的な引数が渡されない場合、`gr.Interface()`、`gr.ChatInterface()`、または`gr.Examples()`で例をデフォルトでキャッシュするかどうか。この環境変数を文字列"true"または"false"のいずれかに設定できます。
- **デフォルト**: `"false"`
- **例**:
  ```sh
  export GRADIO_CACHE_EXAMPLES="true"
  ```

### 14. `GRADIO_CACHE_MODE`

- **説明**: 例をキャッシュする方法。環境変数経由で`cache_examples`が`True`に設定され、**かつ**、`gr.Interface()`、`gr.ChatInterface()`、または`gr.Examples()`で`cache_mode`パラメータに明示的な引数が渡されない場合にのみ適用されます。文字列"lazy"または"eager"のいずれかに設定できます。"lazy"の場合、例はアプリのすべてのユーザーによって最初に使用された後にキャッシュされます。"eager"の場合、すべての例はアプリ起動時にキャッシュされます。
- **デフォルト**: `"eager"`
- **例**:
  ```sh
  export GRADIO_CACHE_MODE="lazy"
  ```

### 15. `GRADIO_EXAMPLES_CACHE`

- **説明**: `gr.Interface()`、`gr.ChatInterface()`、または`gr.Examples()`で`cache_examples=True`を設定した場合、Gradioは予測関数を実行し、結果をディスクに保存します。デフォルトでは、これはアプリの作業ディレクトリ内の`.gradio/cached_examples/`サブディレクトリにあります。環境変数`GRADIO_EXAMPLES_CACHE`を絶対パスまたは作業ディレクトリへの相対パスに設定することで、Gradioによって作成されたキャッシュされた例ファイルの場所をカスタマイズできます。
- **デフォルト**: `".gradio/cached_examples/"`
- **例**:
  ```sh
  export GRADIO_EXAMPLES_CACHE="custom_cached_examples/"
  ```

### 16. `GRADIO_SSR_MODE`

- **説明**: サーバーサイドレンダリング（SSR）が有効かどうかを制御します。有効な場合、初期HTMLはクライアントではなくサーバー上でレンダリングされ、初期ページロードパフォーマンスとSEOが改善されます。
- **デフォルト**: `"False"`（Hugging Face Spacesでは、この環境変数が`True`に設定されます）
- **オプション**: `"True"`, `"False"`
- **例**:
  ```sh
  export GRADIO_SSR_MODE="True"
  ```

### 17. `GRADIO_NODE_SERVER_NAME`

- **説明**: Gradioノードサーバーのホスト名を定義します。（`ssr_mode`が`True`に設定されている場合にのみ適用されます。）
- **デフォルト**: 設定されている場合は`GRADIO_SERVER_NAME`、 otherwise `"127.0.0.1"`
- **例**:
  ```sh
  export GRADIO_NODE_SERVER_NAME="0.0.0.0"
  ```

### 18. `GRADIO_NODE_NUM_PORTS`

- **説明**: Gradioノードサーバーを起動する際に試すポートの数を定義します。（`ssr_mode`が`True`に設定されている場合にのみ適用されます。）
- **デフォルト**: `100`
- **例**:
  ```sh
  export GRADIO_NODE_NUM_PORTS=200
  ```

### 19. `GRADIO_RESET_EXAMPLES_CACHE`

- **Description**: "True"に設定されている場合、Gradioはアプリ起動時に例キャッシュディレクトリを削除して再作成します。既存のキャッシュされた例を再利用しません。
- **デフォルト**: `"False"`
- **オプション**: `"True"`, `"False"`
- **例**:
  ```sh
  export GRADIO_RESET_EXAMPLES_CACHE="True"
  ```

### 20. `GRADIO_CHAT_FLAGGING_MODE`

- **説明**: ユーザーが`gr.ChatInterface`アプリケーションでメッセージをフラグ付けできるかどうかを制御します。`GRADIO_FLAGGING_MODE`に似ていますが、チャットインターフェースに特に適しています。
- **デフォルト**: `"never"`
- **オプション**: `"never"`, `"manual"`
- **例**:
  ```sh
  export GRADIO_CHAT_FLAGGING_MODE="manual"
  ```

### 21. `GRADIO_WATCH_DIRS`

- **説明**: Gradioを開発モードで実行している際に、ファイル変更を監視するディレクトリを指定します。これらのディレクトリ内のファイルが変更されると、Gradioアプリが自動的にリロードされます。複数のディレクトリはカンマで区切って指定できます。これは主に`gradio` CLIコマンドが開発ワークフローで使用するために使用されます。
- **デフォルト**: `""`
- **例**:
  ```sh
  export GRADIO_WATCH_DIRS="/path/to/src,/path/to/templates"
  ```

### 22. `GRADIO_VIBE_MODE`

- **説明**: Vibeエディターモードを有効にし、自然言語を使用してGradioアプリの作成や編集を行うことができるブラウザ内のチャットを提供します。有効な場合、Gradioエンドポイントにアクセスできる誰でもファイルを変更し、ホストマシンで任意のコードを実行できます。本番環境では非常に注意して使用してください。
- **デフォルト**: `""`
- **オプション**: 非空の文字列のすべてがモードを有効にします
- **例**:
  ```sh
  export GRADIO_VIBE_MODE="1"
  ```

### 23. `GRADIO_MCP_SERVER`

- **説明**: GradioでMCP（Model Context Protocol）サーバー機能を有効にします。有効な場合、GradioアプリはMCPサーバーとして設定され、文書化された関数はLLMで使用できるMCPツールとして追加されます。これにより、LLMがMCPプロトコルを介してGradioアプリの機能と対話できるようになります。
- **デフォルト**: `"False"`
- **オプション**: `"True"`, `"False"`
- **例**:
  ```sh
  export GRADIO_MCP_SERVER="True"
  ```

### 24. `GRADIO_NUM_WORKERS`

- **説明**: ファイルI/Oと静的アセットのトラフィックをメインのGradioサーバーからオフロードするために、バックグラウンドで起動する複数のワーカーの数。SSRモードが設定されている場合にのみ機能します。
- **デフォルト**: 未設定。
- **オプション**: いかなる正の整数も。
- **例**:
  ```sh
  export GRADIO_NUM_WORKERS=4
  ```

### 25. `GRADIO_HEARTBEAT_INTERVAL`

- **説明**: クライアントセッションを生存させるハートビート間のインターバル（秒単位）を設定します。クライアントが切断すると、このハートビートは`unload`イベントをトリガーし、セッション状態をクリーンアップします。この値を下げると、Kubernetesなどの環境で切断をより早く検出するのに役立ちます。デフォルトのインターバルはセッションクリーンアップを遅延させる可能性があります。
- **デフォルト**: `15`
- **例**:
  ```sh
  export GRADIO_HEARTBEAT_INTERVAL=5
  ```

## 環境変数の設定方法

ターミナルで環境変数を設定するには、`export`コマンドを使用して変数名と値を指定します。例えば：

```sh
export GRADIO_SERVER_PORT=8000
```

`.env`ファイルを使用して環境変数を管理している場合は、以下のように追加できます：

```sh
GRADIO_SERVER_PORT=8000
GRADIO_SERVER_NAME="localhost"
```

その後、`dotenv`などのツールを使用して、アプリケーション実行時にこれらの変数を読み込みます。
