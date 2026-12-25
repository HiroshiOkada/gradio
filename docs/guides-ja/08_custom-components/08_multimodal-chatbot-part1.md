# カスタムマルチモーダルチャットボットの構築 - パート1

これは2部シリーズの最初の部分で、カスタムマルチモーダルチャットボットコンポーネントを構築します。
パート1では、Gradioチャットボットコンポーネントを変更して、同じメッセージ内でテキストとメディアファイル（ビデオ、オーディオ、画像）を表示します。
パート2では、マルチモーダルメッセージ（テキストとメディアファイル）をチャットボットに送信できるカスタムTextboxコンポーネントを構築します。

この投稿の著者がチャットボットコンポーネントを実装する様子を、以下のYouTube動画でご覧になれます！

<iframe width="560" height="315" src="https://www.youtube.com/embed/IVJkOHTBPn0?si=bs-sBv43X-RVA8ly" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>

以下は、マルチモーダルチャットボットコンポーネントがどのように見えるかのプレビューです：

![マルチモーダルチャットボット](https://gradio-builds.s3.amazonaws.com/assets/MultimodalChatbot.png)

## パート1 - プロジェクトの作成

このデモでは、既存のGradio `Chatbot`コンポーネントを変更して、同じメッセージ内でテキストとメディアファイルを表示します。
`Chatbot`コンポーネントのソースコードからテンプレート化して、新しいカスタムコンポーネントディレクトリを作成しましょう。

```bash
gradio cc create MultimodalChatbot --template Chatbot
```

準備完了です！

ヒント：`pyproject.toml`ファイルの`Author`キーを変更してください。

## パート2a - バックエンドのdata_model

お気に入りのコードエディタで`multimodalchatbot.py`ファイルを開き、コンポーネントのバックエンドを変更し始めましょう。

最初に行うことは、コンポーネントの`data_model`を作成することです。
`data_model`は、UIを実行しているJavaScriptクライアントに送信し、Pythonコンポーネントが受け取るデータ形式です。
`data_model`については[バックエンドガイド](./backend)で詳しく読むことができます。

当コンポーネントの場合、各チャットボットメッセージは2つのキーで構成されます：テキストメッセージを表示する`text`キーと、テキストの下に表示されるオプションのメディアファイルのリストです。

`gradio.data_classes`から`FileData`および`GradioModel`クラスをインポートし、既存の`ChatbotData`クラスを以下のように変更します：

```python
class FileMessage(GradioModel):
    file: FileData
    alt_text: Optional[str] = None


class MultimodalMessage(GradioModel):
    text: Optional[str] = None
    files: Optional[List[FileMessage]] = None


class ChatbotData(GradioRootModel):
    root: List[Tuple[Optional[MultimodalMessage], Optional[MultimodalMessage]]]


class MultimodalChatbot(Component):
    ...
    data_model = ChatbotData
```

ヒント：`data_model`は`Pydantic V2`を使用して実装されています。ドキュメントは[こちら](https://docs.pydantic.dev/latest/)をご覧ください。

最も困難な部分は既に完了しました！

## パート2b - preprocessおよびpostprocessメソッド

`preprocess`メソッドについては、シンプルに保ち、このコンポーネントを入力として使用するPython関数に`MultimodalMessage`のリストを渡します。
これにより、当コンポーネントのユーザーは`.text`および`.files`属性でチャットボットデータにアクセスできます。
これは実装で変更できる設計選択です！
`ChatbotData`の`root`プロパティを使用して、メッセージのリストを以下のように返すことができます：

```python
def preprocess(
    self,
    payload: ChatbotData | None,
) -> List[MultimodalMessage] | None:
    if payload is None:
        return payload
    return payload.root
```

ヒント：[主要コンセプトガイド](./key-component-concepts)で`preprocess`および`postprocess`メソッドの理由について学んでください

`postprocess`メソッドでは、Python関数から返される各メッセージを`MultimodalMessage`クラスに強制します。
また、`text`フィールドのインデントをクリーンアップして、フロントエンドで適切にマークダウンとして表示できるようにします。

`postprocess`メソッドをそのままにしておき、`_postprocess_chat_messages`を変更できます

```python
def _postprocess_chat_messages(
    self, chat_message: MultimodalMessage | dict | None
) -> MultimodalMessage | None:
    if chat_message is None:
        return None
    if isinstance(chat_message, dict):
        chat_message = MultimodalMessage(**chat_message)
    chat_message.text = inspect.cleandoc(chat_message.text or "")
    for file_ in chat_message.files:
        file_.file.mime_type = client_utils.get_mimetype(file_.file.path)
    return chat_message
```

バックエンドコードを締めくくる前に、`example_value`および`example_payload`メソッドを変更して、`ChatbotData`の有効な辞書表現を返しましょう：

```python
def example_value(self) -> Any:
    return [[{"text": "こんにちは！", "files": []}, None]]

def example_payload(self) -> Any:
    return [[{"text": "こんにちは！", "files": []}, None]]
```

おめでとうございます - バックエンドは完了です！

## パート3a - Index.svelteファイル

`Chatbot`コンポーネントのフロントエンドは2つの部分に分かれています - `Index.svelte`ファイルと`shared/Chatbot.svelte`ファイルです。
`Index.svelte`ファイルはサーバーから受信したデータにいくつかの処理を適用し、会話を`shared/Chatbot.svelte`ファイルにレンダリングを委ねます。
まず、バックエンドが返す新しいデータ型に処理を適用するように`Index.svelte`ファイルを変更します。

カスタム型をPythonの`data_model`からTypeScriptに持ってきました始めましょう。
`frontend/shared/utils.ts`を開き、ファイルの先頭に次の型定義を追加します：

```ts
export type FileMessage = {
	file: FileData;
	alt_text?: string;
};


export type MultimodalMessage = {
	text: string;
	files?: FileMessage[];
}
```

今、`Index.svelte`でそれらをインポートし、`value`および`_value`の型注釈を変更します。

```ts
import type { FileMessage, MultimodalMessage } from "./shared/utils";

export let value: [
    MultimodalMessage | null,
    MultimodalMessage | null
][] = [];

let _value: [
    MultimodalMessage | null,
    MultimodalMessage | null
][];
```

各メッセージを正規化して、各ファイルがコンテンツをフェッチするための適切なURLを持っていることを確認する必要があります。
また、`text`キーに埋め込まれたファイルリンクもフォーマットする必要があります。
`process_message`ユーティリティ関数を追加し、`value`が変更されるたびに適用しましょう。

```ts
function process_message(msg: MultimodalMessage | null): MultimodalMessage | null {
    if (msg === null) {
        return msg;
    }
    msg.text = redirect_src_url(msg.text);
    msg.files = msg.files.map(normalize_messages);
    return msg;
}

$: _value = value
    ? value.map(([user_msg, bot_msg]) => [
            process_message(user_msg),
            process_message(bot_msg)
        ])
    : [];
```

## パート3b - Chatbot.svelteファイル

`Index.svelte`ファイルと同様に始め、まず型注釈を変更します。
`<script>`セクションの先頭で`MultimodalMessage`をインポートし、それを使用して`value`および`old_value`変数を型付けします。

```ts
import type { MultimodalMessage } from "./utils";

export let value:
    | [
            MultimodalMessage | null,
            MultimodalMessage | null
        ][]
    | null;
let old_value:
    | [
            MultimodalMessage | null,
            MultimodalMessage | null
        ][]
    | null = null;
```

`handle_select`および`handle_like`関数も変更する必要があります：

```ts
function handle_select(
    i: number,
    j: number,
    message: MultimodalMessage | null
): void {
    dispatch("select", {
        index: [i, j],
        value: message
    });
}

function handle_like(
    i: number,
    j: number,
    message: MultimodalMessage | null,
    liked: boolean
): void {
    dispatch("like", {
        index: [i, j],
        value: message,
        liked: liked
    });
}
```

今、楽しい部分、同じメッセージ内でテキストとファイルを表示！

メッセージのタイプに応じて、ファイルまたはマークダウンメッセージを表示するかどうかを決定する次のようなコードが表示されるはずです：

```svelte
{#if typeof message === "string"}
    <Markdown
        {message}
        {latex_delimiters}
        {sanitize_html}
        {render_markdown}
        {line_breaks}
        on:load={scroll}
    />
{:else if message !== null && message.file?.mime_type?.includes("audio")}
    <audio
        data-testid="chatbot-audio"
        controls
        preload="metadata"
        ...
```

このコードを修正して、常にテキストメッセージを表示し、ファイルループを回して存在するすべてのファイルを表示します：

```svelte
<Markdown
    message={message.text}
    {latex_delimiters}
    {sanitize_html}
    {render_markdown}
    {line_breaks}
    on:load={scroll}
/>
{#each message.files as file, k}
    {#if file !== null && file.file.mime_type?.includes("audio")}
        <audio
            data-testid="chatbot-audio"
            controls
            preload="metadata"
            src={file.file?.url}
            title={file.alt_text}
            on:play
            on:pause
            on:ended
        />
    {:else if message !== null && file.file?.mime_type?.includes("video")}
        <video
            data-testid="chatbot-video"
            controls
            src={file.file?.url}
            title={file.alt_text}
            preload="auto"
            on:play
            on:pause
            on:ended
        >
            <track kind="captions" />
        </video>
    {:else if message !== null && file.file?.mime_type?.includes("image")}
        <img
            data-testid="chatbot-image"
            src={file.file?.url}
            alt={file.alt_text}
        />
    {:else if message !== null && file.file?.url !== null}
        <a
            data-testid="chatbot-file"
            href={file.file?.url}
            target="_blank"
            download={window.__is_colab__
                ? null
                : file.file?.orig_name || file.file?.path}
        >
            {file.file?.orig_name || file.file?.path}
        </a>
    {:else if pending_message && j === 1}
        <Pending {layout} />
    {/if}
{/each}
```

できました！🎉

## パート4 - デモ

このチュートリアルでは、デモをシンプルに保ち、仮のユーザーとボットの間の静的な会話を表示するだけです。
このデモは、ユーザーとボットの両方がファイルを交換する方法を示します。
このチュートリアルシリーズのパート2では、完全に機能的なチャットボットデモを構築します！

デモコードは以下のようになります：

```python
import gradio as gr
from gradio_multimodalchatbot import MultimodalChatbot
from gradio.data_classes import FileData

user_msg1 = {"text": "こんにちは、この画像は何ですか？",
             "files": [{"file": FileData(path="https://gradio-builds.s3.amazonaws.com/diffusion_image/cute_dog.jpg")}]
             }
bot_msg1 = {"text": "とてもかわいい犬ですね",
            "files": []}

user_msg2 = {"text": "このオーディオクリップを説明してください。",
             "files": [{"file": FileData(path="cantina.wav")}]
             }
bot_msg2 = {"text": "スターウォーズのカンタナソングですね",
            "files": []}

user_msg3 = {"text": "ビデオクリップをください。",
             "files": []
             }
bot_msg3 = {"text": "世界のビデオクリップがあります",
            "files": [{"file": FileData(path="world.mp4")},
                      {"file": FileData(path="cantina.wav")}]
              }

conversation = [[user_msg1, bot_msg1], [user_msg2, bot_msg2], [user_msg3, bot_msg3]]

with gr.Blocks() as demo:
    MultimodalChatbot(value=conversation, height=800)


demo.launch()
```

ヒント：ファイルパスをマシン上のファイルに対応するように変更してください。また、開発モードで実行している場合は、ファイルがカスタムコンポーネントディレクトリのトップレベルにあることを確認してください。

## パート5 - デプロイと結論

`gradio cc build`および`gradio cc deploy`でデモをビルドしてデプロイしましょう！

[HuggingFace Spaces](https://huggingface.co/spaces/freddyaboulton/gradio_multimodalchatbot)にデプロイされたコンポーネントを確認できます。すべてのソースコードは[こちら](https://huggingface.co/spaces/freddyaboulton/gradio_multimodalchatbot/tree/main/src)で利用可能です。

このシリーズの次回でお会いしましょう！
