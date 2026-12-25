# cURLによるGradioアプリへのクエリ

Tags: CURL, API, SPACES

多くのOSにプリインストールされているコマンドラインツールであるcURLを使用して、あらゆるGradioアプリをAPIとして使用することができます。これは、[Python](/guides/getting-started-with-the-python-client)と[JavaScript](/guides/getting-started-with-the-js-client)の両方に専用のGradioクライアントが存在するため、PythonまたはJavaScript以外の環境からGradioアプリにクエリを実行しようとする場合に特に有用です。

例として、英語からフランス語にテキストを翻訳するこのGradioデモを考えてみましょう：https://abidlabs-en2fr.hf.space/。

`curl`を使用して、テキストをプログラムで翻訳できます。

以下がそれを行うコードです：

```bash
$ curl -X POST https://abidlabs-en2fr.hf.space/call/predict -H "Content-Type: application/json" -d '{
  "data": ["こんにちは、友達よ。"] 
}'

>> {"event_id": $EVENT_ID}   
```

```bash
$ curl -N https://abidlabs-en2fr.hf.space/call/predict/$EVENT_ID

>> event: complete
>> data: ["こんにちは、友達よ。"]
```

注：予測を行い、結果を取得するには、2つの`curl`リクエスト（`POST`と`GET`）が必要です。`POST`リクエストは`EVENT_ID`を返し、コンソールに印刷します。これは2番目の`GET`リクエストで結果を取得するために使用されます。`awk`と`read`を使用して最初のプログラムの結果を解析し、2番目にパイプして、1つのコマンドに組み合わせることができます。以下のようにします：

```bash
$ curl -X POST https://abidlabs-en2fr.hf.space/call/predict -H "Content-Type: application/json" -d '{
  "data": ["こんにちは、友達よ。"] 
}' \
  | awk -F'"' '{ print $4}'  \
  | read EVENT_ID; curl -N https://abidlabs-en2fr.hf.space/call/predict/$EVENT_ID

>> event: complete
>> data: ["こんにちは、友達よ。"]
```

このガイドの残りの部分では、これらの2つのステップをより詳しく説明し、`curl`によるGradioアプリへのクエリの追加例を提供します。

**前提条件**: このガイドでは、Gradioアプリの構築方法を詳細に知る必要はありません。ただし、Gradioの入力と出力コンポーネントの概念に一般的な親しみがあることが役立ちます。

## インストール

多くのOSにプリインストールされているため、cURLをインストールする必要は通常ありません。以下を実行します：

```bash
curl --version
```

`curl`がインストールされていることを確認します。インストールされていない場合は、https://curl.se/download.htmlを訪問してインストールできます。

## ステップ0：GradioアプリのURLを取得する

Gradioアプリにクエリを実行するには、完全なURLが必要です。これは通常、GradioアプリがホストされているURLで、例えば：https://bec81a83-5b5c-471e.gradio.live

**Hugging Face Spaces**

ただし、Hugging Face SpacesのGradioにクエリを実行する場合は、SpaceウェブページのURLではなく、埋め込みGradioアプリのURLを使用する必要があります。例えば：

```bash
❌ Space URL: https://huggingface.co/spaces/abidlabs/en2fr
✅ Gradio app URL: https://abidlabs-en2fr.hf.space/
```

ページ下部の「view API」リンクをクリックして、GradioアプリのURLを取得できます。または、ページを右クリックして「View Frame Source」またはブラウザの同等のオプションをクリックして、埋め込みGradioアプリのURLを表示することもできます。

すべての公開SpaceをAPIとして使用できますが、リクエストが多すぎるとHugging Faceからレート制限される可能性があります。Spaceを無制限に使用するには、Spaceを複製してプライベートSpaceを作成し、好きなだけリクエストを作成するために使用できます！

注：プライベートSpaceにクエリを実行するには、Hugging Face（HF）トークンを渡す必要があります。HFトークンはここで取得できます：https://huggingface.co/settings/tokens。この場合、以下で説明する2つの`curl`呼び出しの両方に追加のヘッダーを含める必要があります：

```bash
-H "Authorization: Bearer $HF_TOKEN"
```

