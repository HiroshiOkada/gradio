# Gradio JavaScriptクライアントの始め方

Tags: CLIENT, API, SPACES

Gradio JavaScriptクライアントは、あらゆるGradioアプリをAPIとして簡単に使用できるようにします。例えば、マイクから録音された音声ファイルを文字起こしするこの[Hugging Face Space](https://huggingface.co/spaces/abidlabs/whisper)を考えてみましょう。

![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/gradio-guides/whisper-screenshot.jpg)

`@gradio/client`ライブラリを使用すると、GradioをAPIとしてプログラムで簡単に使用できます。

以下は、それを行うための全コードです：

```js
import { Client, handle_file } from "@gradio/client";

const response = await fetch(
	"https://github.com/audio-samples/audio-samples.github.io/raw/master/samples/wav/ted_speakers/SalmanKhan/sample-1.wav"
);
const audio_file = await response.blob();

const app = await Client.connect("abidlabs/whisper");
const transcription = await app.predict("/predict", [handle_file(audio_file)]);

console.log(transcription.data);
// [ "同じフレーズを30回言いました。" ]
```

Gradioクライアントは、画像ジェネレーター、テキスト要約、ステートフルチャットボット、税務計算機、その他のあらゆるホストされたGradioアプリで動作します！Gradioクライアントは主に[Hugging Face Spaces](https://hf.space)でホストされたアプリで使用されますが、アプリは独自のサーバーなど、どこにでもホストできます。

**前提条件**: Gradioクライアントを使用するには、`gradio`ライブラリを詳細に知る必要はありません。ただし、入出力コンポーネントのGradioの概念に一般的な親しみがあることが役立ちます。

## npmによるインストール

@gradio/clientパッケージをインストールして、Node.jsバージョン>=18.0.0またはブラウザベースのプロジェクトでGradio APIと対話します。npmまたは互換性のあるパッケージマネージャーを使用します：

```bash
npm i @gradio/client
```

このコマンドは@gradio/clientをプロジェクトの依存関係に追加し、JavaScriptまたはTypeScriptファイルでインポートできるようにします。

## CDNによるインストール

Webプロジェクトに簡単に追加するには、jsDelivr CDNを使用して、最新の@gradio/clientバージョンをHTMLに直接ロードできます：

```html
<script type="module">
	import { Client } from "https://cdn.jsdelivr.net/npm/@gradio/client/dist/index.min.js";
	...
</script>
```

HTMLの`<head>`に追加してください。これにより最新のバージョンがインストールされますが、本番環境ではバージョンをハードコードすることをお勧めします。利用可能なすべてのバージョンは[こちら](https://www.jsdelivr.com/package/npm/@gradio/client)で確認できます。このアプローチは実験的またはプロトタイピングに最適ですが、いくつかの制限があります。完全な例は以下のようになります：

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <script type="module">
        import { Client } from "https://cdn.jsdelivr.net/npm/@gradio/client/dist/index.min.js";
        const client = await Client.connect("abidlabs/en2fr");
        const result = await client.predict("/predict", {
            text: "My name is Hannah"
        });
        console.log(result);
    </script>
</head>
</html>
```

## 実行中のGradioアプリへの接続

まず、`client`インスタンスをインスタンス化し、Hugging Face Spacesまたは一般的なWeb上のどこかで実行されているGradioアプリに接続することから始めます。

## Hugging Face Spaceへの接続

```js
import { Client } from "@gradio/client";

const app = await Client.connect("abidlabs/en2fr"); // 英語からフランス語への翻訳Space
```

`token`プロパティでHFトークンを渡すことで、プライベートSpaceにも接続できます。HFトークンはここで取得できます：https://huggingface.co/settings/tokens

```js
import { Client } from "@gradio/client";

const app = await Client.connect("abidlabs/my-private-space", { token: "hf_..." })
```

## Spaceの複製（プライベート使用）

パブリックSpaceをAPIとして使用できますが、リクエストが多すぎる場合、Hugging Faceによってレート制限される可能性があります。Spaceを無制限に使用するには、Spaceを複製してプライベートSpaceを作成するだけです。その後、好きなだけリクエストを作成するために使用できます！[Hugging Faceトークン](https://huggingface.co/settings/tokens)を渡す必要があります。

`Client.duplicate`は`Client.connect`とほとんど同じで、唯一の違いは内部で動作することです：

```js
import { Client, handle_file } from "@gradio/client";

const response = await fetch(
	"https://audio-samples.github.io/samples/mp3/blizzard_unconditional/sample-0.mp3"
);
const audio_file = await response.blob();

const app = await Client.duplicate("abidlabs/whisper", { token: "hf_..." });
const transcription = await app.predict("/predict", [handle_file(audio_file)]);
```

以前にSpaceを複製している場合、`Client.duplicate`を再実行しても、新しいSpaceは作成されません。代わりに、クライアントは以前に作成されたSpaceにアタッチされます。したがって、同じSpaceで`Client.duplicate`メソッドを複数回再実行しても安全です。

**注**: オリジナルのSpaceがGPUを使用している場合、プライベートSpaceもGPUを使用し、Hugging FaceアカウントはGPUの価格に基づいて課金されます。課金を最小限に抑えるために、Spaceは5分のアイドル状態の後、自動的にスリープします。`duplicate`のオプションオブジェクトの`hardware`と`timeout`プロパティを使用してハードウェアを設定することもできます：

```js
import { Client } from "@gradio/client";

const app = await Client.duplicate("abidlabs/whisper", {
	token: "hf_...",
	timeout: 60,
	hardware: "a10g-small"
});
```

## 一般的なGradioアプリへの接続

アプリが他の場所で実行されている場合、代わりにフルURL（"http://"または"https://"を含む）を提供するだけです。以下は、共有URLで実行されているGradioアプリに予測を行う例です：

```js
import { Client } from "@gradio/client";

const app = Client.connect("https://bec81a83-5b5c-471e.gradio.live");
```

## 認証付きのGradioアプリへの接続

[ユーザー名とパスワードが必要です](/guides/sharing-your-app#authentication)Gradioアプリケーションに接続する場合は、`Client`クラスの`auth`引数にタプルとして提供します：

```js
import { Client } from "@gradio/client";

Client.connect(
  space_name,
  { auth: [username, password] }
)
```

## APIエンドポイントの調査

Gradioアプリに接続したら、`Client`の`view_api`メソッドを呼び出して、利用可能なAPIを表示できます。

Whisper Spaceの場合、以下のようにします：

```js
import { Client } from "@gradio/client";

const app = await Client.connect("abidlabs/whisper");

const app_info = await app.view_api();

console.log(app_info);
```

以下が表示されます：

```json
{
	"named_endpoints": {
		"/predict": {
			"parameters": [
				{
					"label": "text",
					"component": "Textbox",
					"type": "string"
				}
			],
			"returns": [
				{
					"label": "output",
					"component": "Textbox",
					"type": "string"
				}
			]
		}
	},
	"unnamed_endpoints": {}
}
```

これにより、このスペースに1つのAPIエンドポイントがあり、APIエンドポイントを使用して予測を行う方法が表示されます。`.predict()`メソッド（以下で説明します）を呼び出し、ファイルへのURLである`string`型のパラメータ`input_audio`を提供する必要があります。

`predict()`メソッドに`api_name='/predict'`引数も提供する必要があります。これはGradioアプリに1つの名前付きエンドポイントしかない場合は必須ではありませんが、単一のアプリで異なるエンドポイントを呼び出すことを可能にします。アプリに名前なしAPIエンドポイントがある場合、`.view_api(all_endpoints=True)`を実行しても表示できます。

## 「View API」ページ

`.view_api()`メソッドを実行する代わりに、Gradioアプリのフッターにある「Use via API」リンクをクリックすることもできます。これにより、例の使用法とともに、同じ情報が表示されます。

![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/gradio-guides/view-api.png)

View APIページには、「API Recorder」も含まれており、Gradio UIで通常どおり対話し、その対話をJSクライアントで実行するための対応するコードに変換します。

## 予測の実行

予測を行う最も簡単な方法は、適切な引数で`.predict()`メソッドを呼び出すだけです：

```js
import { Client } from "@gradio/client";

const app = await Client.connect("abidlabs/en2fr");
const result = await app.predict("/predict", ["Hello"]);
```

複数のパラメータがある場合、以下のように配列として`.predict()`に渡す必要があります：

```js
import { Client } from "@gradio/client";

const app = await Client.connect("gradio/calculator");
const result = await app.predict("/predict", [4, "add", 5]);
```

画像などの特定の入力の場合、最も便利なものに応じて、`Buffer`、`Blob`または`File`を渡す必要があります。Nodeでは、`Buffer`または`Blob`になります。ブラウザ環境では、`Blob`または`File`になります。

```js
import { Client, handle_file } from "@gradio/client";

const response = await fetch(
	"https://audio-samples.github.io/samples/mp3/blizzard_unconditional/sample-0.mp3"
);
const audio_file = await response.blob();

const app = await Client.connect("abidlabs/whisper");
const result = await app.predict("/predict", [handle_file(audio_file)]);
```

## イベントの使用

時間とともに結果を返すことができるAPIを扱っている場合、またはジョブのステータスに関する情報にアクセスしたい場合は、柔軟性のために反復可能インターフェースを使用できます。これは特に、時間とともに離散的な応答として一連の値を生成する反復エンドポイントまたはジェネレーターエンドポイントに有用です。

```js
import { Client } from "@gradio/client";

function log_result(payload) {
	const {
		data: [translation]
	} = payload;

	console.log(`翻訳結果は：${translation}`);
}

const app = await Client.connect("abidlabs/en2fr");
const job = app.submit("/predict", ["Hello"]);

for await (const message of job) {
	log_result(message);
}
```

## ステータス

イベントインターフェースはまた、`events`オプションで`status`と`data`を配列として渡してクライアントをインスタンス化することで、実行中のジョブのステータスを取得することもできます：

```ts
import { Client } from "@gradio/client";

const app = await Client.connect("abidlabs/en2fr", {
	events: ["status", "data"]
});
```

これにより、ステータスメッセージがクライアントにも報告されます。

`status`は、次の属性を持つオブジェクトとして返されます：`status`（現在のジョブの人間が読めるステータス、`"pending" | "generating" | "complete" | "error"`）、`code`（ジョブの詳細なgradioコード）、`position`（キュー内の現在のジョブの位置）、`queue_size`（キューの総サイズ）、`eta`（このジョブの完了予想時間）、`success`（ジョブが正常に完了したかどうかを表すブール値）、および`time`（ステータスが生成された時刻を詳細に示す`Date`オブジェクト）。

```js
import { Client } from "@gradio/client";

function log_status(status) {
	console.log(
		`このジョブの現在のステータスは：${JSON.stringify(status, null, 2)}.`
	);
}

const app = await Client.connect("abidlabs/en2fr", {
	events: ["status", "data"]
});
const job = app.submit("/predict", ["Hello"]);

for await (const message of job) {
	if (message.type === "status") {
		log_status(message);
	}
}
```

## ジョブのキャンセル

ジョブインスタンスはまた、キューに入れられて開始されていないジョブをキャンセルする`.cancel()`メソッドもあります。例えば：

```js
import { Client } from "@gradio/client";

const app = await Client.connect("abidlabs/en2fr");
const job_one = app.submit("/predict", ["Hello"]);
const job_two = app.submit("/predict", ["Friends"]);

job_one.cancel();
job_two.cancel();
```

最初のジョブが処理を開始した場合、キャンセルされませんが、クライアントは更新をリッスンしなくなります（ジョブを破棄）。2番目のジョブがまだ開始されていない場合、正常にキャンセルされ、キューから削除されます。

## ジェネレーターエンドポイント

一部のGradio APIエンドポイントは、単一の値を返すのではなく、値の系列を返します。反復可能インターフェースを使用して、これらの値をリアルタイムでリッスンできます：

```js
import { Client } from "@gradio/client";

const app = await Client.connect("gradio/count_generator");
const job = app.submit(0, [9]);

for await (const message of job) {
	console.log(message.data);
}
```

これにより、エンドポイントによって生成されるたびに値がログに記録されます。

反復的な出力を持つジョブもキャンセルでき、その場合、ジョブはすぐに完了します。

```js
import { Client } from "@gradio/client";

const app = await Client.connect("gradio/count_generator");
const job = app.submit(0, [9]);

for await (const message of job) {
	console.log(message.data);
}

setTimeout(() => {
	job.cancel();
}, 3000);
```
