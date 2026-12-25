# Nginxでウェブサーバー上でGradioアプリを実行

Tags: DEPLOYMENT, WEB SERVER, NGINX

## はじめに

Gradioは、機械学習モデルやデータ処理パイプラインのカスタマイズ可能なウェブアプリを迅速に作成できるPythonライブラリです。Gradioアプリは[Hugging Faceスペース](https://hf.space)で無料でデプロイできます。

しかし、時には自分のウェブサーバー上でGradioアプリをデプロイしたい場合もあるでしょう。すでに[高パフォーマンスのウェブサーバー](https://www.nginx.com/)である[Nginx](https://www.nginx.com/)を使用してウェブサイト（例：`https://www.example.com`）をサーブしていて、Gradioをウェブサイトの特定サブパスに接続したい場合があります（例：`https://www.example.com/gradio-demo`）。

このガイドでは、自分のウェブサーバー上でNginxの背後でGradioアプリを実行してこれを実現する方法を説明します。

**前提条件**

1. [Nginxがインストールされた](https://www.nginx.com/blog/setting-up-nginx/)Linuxウェブサーバーと[Gradioがインストールされた](/quickstart)
2. ワーキング中のGradioアプリがウェブサーバー上のPythonファイルとして保存されている

## Nginx設定ファイルを編集する

1. ウェブサーバー上のNginx設定ファイルを編集することから始めます。デフォルトでは、`/etc/nginx/nginx.conf`に位置します。

`http`ブロックに、別ファイルからサーバーブロック設定を読み込むための次の行を追加します：

```bash
include /etc/nginx/sites-enabled/*;
```

2. `/etc/nginx/sites-available`ディレクトリに新しいファイルを作成します（存在しない場合はディレクトリも作成）。ファイル名はアプリを表すものを使用します。例：`sudo nano /etc/nginx/sites-available/my_gradio_app`

3. ファイルエディタに以下を貼り付けます：

```bash
server {
    listen 80;
    server_name example.com www.example.com;  # あなたのドメイン名に変更してください

    location /gradio-demo/ {  # Gradioアプリを異なるパスでサーブしたい場合は変更してください
        proxy_pass http://127.0.0.1:7860/; # Gradioアプリが異なるポートで実行される場合は変更してください
        proxy_buffering off;
        proxy_redirect off;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

ヒント：`X-Forwarded-Host`と`X-Forwarded-Proto`ヘッダーを設定することは重要です。Gradioはこれらを使用し、以下で説明する`root_path`パラメータと組み合わせて、アプリがサーブされている公開URLを構築します。Gradioは公開URLを使用してさまざまな静的アセットを取得します。これらのヘッダーが設定されていない場合、Gradioアプリが壊れた状態で読み込まれる可能性があります。

*注*：`$host`変数にはホストポートは含まれません。生のIPアドレスとポートでGradioアプリケーションをサーブしている場合は、これらの行で`$http_host`変数を使用してください：

```bash
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Host $host;
```

## ウェブサーバー上でGradioアプリを実行

1. Gradioアプリを起動する前に、`root_path`をNginx設定で指定したのと同じサブパスに設定する必要があります。これにより、Gradioがドメインのルート以外の任意のサブパスで実行できるようになります。

    *注*：サブパスの代わりに、`root_path`に完全なURL（`http`または`https`で始まる）を提供することもできます。この場合、`root_path`はURL接尾辞ではなく絶対URLとして扱われます（ただし、この場合、ドメインが変更されると`root_path`を更新する必要があります）。

以下は、上記のNginx設定に対応するカスタム`root_path`を持つGradioアプリのシンプルな例です。

```python
import gradio as gr
import time

def test(x):
    time.sleep(4)
    return x

gr.Interface(test, "textbox", "textbox").queue().launch(root_path="/gradio-demo")
```

2. `tmux`とタイプしてEnterキーを押すことで`tmux`セッションを開始します（オプション）

Gradioアプリを`tmux`セッションで実行することを推奨します。これにより、バックグラウンドで簡単に実行し続けられます。

3. 次に、Gradioアプリを開始します。単に`python`に続けてGradio Pythonファイルの名前を入力します。デフォルトでは、アプリは`localhost:7860`で実行されますが、異なるポートで開始する場合は、上記のnginx設定ファイルを更新する必要があります。

## Nginxを再起動

1. tmuxセッションにいる場合は、CTRL+B（またはCMD+B）に続いて「D」キーを押して終了します。

2. 最後に、`sudo systemctl restart nginx`を実行してnginxを再起動します。

これで完了です！ブラウザで`https://example.com/gradio-demo`にアクセスすると、Gradioアプリがそこで実行されているのが見えるはずです。