これで、2つの`curl`リクエストを行う準備が整いました。

## ステップ1：予測を行う（POST）

2つの`curl`リクエストの最初の`POST`リクエストは、入力ペイロードをGradioアプリに送信するものです。

`POST`リクエストの構文は以下の通りです：

```bash
$ curl -X POST $URL/call/$API_NAME -H "Content-Type: application/json" -d '{
  "data": $PAYLOAD
}'
```

ここで：

* `$URL`はステップ0で取得したGradioアプリのURL
* `$API_NAME`は実行するイベントのAPIエンドポイントの名前。ページ下部の「view API」リンクをクリックして、APIエンドポイント名を取得できます。
* `$PAYLOAD`は、各入力コンポーネントに1つの要素を含む、入力ペイロードを含む有効なJSONデータリストです。

この`POST`リクエストを正常に行うと、ターミナルに次の形式で印刷されるイベントIDが取得できます：

```bash
>> {"event_id": $EVENT_ID}   
```

この`EVENT_ID`は、予測の結果を取得するための後続の`curl`リクエストで必要になります。

以下は、`POST`リクエストを行う方法のいくつかの例です

**基本例**

ページ冒頭の例を再訪すると、単一の入力テキストコンポーネントを受け取るシンプルなGradioアプリケーションの`POST`リクエストは以下のようになります：

```bash
$ curl -X POST https://abidlabs-en2fr.hf.space/call/predict -H "Content-Type: application/json" -d '{
  "data": ["こんにちは、友達よ。"] 
}'
```

**複数入力コンポーネント**

