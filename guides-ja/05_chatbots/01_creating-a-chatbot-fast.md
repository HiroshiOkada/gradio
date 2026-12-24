# Gradioでチャットボットを作成する方法

Tags: LLM, CHATBOT, NLP

## はじめに

チャットボットは、大規模言語モデル（LLM）の人気のアプリケーションです。Gradioを使用すると、チャットアプリケーションを簡単に構築し、ユーザーと共有したり、直感的なUIを使用して自分で試すことができます。

このチュートリアルでは、`gr.ChatInterface()`を使用します。これは、数行のPythonコードでチャットボットUIを素早く作成できる高レベルな抽象化です。マルチモーダルチャットボットや、さらにカスタマイズが必要なチャットボットをサポートするように簡単に適応できます。

**前提条件**: Gradioの最新バージョンを使用していることを確認してください：

```bash
$ pip install --upgrade gradio
```

## OpenAI-API互換エンドポイントに関する注記

OpenAI-API互換のエンドポイントを serving しているチャットサーバー（Ollamaなど）がある場合、Pythonの一行でChatInterfaceを起動できます。まず、`pip install openai`も実行します。その後、独自URL、モデル、オプションのトークンを使用して：

```python
import gradio as gr

gr.load_chat("http://localhost:11434/v1/", model="llama3.2", token="***").launch()
```

