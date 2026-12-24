# DockerでGradioアプリをデプロイ

Tags: DEPLOYMENT, DOCKER

### はじめに

Gradioは、機械学習モデルを紹介するウェブアプリを作成するために設計されたパワフルで直感的なPythonライブラリです。これらのウェブアプリはローカルで実行できる、または[Hugging Faceスペース](https://huggingface.co/spaces)で無料でデプロイできます。または、Dockerコンテナで自分のサーバーにデプロイすることもできます。GradioアプリをDockerizeすることにはいくつかの利点があります：

- **一貫性**: Dockerは、アプリケーションとその環境をパッケージ化することで、どこでデプロイしてもGradioアプリが同じように動作することを保証します。
- **移植性**: コンテナは異なるシステムやクラウド環境間で簡単に移動できます。
- **スケーラビリティ**: DockerはKubernetesなどのオーケストレーションシステムとよく連携し、需要に応じてアプリをスケールアップまたはスケールダウンできます。

## GradioアプリのDockerize方法

Dockerを使用してGradioアプリをコンテナ化する方法を理解するために、シンプルな例を見ていきましょう。

#### ステップ1: Gradioアプリの作成

まず、シンプルなGradioアプリが必要です。以下の内容を含む`app.py`というPythonファイルを作成しましょう：

```python
import gradio as gr

def greet(name):
    return f"Hello {name}!"

iface = gr.Interface(fn=greet, inputs="text", outputs="text").launch()
```

このアプリは、ユーザーの名前で挨拶するシンプルなインターフェースを作成します。

#### ステップ2: Dockerfileの作成

次に、アプリがDockerコンテナ内でどのようにビルドされ実行されるかを指定するDockerfileを作成します。アプリと同じディレクトリに`Dockerfile`というファイルを作成し、以下の内容を書きます：

```dockerfile
FROM python:3.10-slim

WORKDIR /usr/src/app
COPY . .
RUN pip install --no-cache-dir gradio
EXPOSE 7860
ENV GRADIO_SERVER_NAME="0.0.0.0"

CMD ["python", "app.py"]
```

このDockerfileは以下のステップを実行します：
- Python 3.10スリムイメージから開始します。
- 作業ディレクトリを設定し、アプリをコンテナにコピーします。
- Gradioをインストールします（他の要件もすべてインストールする必要があります）。
- 7860ポートを公開します（Gradioのデフォルトポート）。
- `GRADIO_SERVER_NAME`環境変数を設定して、Gradioがすべてのネットワークインターフェースでリッスンするようにします。
- アプリを実行するコマンドを指定します。

#### ステップ3: Dockerコンテナのビルドと実行

Dockerfileが準備できたら、コンテナをビルドして実行できます：

```bash
docker build -t gradio-app .
docker run -p 7860:7860 gradio-app
```

これでGradioアプリは`http://localhost:7860`でアクセス可能になります。

## 重要な考慮事項

DockerでGradioアプリケーションを実行する際に、いくつか重要なことを覚えておく必要があります：

#### Gradioアプリを`"0.0.0.0"`で実行し、7860ポートを公開する

Docker環境では、環境変数（またはGradioアプリの`launch()`関数内で直接）として`GRADIO_SERVER_NAME="0.0.0.0"`を設定することは、コンテナ外からの接続を許可するために不可欠です。また、Dockerfileの`EXPOSE 7860`ディレクティブは、コンテナのGradioのデフォルトポートを公開して、Gradioアプリへの外部アクセスを有効にします。

#### 複数のレプリカでのスティッキーセッションの有効化

AWS ECSなどで複数のレプリカでGradioアプリをデプロイする際は、`sessionAffinity: ClientIP`でスティッキーセッションを有効にすることが重要です。これにより、同じユーザーからのすべてのリクエストが同じインスタンスにルーティングされることを保証します。これは、Gradioの通信プロトコルがイベントを正しく処理するためにフロントエンドからバックエンドへの複数の別々の接続を必要とするためです。（Terraformを使用する場合は、[スティックネスブロック](https://registry.terraform.io/providers/hashicorp/aws/3.14.1/docs/resources/lb_target_group#stickiness)をターゲットグループ定義に追加する必要があります。）

#### プロキシの背後でデプロイする

Nginxなどのプロキシの背後でGradioアプリをデプロイする場合、プロキシを正しく設定することが不可欠です。Gradioは[必要なステップを説明するガイド](https://www.gradio.app/guides/running-gradio-on-your-web-server-with-nginx)を提供しています。このセットアップにより、アプリは本番環境でアクセス可能でパフォーマンスが発揮されます。
