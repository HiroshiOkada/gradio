# チャットボット固有のイベント

Tags: LLM, CHAT

ユーザーは、現代のチャットボットUIで個々のチャットメッセージと簡単に操作できることを期待します。例えば、ユーザーはメッセージ生成を再試行したり、メッセージを元に戻したり、いいね/いいねしないボタンをクリックして生成されたメッセージに投票したい場合があります。

幸い、Gradio Chatbotは`retry`、`.undo`、`.like`、`.clear`などのいくつかのイベントを公開しており、アプリケーションにこの機能を組み込むことができます。アプリケーション開発者として、これらのイベントのいずれかに関数をアタッチすることで、ユーザーがメッセージと対話したときに任意のPython関数を実行することができます。

このデモでは、これらのイベントを実装するUIを構築します。完成したデモはHugging Faceスペースで以下で確認できます：

$demo_chatbot_retry_undo_like

ヒント：`gr.ChatInterface`は自動的に`retry`と`.undo`イベントを使用するため、完全に動作するアプリケーションを迅速に取得するには、そこから始めるのが最適です。

## UI

まず、これらのイベントを処理せずにUIを構築し、そこから構築していきます。
APIキーを設定せずに始めるために、Hugging Face InferenceClientを使用します。

これがアプリケーションの最初のドラフトです：

```python
from huggingface_hub import InferenceClient
import gradio as gr

client = InferenceClient()

def respond(
    prompt: str,
    history,
):
    if not history:
        history = [{"role": "system", "content": "あなたはフレンドリーなチャットボットです"}]
    history.append({"role": "user", "content": prompt})

    yield history

    response = {"role": "assistant", "content": ""}
    for message in client.chat_completion( # type: ignore
        history,
        temperature=0.95,
        top_p=0.9,
        max_tokens=512,
        stream=True,
        model="openai/gpt-oss-20b"
    ):
        response["content"] += message.choices[0].delta.content or "" if message.choices else ""
        yield history + [response]


with gr.Blocks() as demo:
    gr.Markdown("# GPT-OSS 20b とチャット 🤗")
    chatbot = gr.Chatbot(
        label="エージェント",
        avatar_images=(
            None,
            "https://em-content.zobj.net/source/twitter/376/hugging-face_1f917.png",
        ),
    )
    prompt = gr.Textbox(max_lines=1, label="チャットメッセージ")
    prompt.submit(respond, [prompt, chatbot], [chatbot])
    prompt.submit(lambda: "", None, [prompt])

if __name__ == "__main__":
    demo.launch()
```

## 元に戻すイベント

元に戻すイベントは、テキストボックスに前のユーザーメッセージを入力し、すべての後続のアシスタント応答も削除します。

最後のユーザーメッセージのインデックスを知るために、次のようにイベントハンドラ関数に`gr.UndoData`を渡すことができます：

```python
def handle_undo(history, undo_data: gr.UndoData):
    return history[:undo_data.index], history[undo_data.index]['content'][0]["text"]
```

その後、この関数を`undo`イベントに渡します！

```python
    chatbot.undo(handle_undo, chatbot, [chatbot, prompt])
```

すべてのボットの応答に、元に戻すアイコンが表示されるようになりました -

![undo_event](https://github.com/user-attachments/assets/180b5302-bc4a-4c3e-903c-f14ec2adcaa6)

ヒント：`undo_data.value`を使用してユーザーメッセージの内容にもアクセスできます。

## 再試行イベント

再試行イベントは同様に動作します。`gr.RetryData`を使用して、前のユーザーメッセージのインデックスを取得し、履歴からその後続メッセージをすべて削除します。その後、`respond`関数を使用して新しい応答を生成します。`gr.RetryData`の`value`プロパティを介して前のプロンプトを取得することもできます。

```python
def handle_retry(history, retry_data: gr.RetryData):
    new_history = history[:retry_data.index]
    previous_prompt = history[retry_data.index]['content'][0]["text"]
    yield from respond(previous_prompt, new_history)
...

chatbot.retry(handle_retry, chatbot, chatbot)
```

ボットメッセージに「再試行」アイコンが表示されるようになりました -

![retry_event](https://github.com/user-attachments/assets/cec386a7-c4cd-4fb3-a2d7-78fd806ceac6)

ヒント：Hugging Face推論APIは応答をキャッシュするため、このデモでは再試行ボタンは新しい応答を生成しません。

## いいねイベント

もうパターンにお気づきでしょう！
メッセージにいいねできるように、チャットボットに`.like`イベントを追加します。
`gr.LikeData`オブジェクトを受け取る関数を渡します。
この場合、いいね/いいねしないされたメッセージを印刷するだけです。

```python
def handle_like(data: gr.LikeData):
    if data.liked:
        print("この応答にいいねしました：", data.value)
    else:
        print("この応答にいいねしないしました：", data.value)

chatbot.like(handle_like, None, None)
```

## 編集イベント

イベントリスナーの考え方は同じです！`gr.Chatbot(editable=True)`で、ユーザーの編集をキャプチャできます。`gr.EditData`オブジェクトは、編集されたメッセージのインデックスとメッセージの新しいテキストを示します。以下では、このオブジェクトを使用して履歴を編集し、その後続メッセージを削除します。

```python
def handle_edit(history, edit_data: gr.EditData):
    new_history = history[:edit_data.index]
    new_history[-1]['content'] = [{"text": edit_data.value, "type": "text"}]
    return new_history

...

chatbot.edit(handle_edit, chatbot, chatbot)
```

## クリアイベント

ボーナスとして、すべてのメッセージをクリアするためにクリアアイコンをクリックしたときにトリガーされる`.clear()`イベントもカバーします。開発者として、このアイコンがクリックされたときに発生する必要がある追加イベントをアタッチできます。例えば、追加のチャットボット状態をクリアする場合：

```python
from uuid import uuid4
import gradio as gr


def clear():
    print("クリアされたUUID")
    return uuid4()


def chat_fn(user_input, history, uuid):
    return f"{user_input} with uuid {uuid}"


with gr.Blocks() as demo:
    uuid_state = gr.State(
        uuid4
    )
    chatbot = gr.Chatbot()
    chatbot.clear(clear, outputs=[uuid_state])

    gr.ChatInterface(
        chat_fn,
        additional_inputs=[uuid_state],
        chatbot=chatbot,
    )

demo.launch()
```

この例では、`chatbot.clear`イベントにバインドされた`clear`関数は、ゴミ箱アイコンを介してチャット履歴がクリアされたときに、セッション状態に新しいUUIDを返します。これは、セッション状態に保存されたUUIDを参照する`chat_fn`関数で確認できます。

この例は、カスタムの`gr.Chatbot`オブジェクトを渡すことで、これらのイベントを`gr.ChatInterface`で使用できることも示しています。

## 結論

これですべてです！チャットボットの再試行、元に戻す、いいね、クリアイベントを実装する方法がわかりました。