[ドキュメント](https://www.gradio.app/docs/gradio/load_chat)で`gr.load_chat`について読んでください。独自モデルがある場合は、Pythonの任意のチャットモデルの周りにアプリケーションを作成する方法を確認するために読み続けてください！

## チャット関数の定義

`gr.ChatInterface()`を使用してチャットアプリケーションを作成するには、まず**チャット関数**を定義する必要があります。最も単純なケースでは、チャット関数は2つの引数を受け取る必要があります：`message`と`history`（引数名は任意ですが、この順序である必要があります）。

- `message`: ユーザーの最新のメッセージを表す`str`。
- `history`: 以前の会話履歴を表す、`role`と`content`キーを持つopenaiスタイルの辞書のリスト。メッセージメタデータを表す追加のキーを含む場合もあります。

`history`は以下のようになります：

```python
[
    {"role": "user", "content": [{"type": "text", "text": "フランスの首都は何ですか？"}]},
    {"role": "assistant", "content": [{"type": "text", "text": "パリ"}]}
]
```

一方、次の`message`は：

```py
"そして、その最大の都市は何ですか？"
```

チャット関数は、次のものを返す必要があります：

* チャット`history`と最新の`message`に基づいたチャットボットの応答である`str`値。例えば：

```
パリは最大の都市でもあります。
```

いくつかの例のチャット関数を見てみましょう：

**例: ランダムにYesまたはNoで応答するチャットボット**

`Yes`または`No`をランダムに応答するチャット関数を書いてみましょう。

チャット関数は以下の通りです：

```python
import random

def random_response(message, history):
    return random.choice(["Yes", "No"])
```

これで、これを`gr.ChatInterface()`に組み込み、`.launch()`メソッドを呼び出してWebインターフェースを作成できます：

```python
import gradio as gr

gr.ChatInterface(
    fn=random_response, 
).launch()
```

これだけです！以下は実行中のデモです。お試しください：

$demo_chatinterface_random_response

**例: 同意と不同意を交互に行うチャットボット**

もちろん、前の例はとてもシンプルで、ユーザー入力や以前の履歴を考慮していませんでした！以下は、ユーザーの入力と履歴の両方を組み込む方法を示す別のシンプルな例です。

```python
import gradio as gr

def alternatingly_agree(message, history):
    if len([h for h in history if h['role'] == "assistant"]) % 2 == 0:
        return f"はい、そう思います：{message}"
    else:
        return "そうは思いません"

gr.ChatInterface(
    fn=alternatingly_agree, 
).launch()
```

[人気LLMとの`gr.ChatInterface`の使用例](../guides/chatinterface-examples)を示す次のガイドで、より現実的なチャット関数の例を見ていきます。

## ストリーミングチャットボット

チャット関数で`yield`を使用して、以前のものをそれぞれ置き換える部分的な応答のシーケンスを生成できます。これで、ストリーミングチャットボットになります。それほどシンプルです！

```python
import time
import gradio as gr

def slow_echo(message, history):
    for i in range(len(message)):
        time.sleep(0.3)
        yield "入力： " + message[: i+1]

gr.ChatInterface(
    fn=slow_echo, 
).launch()
```

応答がストリーミングされている間、「送信」ボタンはジェネレーター関数を停止するために使用できる「停止」ボタンに変わります。

ヒント: 各反復で最新のメッセージをyieldしていますが、Gradioはサーバーからフロントエンドへの各メッセージの「差分」のみを送信するため、ネットワーク上のレイテンシとデータ消費量が削減されます。

## チャットUIのカスタマイズ

Gradioの`gr.Interface`クラスに精通している場合、`gr.ChatInterface`はチャットボットの外観をカスタマイズするために使用できる同じ引数の多くを含んでいます。例えば：

- `title`と`description`引数を使用して、チャットボットの上部にタイトルと説明を追加します。
- `launch()`メソッドでそれぞれ`theme`と`css`引数を使用して、テーマまたはカスタムCSSを追加します。
- `examples`を追加し、`cache_examples`を有効にして、チャットボットをユーザーが試しやすくします。
- チャットボット（例えば、高さま変更するかプレースホルダーを追加）またはテキストボックス（例えば、最大文字数を追加するかプレースホルダーを追加）をカスタマイズします。

**例の追加**

`examples`パラメータを使用して、文字列のリストを受け取る`gr.ChatInterface`にプリセット例を追加できます。例は、メッセージが送信される前にチャットボット内で「ボタン」として表示されます。例に画像やその他のファイルを含めたい場合は、文字列の代わりに、次の辞書フォーマットを各例に使用します：`{"text": "この画像には何がありますか？", "files": ["cheetah.jpg"]}`。各ファイルは、チャットボット履歴に追加される個別のメッセージになります。

`example_labels`引数を使用して、各例の表示テキストを変更できます。`example_icons`引数を使用して、各例にアイコンを追加することもできます。これらの引数はどちらも、`examples`リストと同じ長さの文字列のリストを受け取ります。

例をプリコンputeして結果が瞬時に表示されるようにキャッシュしたい場合は、`cache_examples=True`を設定します。

**チャットボットまたはテキストボックスコンポーネントのカスタマイズ**

`ChatInterface`を構成する`gr.Chatbot`または`gr.Textbox`をカスタマイズしたい場合、独自のチャットボットまたはテキストボックスコンポーネントを渡すことができます。以下は、このセクションで議論したパラメータを適用する方法の例です：

```python
import gradio as gr

def yes_man(message, history):
    if message.endswith("?"):
        return "はい"
    else:
        return "何でも聞いてください！"

gr.ChatInterface(
    yes_man,
    chatbot=gr.Chatbot(height=300),
    textbox=gr.Textbox(placeholder="はい/いいえの質問をしてください", container=False, scale=7),
    title="Yes Man",
    description="Yes Manに何でも質問してください",
    examples=["こんにちは", "私はクールですか？", "トマトは野菜ですか？"],
    cache_examples=True,
).launch(theme="ocean")
```

以下は、チャットインターフェースに「プレースホルダー」を追加する例です。これは、ユーザーがチャットを開始する前に表示されます。`gr.Chatbot`の`placeholder`引数は、マークダウンまたはHTMLを受け取ります：

```python
gr.ChatInterface(
    yes_man,
    chatbot=gr.Chatbot(placeholder="<strong>あなたのパーソナルYesマン</strong><br>何でも聞いてください"),
...
```

プレースホルダーは、チャットボット内で垂直および水平方向に中央に配置されます。

## マルチモーダルチャットインターフェース

チャットインターフェースにマルチモーダル機能を追加したい場合があります。例えば、ユーザーがチャットボットに画像やファイルをアップロードして、それについて質問できるようにしたい場合があります。`gr.ChatInterface`クラスに単一のパラメータ（`multimodal=True`）を渡すことで、チャットボットを「マルチモーダル」にできます。

`multimodal=True`の場合、チャット関数のシグネチャが少し変化します：関数の最初の引数（上記で`message`と呼んだもの）は、次のような提出されたテキストとアップロードされたファイルで構成される辞書を受け取る必要があります：

```py
{
    "text": "ユーザー入力", 
    "files": [
        "更新されたファイル1パス.ext",
        "更新されたファイル2パス.ext", 
        ...
    ]
}
```

チャット関数の2番目の引数`history`は、以前と同じopenaiスタイルの辞書フォーマットになります。ただし、履歴にアップロードされたファイルが含まれている場合、`content`キーは、「type」キーと値が「file」の辞書になり、ファイルは辞書として表現されます。すべてのファイルは履歴内のメッセージにグループ化されます。したがって、2つのファイルをアップロードして質問をした後、履歴は以下のようになる場合があります：

```python
[
    {"role": "user", "content": [{"type": "file", "file": {"path": "cat1.png"}},
                                 {"type": "file", "file": {"path": "cat2.png"}},
                                 {"type": "text", "text": "これらの2つの画像の違いは何ですか？"}]}
]
```

`multimodal=True`を設定しても、チャット関数の戻り値のタイプは*変化しません*（つまり、最も単純なケースでは、依然として文字列値を返す必要があります）。より複雑なケースについては、[以下](#複雑な応答の返却)で解説します。

マルチモーダルチャットインターフェースをカスタマイズする場合は、`textbox`パラメータに`gr.MultimodalTextbox`のインスタンスを渡す必要があります。`sources`パラメータを渡して、有効にするソースのリストを渡すことで、`MultimodalTextbox`をさらにカスタマイズできます。以下は、マルチモーダルチャットインターフェースの設定とカスタマイズを示す例です：

```python
import gradio as gr

def count_images(message, history):
    num_images = len(message["files"])
    total_images = 0
    for message in history:
        for content in message["content"]:
            if content["type"] == "file":
                total_images += 1
    return f"今{num_images}枚の画像をアップロードしました。合計アップロード数：{total_images+num_images}"

demo = gr.ChatInterface(
    fn=count_images, 
    examples=[
        {"text": "ファイルなし", "files": []}
    ], 
    multimodal=True,
    textbox=gr.MultimodalTextbox(file_count="multiple", file_types=["image"], sources=["upload", "microphone"])
)

demo.launch()
```

## 追加入力

チャット関数に追加入力を追加し、チャットUIを介してユーザーに公開したい場合があります。例えば、システムプロンプト用のテキストボックスを追加したり、チャットボットの応答のトークン数を設定するスライダーを追加したりできます。`gr.ChatInterface`クラスは、追加入力コンポーネントを追加するために使用できる`additional_inputs`パラメータをサポートしています。

`additional_inputs`パラメータは、コンポーネントまたはコンポーネントのリストを受け取ります。コンポーネントインスタンスを直接渡すか、文字列ショートカット（例えば、`gr.Textbox()`の代わりに`"textbox"`）を使用できます。コンポーネントインスタンスを渡し、それらがすでにレンダリングされていない場合、コンポーネントはチャットボットの下の`gr.Accordion()`内に表示されます。

以下に完全な例を示します：

$code_chatinterface_system_prompt

`additional_inputs`に渡したコンポーネントがすでに親`gr.Blocks()`でレンダリングされている場合、それらはアコーディオン内で再レンダリングされません。これにより、入力コンポーネントのレイアウト場所を決定する柔軟性が得られます。以下の例では、チャットボットUIの上に`gr.Textbox()`を配置し、スライダーを下に保持します。

```python
import gradio as gr
import time

def echo(message, history, system_prompt, tokens):
    response = f"システムプロンプト: {system_prompt}\nメッセージ: {message}."
    for i in range(min(len(response), int(tokens))):
        time.sleep(0.05)
        yield response[: i+1]

with gr.Blocks() as demo:
    system_prompt = gr.Textbox("あなたは役立つAIです。", label="システムプロンプト")
    slider = gr.Slider(10, 100, render=False)

    gr.ChatInterface(
        echo, additional_inputs=[system_prompt, slider],
    )

demo.launch()
```

**追加入力を持つ例**

追加入力の例値も追加できます。`examples`パラメータにリストのリストを渡し、各内側のリストが1つのサンプルを表し、各内側のリストは`1 + len(additional_inputs)`の長さである必要があります。内側のリストの最初の要素はチャットメッセージの例値であり、その後の各要素は、順序付けられた追加入力の例値です。追加入力が提供されている場合、例はチャットインターフェースの下にあるテーブルにレンダリングされます。

さらにカスタマイズする必要がある場合は、低レベルの`gr.Blocks()` APIを使用してチャットボットUIを構築するのが最も良いでしょう。[こちらで専用ガイド](/guides/creating-a-custom-chatbot-with-blocks)があります。

## 追加出力

チャット関数に追加入力を受け付けるのと同じ方法で、追加出力も返すことができます。`gr.ChatInterface`の`additional_outputs`パラメータにコンポーネントのリストを渡し、チャット関数から各コンポーネントの追加値を返します。以下は、コードを抽出し、別々の`gr.Code`コンポーネントに出力する例です：

$code_chatinterface_artifacts

**注**: 追加入力の場合とは異なり、`additional_outputs`に渡されたコンポーネントは、すでに`gr.Blocks`コンテキスト内で定義されている必要があります。自動的にレンダリングされません。`gr.ChatInterface`の後にレンダリングする必要がある場合は、最初に定義する際に`render=False`を設定し、上記の例のように`gr.Blocks()`の適切なセクションで`.render()`します。

## 複雑な応答の返却

前に、最も単純なケースでは、チャット関数はチャットボットでマークダウンとしてレンダリングされる`str`応答を返す必要があると言いました。ただし、以下で議論するように、より複雑な応答を返すこともできます：

**ファイルまたはGradioコンポーネントの返却**

現在、次のGradioコンポーネントをチャットインターフェース内に表示できます：
* `gr.Image`
* `gr.Plot`
* `gr.Audio`
* `gr.HTML`
* `gr.Video`
* `gr.Gallery`
* `gr.File`

関数からこれらのコンポーネントのいずれかを返すだけで、`gr.ChatInterface`で使用できます。以下は、音声ファイルを返す例です：

```py
import gradio as gr

def music(message, history):
    if message.strip():
        return gr.Audio("https://github.com/gradio-app/gradio/raw/main/test/test_files/audio_sample.wav")
    else:
        return "アーティストの名前を提供してください"

gr.ChatInterface(
    music,
    textbox=gr.Textbox(placeholder="どのアーティストの音楽を聞きたいですか？", scale=7),
).launch()
```

同様に、`gr.Image`で画像ファイル、`gr.Video`でビデオファイル、`gr.File`コンポーネントで任意のファイルを返すことができます。

**複数のメッセージの返却**

各メッセージが有効なチャットタイプであるメッセージの`list`を返すだけで、チャット関数から複数のアシスタントメッセージを返すことができます。これにより、例えば、以下の例のように、メッセージと一緒にファイルを送信できます：

$code_chatinterface_echo_multimodal

**中間的思考またはツールの使用の表示**

`gr.ChatInterface`クラスは、チャットボット内で中間的思考またはツールの使用を直接表示することをサポートしています。

![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/gradio-guides/nested-thought.png)

これを行うには、チャット関数から`gr.ChatMessage`オブジェクトを返す必要があります。以下は、`gr.ChatMessage`データクラスと2つの内部型付き辞書のスキーマです：

```py
MessageContent = Union[str, FileDataDict, FileData, Component]

@dataclass
class ChatMessage:
    content: MessageContent | list[MessageContent]
    metadata: MetadataDict = None
    options: list[OptionDict] = None

class MetadataDict(TypedDict):
    title: NotRequired[str]
    id: NotRequired[int | str]
    parent_id: NotRequired[int | str]
    log: NotRequired[str]
    duration: NotRequired[float]
    status: NotRequired[Literal["pending", "done"]]

class OptionDict(TypedDict):
    label: NotRequired[str]
    value: str
```

ご覧の通り、`gr.ChatMessage`データクラスはopenaiスタイルのメッセージフォーマットに似ています。つまり、チャットメッセージ内容を参照する「content」キーがあります。ただし、「metadata」キーも含まれており、その値は辞書です。この辞書に「title」キーが含まれている場合、結果のメッセージは中間的思考として表示され、タイトルは思考の上に display されます。以下は使用例です：

$code_chatinterface_thoughts

1つのツールが他のツールを呼び出す可能性があるエージェントデモに有用な、ネストされた思考を表示することもできます。ネストされた思考を表示するには、「metadata」辞書に「id」と「parent_id」キーを含めます。より現実的な例については、[中間的思考とツールの使用の表示に関する専用ガイド](/guides/agents-and-tool-usage)をお読みください。

**プリセット応答の提供**

アシスタントメッセージを返す際、ユーザーが選択できるプリセットオプションを提供したい場合があります。その場合も、チャット関数から`gr.ChatMessage`インスタンスを返します。今度は、プリセット応答を指定する`options`キーを設定することを確認してください。

上記の`gr.ChatMessage`のスキーマに示されているように、`options`キーに対応する値は辞書のリストである必要があります。各辞書には、`value`（この応答がクリックされたときにチャット関数に送信される文字列）とオプションの`label`（提供されている場合、`value`の代わりにプリセット応答として表示されるテキスト）が含まれます。

この例は、プリセット応答の使用方法を示しています：

$code_chatinterface_options

## チャットボット値の直接変更

`gr.ChatInterface`に内蔵されているもの以外の独自イベントで、チャットボットの値を変更したい場合があります。例えば、特定の会話でチャット履歴を事前入力するドロップダウンを作成したり、会話履歴をクリアする別のボタンを追加したりできます。`gr.ChatInterface`はこれらのイベントをサポートしていますが、そのようなイベントで`gr.ChatInterface.chatbot_value`を入力または出力コンポーネントとして使用する必要があります。以下の例では、`gr.Radio`コンポーネントを使用して、特定の会話でチャットボットを事前入力します：

$code_chatinterface_prefill

## APIを介してチャットボットを使用

Gradioチャットインターフェースを構築し、[Hugging Face Spaces](https://hf.space)または他の場所でホスティングした後、シンプルなAPIでクエリできます。APIルートは、ChatInterfaceに渡す関数名になります。したがって、`gr.ChatInterface(respond)`の場合、APIルートは`/respond`です。エンドポイントはユーザーのメッセージを受け取り、応答を返し、内部的にメッセージ履歴を追跡します。

![](https://github.com/gradio-app/gradio/assets/1778297/7b10d6db-6476-4e2e-bebd-ecda802c3b8f)

エンドポイントを使用するには、[Gradio Pythonクライアント](/guides/getting-started-with-the-python-client)または[Gradio JSクライアント](/guides/getting-started-with-the-js-client)を使用する必要があります。または、チャットインターフェースを次のような他のプラットフォームにデプロイできます：

* Slackボット [[チュートリアル]](../guides/creating-a-slack-bot-from-a-gradio-app)
* ウェブサイトウィジェット [[チュートリアル]](../guides/creating-a-website-widget-from-a-gradio-chatbot)

## チャット履歴

ChatInterfaceで永続的なチャット履歴を有効にし、ユーザーが複数の会話を維持し、簡単に切り替えられるようにできます。有効にすると、会話はブラウザのローカルストレージを使用してローカルかつプライベートに保存されます。したがって、ChatInterfaceを[例えばHugging Face Spaces](https://hf.space)にデプロイする場合、各ユーザーには他のユーザーの会話に影響を与えない独自の個別のチャット履歴があります。これは、複数のユーザーが独自のプライベートな会話履歴を維持しながら、同じChatInterfaceに同時に相互作用できることを意味します。

この機能を有効にするには、単に`gr.ChatInterface(save_history=True)`を設定します（次のセクションの例で示されています）。ユーザーはサイドパネルで以前の会話を見て、以前のチャットのいずれかを続行するか、新しいチャットを開始できます。

## ユーザーフィードバックの収集

チャットモデルについてのフィードバックを収集するには、`gr.ChatInterface(flagging_mode="manual")`を設定し、ユーザーはアシスタントの応答に「いいね」または「いいね」を表示できます。フラグ付けされた各応答は、アプリの作業ディレクトリ（`flagging_dir`パラメータで設定可能）のCSVファイルに保存されます。

`flagging_options`パラメータを介してフィードバックオプションを変更することもできます。デフォルトのオプションは「Like」と「Dislike」で、それぞれ「いいね」と「いいね」アイコンとして表示されます。その他のオプションは、専用のフラグアイコンの下に表示されます。この例は、チャット履歴（前のセクションで言及）とユーザーフィードバックの両方が有効なChatInterfaceを示しています：

$code_chatinterface_streaming_echo

この例では、いくつかのフラギングオプションを設定しています：「Like」、「Spam」、「Inappropriate」、「Other」。大文字小文字を区別する文字列「Like」がフラギングオプションの1つであるため、ユーザーは各アシスタントメッセージの隣に「いいね」アイコンを表示します。他の3つのフラギングオプションは、フラグアイコンの下にあるドロップダウンに表示されます。

## 次に何をするか？

`gr.ChatInterface`クラスと、チャットボットUIを素早く作成する方法について学んだ今、以下をお勧めします：

* [次のガイド](../guides/chatinterface-examples)では、人気LLMライブラリとの`gr.ChatInterface`の使用例を示しています。
* 最初から非常にカスタマイズされたチャットアプリケーションを構築したい場合は、[このガイドで議論されている](../guides/creating-a-custom-chatbot-with-blocks)ように、低レベルのBlocks APIを使用して構築できます。
* Gradioチャットインターフェースをデプロイした後、内蔵APIがあるため、他のアプリケーションで簡単に使用できます。[GradioチャットインターフェースをDiscordボットとしてデプロイする方法](../guides/creating-a-discord-bot-from-a-gradio-app)のチュートリアルです。
