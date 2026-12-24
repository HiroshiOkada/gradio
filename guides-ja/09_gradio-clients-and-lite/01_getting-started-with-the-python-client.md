# Gradio Pythonクライアントの始め方

Tags: CLIENT, API, SPACES

Gradio Pythonクライアントは、あらゆるGradioアプリをAPIとして簡単に使用できるようにします。例えば、マイクから録音された音声ファイルを文字起こしするこの[Hugging Face Space](https://huggingface.co/spaces/abidlabs/whisper)を考えてみましょう。

![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/gradio-guides/whisper-screenshot.jpg)

`gradio_client`ライブラリを使用すると、GradioをAPIとしてプログラムで簡単に使用できます。

以下は、それを行うための全コードです：

```python
from gradio_client import Client, handle_file

client = Client("abidlabs/whisper")

client.predict(
    audio=handle_file("audio_sample.wav")
)

>> "これはwhisper音声認識モデルのテストです。"
```

Gradioクライアントは、ホストされたGradioアプリのすべてで動作します！Clientは主に[Hugging Face Spaces](https://hf.space)でホストされたアプリで使用されますが、アプリは独自のサーバーなど、どこにでもホストできます。

**前提条件**: Gradioクライアントを使用するには、`gradio`ライブラリを詳細に知る必要はありません。ただし、入出力コンポーネントのGradioの概念に一般的な親しみがあることが役立ちます。

## インストール

すでに最新のバージョンの`gradio`を持っている場合、`gradio_client`は依存関係として含まれます。ただし、このドキュメントは`gradio_client`の最新バージョンを反映しているため、確信がない場合はアップグレードしてください！

軽量な`gradio_client`パッケージはpip（またはpip3）からインストールでき、**Python 3.10以降**で動作するようにテストされています：

```bash
$ pip install --upgrade gradio_client
```

## Hugging Face Spaces上のGradioアプリへの接続

まず、`Client`オブジェクトをインスタンス化し、Hugging Face Spacesで実行されているGradioアプリに接続することから始めます。

```python
from gradio_client import Client

client = Client("abidlabs/en2fr")  # 英語からフランス語への翻訳Space
```

`token`パラメータでHFトークンを渡すことで、プライベートSpaceにも接続できます。HFトークンはここで取得できます：https://huggingface.co/settings/tokens

```python
from gradio_client import Client

client = Client("abidlabs/my-private-space", token="...")
```

## Spaceの複製（プライベート使用）

パブリックSpaceをAPIとして使用できますが、リクエストが多すぎる場合、Hugging Faceによってレート制限される可能性があります。Spaceを無制限に使用するには、Spaceを複製してプライベートSpaceを作成するだけです。その後、好きなだけリクエストを作成するために使用できます！

`gradio_client`には、このプロセスをシンプルにするクラスメソッド`Client.duplicate()`が含まれています（[Hugging Faceトークン](https://huggingface.co/settings/tokens)を渡すか、Hugging Face CLIを使用してログインする必要があります）：

```python
import os
from gradio_client import Client, handle_file

HF_TOKEN = os.environ.get("HF_TOKEN")

client = Client.duplicate("abidlabs/whisper", token=HF_TOKEN)
client.predict(handle_file("audio_sample.wav"))

>> "これはwhisper音声認識モデルのテストです。"
```

以前にSpaceを複製している場合、`duplicate()`を再実行しても、新しいSpaceは作成されません。代わりに、Clientは以前に作成されたSpaceにアタッチされます。したがって、`Client.duplicate()`メソッドを複数回再実行しても安全です。

**注**: オリジナルのSpaceがGPUを使用している場合、プライベートSpaceもGPUを使用し、Hugging FaceアカウントはGPUの価格に基づいて課金されます。課金を最小限に抑えるために、Spaceは1時間のアイドル状態の後、自動的にスリープします。`duplicate()`の`hardware`パラメータを使用してハードウェアを設定することもできます。

## 一般的なGradioアプリへの接続

アプリが他の場所で実行されている場合、代わりにフルURL（"http://"または"https://"を含む）を提供するだけです。以下は、共有URLで実行されているGradioアプリに予測を行う例です：

```python
from gradio_client import Client

client = Client("https://bec81a83-5b5c-471e.gradio.live")
```

## 認証付きのGradioアプリへの接続

[ユーザー名とパスワードが必要です](/guides/sharing-your-app#authentication)Gradioアプリケーションに接続する場合は、`Client`クラスの`auth`引数にタプルとして提供します：

```python
from gradio_client import Client

Client(
  space_name,
  auth=[username, password]
)
```

## APIエンドポイントの調査

Gradioアプリに接続したら、`Client.view_api()`メソッドを呼び出して、利用可能なAPIを表示できます。Whisper Spaceの場合、以下が表示されます：

```bash
Client.predict() Usage Info
---------------------------
Named API endpoints: 1

 - predict(audio, api_name="/predict") -> output
    Parameters:
     - [Audio] audio: filepath (required)  
    Returns:
     - [Textbox] output: str 
```

このスペースには1つのAPIエンドポイントがあり、APIエンドポイントを使用して予測を行う方法を示しています。`.predict()`メソッド（以下で説明します）を呼び出し、`filepath or URL`の型の`str`パラメータ`input_audio`を提供する必要があります。

`predict()`メソッドに`api_name='/predict'`引数も提供する必要があります。これはGradioアプリに1つの名前付きエンドポイントしかない場合は必須ではありませんが、単一のアプリで異なるエンドポイントを呼び出すことを可能にします（利用可能な場合）。

## 「View API」ページ

`.view_api()`メソッドを実行する代わりに、Gradioアプリのフッターにある「Use via API」リンクをクリックすることもできます。これにより、例の使用法とともに、同じ情報が表示されます。

![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/gradio-guides/view-api.png)

View APIページには、「API Recorder」も含まれており、Gradio UIで通常どおり対話し、その対話をPythonクライアントで実行するための対応するコードに変換します。

## 予測の実行

予測を行う最も簡単な方法は、適切な引数で`.predict()`関数を呼び出すだけです：

```python
from gradio_client import Client

client = Client("abidlabs/en2fr")
client.predict("Hello", api_name='/predict')

>> Bonjour
```

複数のパラメータがある場合、以下のように`.predict()`に別々の引数として渡す必要があります：

```python
from gradio_client import Client

client = Client("gradio/calculator")
client.predict(4, "add", 5)

>> 9.0
```

位置引数ではなくキーワード引数を提供することをお勧めします：

```python
from gradio_client import Client

client = Client("gradio/calculator")
client.predict(num1=4, operation="add", num2=5)

>> 9.0
```

これにより、デフォルト引数の利点を利用できます。例えば、このSpaceにはスライダーコンポーネントのデフォルト値が含まれているため、クライアントでアクセスする際に提供する必要はありません。

```python
from gradio_client import Client

client = Client("abidlabs/image_generator")
client.predict(text="an astronaut riding a camel")
```

デフォルト値は、対応するGradioコンポーネントの初期値です。コンポーネントに初期値がないが、予測関数の対応する引数が`None`のデフォルト値を持っている場合、そのパラメータはクライアントでもオプションになります。もちろん、上書きしたい場合は、それを含めることもできます：

```python
from gradio_client import Client

client = Client("abidlabs/image_generator")
client.predict(text="an astronaut riding a camel", steps=25)
```

ファイルやURLを入力として提供するには、`gradio_client.handle_file()`で囲まれたファイルへのファイルパスまたはURLを渡す必要があります。これにより、ファイルをGradioサーバーにアップロードし、ファイルが正しく前処理されることを保証します：

```python
from gradio_client import Client, handle_file

client = Client("abidlabs/whisper")
client.predict(
    audio=handle_file("https://audio-samples.github.io/samples/mp3/blizzard_unconditional/sample-0.mp3")
)

>> "My thought I have nobody by a beauty and will as you poured. Mr. Rochester is serve in that so don't find simpus, and devoted abode, to at might in a r—"
```

## 非同期でジョブを実行

`.predict()`は、予測を返す前に操作が完了するのを待つため、_ブロッキング_ 操作であることに注意してください。

多くの場合、予測の結果が必要になるまで、ジョブをバックグラウンドで実行させた方が良いでしょう。`.submit()`メソッドを使用して`Job`インスタンスを作成し、後にジョブで`.result()`を呼び出して結果を取得することで、これを行うことができます。例えば：

```python
from gradio_client import Client

client = Client(space="abidlabs/en2fr")
job = client.submit("Hello", api_name="/predict")  # これはブロッキングではありません

# 他のことをする

job.result()  # これはブロッキングです

>> Bonjour
```

## コールバックの追加

Alternatively、ジョブの完了後にアクションを実行するために、1つ以上のコールバックを追加できます：

```python
from gradio_client import Client

def print_result(x):
    print("翻訳結果は：{x}")

client = Client(space="abidlabs/en2fr")

job = client.submit("Hello", api_name="/predict", result_callbacks=[print_result])

# 他のことをする

>> 翻訳結果は：Bonjour
```

## ステータス

`Job`オブジェクトは、`.status()`メソッドを呼び出すことで、実行中のジョブのステータスを取得することもできます。これは、次の属性を持つ`StatusUpdate`オブジェクトを返します：`code`（ステータスコード、定義された文字列のセットの1つ。`utils.Status`クラスを参照）、`rank`（キュー内の現在のジョブの位置）、`queue_size`（キューの総サイズ）、`eta`（このジョブの完了予想時間）、`success`（ジョブが正常に完了したかどうかを表すブール値）、および`time`（ステータスが生成された時刻）。

```py
from gradio_client import Client

client = Client(src="gradio/calculator")
job = client.submit(5, "add", 4, api_name="/predict")
job.status()

>> <Status.STARTING: 'STARTING'>
```

_注_: `Job`クラスには、ジョブが完了したかどうかを示すブール値を返す`.done()`インスタンスメソッドもあります。

## ジョブのキャンセル

`Job`クラスには、キューに入れられて開始されていないジョブをキャンセルする`.cancel()`インスタンスメソッドもあります。例えば：

```py
client = Client("abidlabs/whisper")
job1 = client.submit(handle_file("audio_sample1.wav"))
job2 = client.submit(handle_file("audio_sample2.wav"))
job1.cancel()  # ジョブが開始された場合、Falseを返す
job2.cancel()  # Trueを返し、ジョブがキャンセルされたことを示す
```

最初のジョブが処理を開始した場合、キャンセルされません。2番目のジョブがまだ開始されていない場合、正常にキャンセルされ、キューから削除されます。

## ジェネレーターエンドポイント

一部のGradio APIエンドポイントは、単一の値を返すのではなく、値の系列を返します。ジェネレーターエンドポイントから返された値の系列は、`job.outputs()`を実行することでいつでも取得できます：

```py
from gradio_client import Client

client = Client(src="gradio/count_generator")
job = client.submit(3, api_name="/count")
while not job.done():
    time.sleep(0.1)
job.outputs()

>> ['0', '1', '2']
```

ジェネレーターエンドポイントで`job.result()`を実行すると、エンドポイントが返す_最初の_値のみが得られることに注意してください。

`Job`オブジェクトはイテラブルでもあるため、エンドポイントから返されるジェネレーター関数の結果を表示するために使用できます。以下は、`Job`をジェネレーターとして使用した同等の例です：

```py
from gradio_client import Client

client = Client(src="gradio/count_generator")
job = client.submit(3, api_name="/count")

for o in job:
    print(o)

>> 0
>> 1
>> 2
```

反復的な出力を持つジョブもキャンセルでき、その場合、現在の反復が完了するとすぐにジョブが完了します。

```py
from gradio_client import Client
import time

client = Client("abidlabs/test-yield")
job = client.submit("abcdef")
time.sleep(3)
job.cancel()  # ジョブは2回の反復後にキャンセルされる
```

## セッション状態付きのデモ

Gradioデモは[セッション状態](https://www.gradio.app/guides/state-in-blocks)を含めることができ、これによりデモはページセッション内のユーザーからの情報を永続化する方法を提供します。

例えば、以下のように、`gr.State`コンポーネントにユーザーが送信した単語のリストを維持するデモを考えてみましょう。ユーザーが新しい単語を送信すると、それは状態に追加され、その単語の以前の出現回数が表示されます：

```python
import gradio as gr

def count(word, list_of_words):
    return list_of_words.count(word), list_of_words + [word]

with gr.Blocks() as demo:
    words = gr.State([])
    textbox = gr.Textbox()
    number = gr.Number()
    textbox.submit(count, inputs=[textbox, words], outputs=[number, words])
    
demo.launch()
```

Pythonクライアントを使用してこのGradioアプリに接続すると、API情報には単一の入力と出力のみが表示されることがわかります：

```csv
Client.predict() Usage Info
---------------------------
Named API endpoints: 1

 - predict(word, api_name="/count") -> value_31
    Parameters:
     - [Textbox] word: str (required)  
    Returns:
     - [Number] value_31: float 
```

これは、Pythonクライアントが状態を自動的に処理するためです。一連のリクエストを作成する際、1つのリクエストから返された状態は内部的に保存され、後続のリクエストに自動的に供給されます。状態をリセットしたい場合は、`Client.reset_session()`を呼び出すことでそれを行うことができます。