この[Gradioデモ](https://huggingface.co/spaces/gradio/hello_world_3)は、3つの入力を接受付けます：`gr.Textbox`に対応する文字列、`gr.Checkbox`に対応するブール値、`gr.Slider`に対応する数値。以下が`POST`リクエストです：

```bash
curl -X POST https://gradio-hello-world-3.hf.space/call/predict -H "Content-Type: application/json" -d '{
  "data": ["こんにちは", true, 5]
}'
```

**プライベートSpace**

前述したように、プライベートSpaceにリクエストを送信する場合は、Spaceへの読み取りアクセス権を持つ[Hugging Faceトークン](https://huggingface.co/settings/tokens)を渡す必要があります。リクエストは以下のようになります：

```bash
$ curl -X POST https://private-space.hf.space/call/predict -H "Content-Type: application/json" -H "Authorization: Bearer $HF_TOKEN" -d '{
  "data": ["こんにちは、友達よ。"] 
}'
```

**ファイル**

ファイル入力が必要Gradioアプリケーションにクエリを実行するために`curl`を使用する場合、ファイルは*URLとして*提供する必要があり、URLは以下の形式の辞書で囲む必要があります：

```bash
{"path": $URL}
```

以下は例の`POST`リクエストです：

```bash
$ curl -X POST https://gradio-image-mod.hf.space/call/predict -H "Content-Type: application/json" -d '{
  "data": [{"path": "https://raw.githubusercontent.com/gradio-app/gradio/main/test/test_files/bus.png"}] 
}'
```

**ステートフルデモ**

Gradioデモが複数の対話にわたって[ユーザー状態を保持する場合](/guides/interface-state)（例えば、チャットボットの場合）、`data`とともに`session_hash`を渡すことができます。同じ`session_hash`を持つリクエストは、同じユーザーセッションの一部であると見なされます。以下のようにします：

```bash
# これらの2つのリクエストはセッションを共有

curl -X POST https://gradio-chatinterface-random-response.hf.space/call/chat -H "Content-Type: application/json" -d '{
  "data": ["あなたは意識を持っていますか？"],
  "session_hash": "randomsequence1234"
}'

curl -X POST https://gradio-chatinterface-random-response.hf.space/call/chat -H "Content-Type: application/json" -d '{
  "data": ["本当ですか？"],
  "session_hash": "randomsequence1234"
}'

# このリクエストは新しいセッションとして扱われます

curl -X POST https://gradio-chatinterface-random-response.hf.space/call/chat -H "Content-Type: application/json" -d '{
  "data": ["あなたは意識を持っていますか？"],
  "session_hash": "newsequence5678"
}'
```

## ステップ2：結果を取得（GET）

予測に対応する`EVENT_ID`を受け取ったら、結果をストリーミングできます。Gradioは、Gradioアプリ内のLeast Recently Used（LRU）キャッシュにこれらの結果を保存します。デフォルトでは、キャッシュは2,000件の結果（アプリのすべてのユーザーとエンドポイントにわたって）を保存できます。

予測の結果をストリーミングするには、次の構文で`GET`リクエストを行います：

```bash
$ curl -N $URL/call/$API_NAME/$EVENT_ID
```

ヒント：プライベートSpaceから結果を取得する場合は、`GET`リクエストに`-H "Authorization: Bearer $HF_TOKEN"`ヘッダーを含めます。

これは以下の形式の応答ストリームを生成します：

```bash
event: ... 
data: ...
event: ... 
data: ...
...
```

ここで、`event`は次のいずれかになります：
* `generating`: 中間結果を示す
* `complete`: 予測が完了し、最終結果を示す
* `error`: 予測が正常に完了しなかったことを示す
* `heartbeat`: リクエストを生存させるために15秒ごとに送信

`data`は入力ペイロードと同じ形式です：有効なJSONデータリストで、各出力コンポーネントに1つの要素を含む出力結果を含みます。

リクエストが正常に完了した場合に期待する結果の例を以下に示します：

**基本例**

ページ冒頭の例を再訪すると、結果は以下のようになることが期待されます：

```bash
event: complete
data: ["Bonjour, mon ami."]
```

**複数の出力**

エンドポイントが複数の値を返す場合、それらは`data`リストの要素として表示されます：

```bash
event: complete
data: ["おはようございます。今日は5度です", -15.0]
```

**ストリーミング例**

Gradioアプリが[値のシーケンスをストリーミングする場合](/guides/streaming-outputs)、以下のようにターミナルに直接ストリーミングされます：

```bash
event: generating
data: ["こんにちは、w!"]
event: generating
data: ["こんにちは、wo!"]
event: generating
data: ["こんにちは、wor!"]
event: generating
data: ["こんにちは、worl!"]
event: generating
data: ["こんにちは、world!"]
event: complete
data: ["こんにちは、world!"]
```

**ファイル例**

Gradioアプリがファイルを返す場合、ファイルは以下の形式の辞書として表されます（追加のキーが含まれる可能性があります）：

```python
{
    "orig_name": "example.jpg",
    "path": "/path/in/server.jpg",
    "url": "https:/example.com/example.jpg",
    "meta": {"_type": "gradio.FileData"}
}
```

ターミナルでは、以下のように表示される可能性があります：

```bash
event: complete
data: [{"path": "/tmp/gradio/359933dc8d6cfe1b022f35e2c639e6e42c97a003/image.webp", "url": "https://gradio-image-mod.hf.space/c/file=/tmp/gradio/359933dc8d6cfe1b022f35e2c639e6e42c97a003/image.webp", "size": null, "orig_name": "image.webp", "mime_type": null, "is_stream": false, "meta": {"_type": "gradio.FileData"}}]
```

## 認証

Gradioアプリケーションが[認証を有効にしている場合](/guides/sharing-your-app#authentication)はどうでしょうか？その場合、クエリを行う前にcURLで追加の`POST`リクエストを行って自身を認証する必要があります。以下が完全な手順です：

まず、有効なユーザー名とパスワードを提供する`POST`リクエストでログインします：

```bash
curl -X POST $URL/login \
     -d "username=$USERNAME&password=$PASSWORD" \
     -c cookies.txt
```

認証情報が正しい場合、`{"success":true}`が応答として返され、クッキーが`cookies.txt`に保存されます。

次に、元の`POST`リクエストを行う際に、これらのクッキーを以下のように含める必要があります：

```bash
$ curl -X POST $URL/call/$API_NAME -b cookies.txt -H "Content-Type: application/json" -d '{
  "data": $PAYLOAD
}'
```

最後に、再度クッキーをファイルから供給して、結果を`GET`する必要があります：

```bash
curl -N $URL/call/$API_NAME/$EVENT_ID -b cookies.txt
```
