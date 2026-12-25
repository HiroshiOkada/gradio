# Gradio Blocksによるカスタムチャットボットの作成方法

Tags: NLP, TEXT, CHAT
関連スペース: https://huggingface.co/spaces/gradio/chatbot_streaming, https://huggingface.co/spaces/gradio/chatbot_examples,

## はじめに

**重要**: 始める際は、チャットボットを作成するための`gr.ChatInterface`の使用をお勧めします。これは、美しくチャットボットアプリケーションを高速に作成可能にする高レベル抽象化で、往々にして1行のコードで実現できます。[こちらで詳しく読む](/guides/creating-a-chatbot-fast)。

このチュートリアルでは、Gradioの低レベルBlocks APIを使用してチャットボットUIをゼロから作成する方法を示します。これにより、チャットボットUIを完全に制御できます。まずはテキストを表示するシンプルなチャットボット、次にテキスト応答をストリーミングする2つ目のチャットボットを作成し、最後にメディアファイルも処理できるチャットボットを作成します。作成するチャットボットインターフェースは以下のようになります：

$demo_chatbot_streaming

**前提条件**: `gradio.Blocks`クラスを使用してチャットボットのデモを構築します。まだお馴染みでない場合は、[Blocksのガイド](https://gradio.app/blocks-and-event-listeners)を最初にお読みください。また、必ず**最新バージョン**のGradioを使用していることを確認してください：`pip install --upgrade gradio`。

## シンプルなチャットボットデモ

まず、上記のシンプルなデモを再現しましょう。お分かりの通り、ボットはランダムに「こんにちは」、「今日は素晴らしい日ですね」、「とてもお腹がすきました」のいずれかに応答します。以下がGradioでこれを作成するコードです：

$code_chatbot_simple

ここには3つのGradioコンポーネントがあります：

- `Chatbot`：その値は、ユーザーとボット間の応答ペアのリストとして、会話の履歴全体を格納します。
- `Textbox`：ユーザーがメッセージを入力し、Enter/送信を押してチャットボットの応答をトリガーします。
- `ClearButton`：TextboxとChatbotの履歴全体をクリアするボタン。

単一の関数`respond()`があります。これはチャットボットの履歴全体を受け取り、ランダムなメッセージを追加し、1秒待ってから更新されたチャット履歴を返します。`respond()`関数は、応答を返す際にTextboxもクリアします。

もちろん、実際の運用では、`respond()`を独自のより複雑な関数に置き換えます。これは、事前学習済みモデルやAPIを呼び出して応答を生成する可能性があります。

$demo_chatbot_simple

ヒント: IDEでのより良い型ヒントと自動補完のために、`gr.ChatMessage`データクラスを使用できます：

```python
from gradio import ChatMessage

def chat_function(message, history):
    history.append(ChatMessage(role="user", content=message))
    history.append(ChatMessage(role="assistant", content="こんにちは、どのようにお手伝いできますか？"))
    return history
```

## チャットボットにストリーミングを追加

チャットボットのユーザー体験を向上させるいくつかの方法があります。まず、メッセージが生成されるまでユーザーが待つ必要がないように、応答をストリーミングできます。次に、チャットボットの応答が生成されている間に、ユーザーメッセージを即座にチャット履歴に表示させることもできます。それを実現するためのコードは以下の通りです：

$code_chatbot_streaming

ユーザーがメッセージを送信すると、`.then()`で2つのイベントを**チェーン**するようになりました：

1. 最初のメソッド`user()`は、チャットボットにユーザーメッセージを追加し、入力フィールドをクリアします。これを即座に実行したいので、キューが有効だった場合でもスキップする`queue=False`を設定します。チャットボットの履歴には`{"role": "user", "content": user_message}`が追加されます。

2. 2番目のメソッド`bot()`は、ボットの応答でチャット履歴を更新します。最後に、1文字ずつメッセージを構築し、構築されながら中間出力を`yield`します。Gradioは、`yield`キーワードを含む関数を自動的に[ストリーミング出力インターフェース](/guides/key-features/#iterative-outputs)に変換します。

もちろん、実際の運用では、`bot()`を独自のより複雑な関数に置き換えます。これは、事前学習済みモデルやAPIを呼び出して応答を生成する可能性があります。

## マークダウン、画像、オーディオ、ビデオの追加

`gr.Chatbot`コンポーネントは、太字、斜体、コードなどのマークダウンのサブセットをサポートしています。例えば、** That's cool! **のように太字の応答をユーザーメッセージに行う関数を以下のように記述できます：

```py
def bot(history):
    response = {"role": "assistant", "content": "**クールですね！**"}
    history.append(response)
    return history
```

さらに、画像、オーディオ、ビデオなどのメディアファイルも処理できます。`MultimodalTextbox`コンポーネントを使用して、あらゆるタイプのメディアファイルをチャットボットに簡単にアップロードできます。`sources`パラメータを渡して`MultimodalTextbox`をさらにカスタマイズできます。これは有効にするソースのリストです。メディアファイルを渡すには、ローカルファイルを指す`path`キーと`alt_text`キーを含む辞書を渡す必要があります。`alt_text`はオプションなので、単一の要素`{"path": "filepath"}`を持つタプルだけを渡すこともできます：

```python
def add_message(history, message):
    for x in message["files"]:
        history.append({"role": "user", "content": {"path": x}})
    if message["text"] is not None:
        history.append({"role": "user", "content": message["text"]})
    return history, gr.MultimodalTextbox(value=None, interactive=False, file_types=["image"], sources=["upload", "microphone"])
```

これを組み合わせることで、テキストとメディアファイルを送信するためのマルチモーダルテキストボックスを持つ_マルチモーダル_チャットボットを作成できます。残りのコードは以前とほとんど同じです：

$code_chatbot_multimodal
$demo_chatbot_multimodal

これで完了です！これがチャットボットモデルのインターフェースを構築するために必要な全コードです。最後に、他に何が可能かを示すために、Spacesで実行されているチャットボットへのいくつかのリンクでガイドを締めくくります：

- [gradio/chatbot_streaming](https://huggingface.co/spaces/gradio/chatbot_streaming)：`gr.Chatbot`とBlocksで構築されたストリーミングチャットボットデモ。
- [gradio/chatbot_examples](https://huggingface.co/spaces/gradio/chatbot_examples)：新しい訪問者に会話を開始するために使用できるマルチモーダル例のリストを提示するチャットボット。
