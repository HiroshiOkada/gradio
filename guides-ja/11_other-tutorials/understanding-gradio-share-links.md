# ShareリンクとShareサーバーについて

すでにご存知かもしれませんが、`.launch()`メソッドで`share=True`を設定することで、構築したあらゆるGradioアプリを共有できます。つまり、以下の場合：

```py
import gradio as gr

with gr.Blocks() as demo:
    ...

demo.launch(share=True)
```

これは、あなたのGradioアプリケーションへの公開アクセス可能な**共有リンク**（以下のような外観：`https://xxxxx.gradio.live`）を即座に作成し、誰でもアプリを共有できるようにします（コードとモデルをローカル環境で実行し続けたまま）。リンクはGradioの**共有サーバー**上で作成されます。このサーバーはあなたのGradioアプリをホストするのではなく、代わりにローカルで実行中のGradioアプリへの_トンネル_を作成します。

これは特に、アプリケーションをホストまたはデプロイする面倒さ_without_機械学習アプリに対する即座のフィードバックを得たい場合にプロトタイピングしている場合に便利です。

<video controls>
  <source src="https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/gradio-guides/share-links.mov" type="video/mp4">
</video>

同時に、5,000以上のGradioアプリが共有リンクを通じて共有されています。しかし、このリンクはどのように作成され、どのように独自の共有サーバーを作成できるでしょうか？以下をお読みください！

### Fast Reverse Proxy（FRP）

![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/gradio-guides/frp-gradio-diagram.svg)

Gradio共有リンクは、[オープンソースのトンネリングソリューション](https://github.com/huggingface/frp)であるFast Reverse Proxy（FRP）によって駆動されています。以下のように動作します：

`share=True`でGradioアプリを作成すると、FRPクライアントが自動的にあなたのローカルマシンにダウンロードされます（すでにインストールされていない場合）。このクライアントは、Gradioの共有サーバーへの安全なTLSトンネルを確立します。このサーバーは、数千の同時接続を処理できるFRPサーバーコンポーネントをホストしています。

トンネルが確立されると、Gradioの共有サーバーは、`xxxxx.gradio.live`形式の一意のドメインの下で、ローカルで実行中のアプリケーションをインターネットに公開します。この entire プロセスは、`share=True`でGradioアプリを起動する際にバックグラウンドで発生します。

次に、Gradioで使われるFRPクライアントとFRPサーバーの両方に深く掘り下げます。

### FRPクライアント

私たちは[修正版のFRPクライアント](https://github.com/huggingface/frp/tree/tls/client)を使用しています。これはあなたのマシン上で実行されます。最も一般的なオペレーティングシステムのバイナリをパッケージ化し、あなたのマシンで共有リンクを初めて作成する際に、あなたのシステムのFRPクライアントがダウンロードされます。

**コード**：
* クライアントの完全なGoコードは[このディレクトリ](https://github.com/huggingface/frp/tree/tls/client)で見つかります。
* [このMakeスクリプト](https://github.com/huggingface/frp/blob/tls/Makefile)を使用して、Goコードを各オペレーティングシステムのバイナリにパッケージ化します。

**トラブルシューティング**：いくつかのアンチウイルスプログラム（特にWindows Defender）はFRPクライアントのダウンロードをブロックします。この場合、ファイルをマニュアルでインストールする方法の詳細を含むメッセージが表示されます。以下のようなものです：

```
共有リンクを作成できません。ファイルがありません：/Users/.../frpc_darwin_arm64_v0.3. 

インターネット接続を確認してください。これはアンチウイルスソフトウェアがファイルのダウンロードをブロックしている場合に発生する可能性があります。次の手順で手動でインストールできます： 

1. このファイルをダウンロード：https://cdn-media.huggingface.co/frpc-gradio-0.3/frpc_darwin_arm64
2. ダウンロードしたファイルの名前を変更：frpc_darwin_arm64_v0.3
3. この場所にファイルを移動：/Users/...
```

これが機能しない場合は、[アンチウイルスでこのファイルをホワイトリストに登録する](https://www.makeuseof.com/how-to-whitelist-files-windows-defender/)必要があるかもしれません。

### FRPサーバー

Gradioは共有サーバーを実行しており、これはFRPサーバーの修正版です。このサーバーはトンネルの公開側を処理し、インターネットからの着信受信を受信して、あなたのローカルマシン上で実行されている適切なFRPクライアントにルーティングします。

公式のGradio共有サーバーは`gradio.live`でホストされており、常に確実に実行されるよう最善を尽くしています。これが、Gradioアプリケーションで`share=True`を設定する際にデフォルトで使用されるサーバーです。公式のGradio共有サーバーの現在の運用ステータスは[https://status.gradio.app/](https://status.gradio.app/)で確認できます。

お好みに応じて、独自のFRPサーバーをホストすることもできます。これにより、トンネリングインフラストラクチャに完全な制御が得られ、カスタムドメインや追加のセキュリティ対策が必要な場合、またはGradioの公式共有サーバー経由で作成されたリンクに設定されている72時間のタイムアウトを回避したい場合などに有用です。[Gradio共有サーバー](https://github.com/huggingface/frp?tab=readme-ov-file#why-run-your-own-share-server)の実行手順はこちらです。

**コード**：
* クライアントの完全なGoコードは[このディレクトリ](https://github.com/huggingface/frp/tree/dev/server)で見つかります。
* [FRPサーバー](https://github.com/huggingface/frp/blob/dev/dockerfiles/Dockerfile-for-frps)を起動するためのDockerfileはこちらです。

**トラブルシューティング**：Gradioの共有サーバーは、最善を尽くしているにもかかわらず、稀にダウンすることがあります。[ステータスページ](https://status.gradio.app/)でGradioサーバーがダウンしていることが示されている場合、修正に取り組むので、イシューを作成する必要はありません！
