# 🚀 GradioアプリからSlackボットを作成する 🚀

Tags: CHAT, DEPLOY, SLACK

GradioアプリをSlackボットとして利用可能にし、Slackワークスペースのユーザーが直接対話できるようにできます。

## 仕組みはどうなっていますか？

Slackボットは、チャンネルで自分をメンションするメッセージをリッスンします。メッセージ（テキストとファイルの両方を含む）を受け取ると、Gradioの内蔵APIを介してGradioアプリに送信します。ボットはAPIから受信した応答で返信します。

GradioのAPIは非常に柔軟であるため、テキスト、画像、オーディオ、ストリーミング、チャット履歴など、多種多様な機能をサポートするSlackボットを非常に簡単に作成できます。

![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/gradio-guides/Screen%20Recording%202024-12-19%20at%203.30.00%E2%80%AFPM.gif)

## 前提条件

* 最新の`gradio`と`slack-bolt`ライブラリをインストールします：

```bash
pip install --upgrade gradio slack-bolt~=1.0
```

* 実行中のGradioアプリを用意します。このアプリはローカルでもHugging Face Spacesでも動作します。この例では、画像と/またはテキストを受け取り、対応するGradioアプリを生成するコードを生成する[Gradio Playground Space](https://huggingface.co/spaces/abidlabs/gradio-playground-bot)を使用します。

これで準備完了です！

### 1. Slackアプリの作成

1. [api.slack.com/apps](https://api.slack.com/apps)にアクセスし、「Create New App」をクリックします。
2. 「From scratch」を選択し、アプリに名前を付けます。
3. アプリを開発したいワークスペースを選択します。
4. 「OAuth & Permissions」で、「Scopes」にスクロールし、次のBot Token Scopesを追加します：
   - `app_mentions:read`
   - `chat:write`
   - `files:read`
   - `files:write`
5. 同じ「OAuth & Permissions」ページで、上にスクロールし、ワークスペースにアプリをインストールするためのボタンをクリックします。
6. 表示される「Bot User OAuth Token」（`xoxb-`で始まる）をメモしてください。後ほど必要になります。
7. メニューバーで「Socket Mode」をクリックします。ページが読み込まれたら、「Enable Socket Mode」にトグルを切り替えます。
8. トークンに名前を付け（例：`socket-token`）、生成されたトークン（`xapp-`で始まる）をコピーしてください。後ほど必要になります。
9. 最後に、メニューバーの「Event Subscription」オプションに移動します。「Enable Events」にトグルを切り替え、`app_mention`ボットイベントに購読します。

### 2. Slackボットの作成

まず、すべてが正しく動作することを確認するために、非常にシンプルなSlackボットを作成しましょう。前のセクションの手順6と8から2つのトークンを貼り付けて、次のPythonコードを`bot.py`というファイルに書き込みます。

```py
from slack_bolt import App
from slack_bolt.adapter.socket_mode import SocketModeHandler

SLACK_BOT_TOKEN = #ここにSlackボットトークンを貼り付け
SLACK_APP_TOKEN = #ここにSlackアプリトークンを貼り付け

app = App(token=SLACK_BOT_TOKEN)

@app.event("app_mention")
def handle_app_mention_events(body, say):
    user_id = body["event"]["user"]
    say(f"こんにちは <@{user_id}>！私をメンションして以下と言いました：{body['event']['text']}")

if __name__ == "__main__":
    handler = SocketModeHandler(app, SLACK_APP_TOKEN)
    handler.start()
```

これが動作すれば、Gradio固有のコードを追加する準備が整いました。[Gradio Python Client](https://www.gradio.app/guides/getting-started-with-the-python-client)を使用して、上記のGradio Playground Spaceにクエリを実行します。以下が更新された`bot.py`ファイルです：

```python
from slack_bolt import App
from slack_bolt.adapter.socket_mode import SocketModeHandler

SLACK_BOT_TOKEN = #ここにSlackボットトークンを貼り付け
SLACK_APP_TOKEN = #ここにSlackアプリトークンを貼り付け

app = App(token=SLACK_BOT_TOKEN)
gradio_client = Client("abidlabs/gradio-playground-bot")

def download_image(url, filename):
    headers = {"Authorization": f"Bearer {SLACK_BOT_TOKEN}"}
    response = httpx.get(url, headers=headers)
    image_path = f"./images/{filename}"
    os.makedirs("./images", exist_ok=True)
    with open(image_path, "wb") as f:
        f.write(response.content)
    return image_path

def slackify_message(message):   
    # マークダウンリンクをSlack形式に置き換え、トリプルバックティック後のコード言語指定子を削除
    pattern = r'\[(.*?)\]\((.*?)\)'
    cleaned = re.sub(pattern, r'<\2|\1>', message)
    cleaned = re.sub(r'```\w+\n', '```', cleaned)
    return cleaned.strip()

@app.event("app_mention")
def handle_app_mention_events(body, say):
    # ボットのメンションを除くメッセージ内容を抽出
    text = body["event"]["text"]
    bot_user_id = body["authorizations"][0]["user_id"]
    clean_message = text.replace(f"<@{bot_user_id}>", "").strip()
    
    # 画像が存在する場合は処理
    files = []
    if "files" in body["event"]:
        for file in body["event"]["files"]:
            if file["filetype"] in ["png", "jpg", "jpeg", "gif", "webp"]:
                image_path = download_image(file["url_private_download"], file["name"])
                files.append(handle_file(image_path))
                break
    
    # Gradioに送信し、応答をSlackに返信
    for response in gradio_client.submit(
        message={"text": clean_message, "files": files},
    ):
        cleaned_response = slackify_message(response[-1])
        say(cleaned_response)

if __name__ == "__main__":
    handler = SocketModeHandler(app, SLACK_APP_TOKEN)
    handler.start()
```

### 3. ボットをSlackワークスペースに追加

これで、新しいチャンネルを作成するか、Slackワークスペース内でボットを使用したい既存のチャンネルに移動します。Slackサイドバーの「Channels」隣の「+」ボタンをクリックし、指示に従って新しいチャンネルを作成します。

最後に、ボットをチャンネルに招待します：
1. 新しいチャンネルで、`/invite @YourBotName`と入力します。
2. ドロップダウンからボットを選択します。
3. 「Invite to Channel」をクリックします。

### 4. これで完了です！

これで、ボットがいるチャンネルのいずれかでボットをメンションでき、オプションで画像を添付し、生成されたGradioアプリコードで応答できます！

ボットは以下のことをします：
1. メンションをリッスン
2. 添付された画像を処理
3. テキストと画像をGradioアプリに送信
4. 応答をSlackチャンネルにストリーミング

これは基本的な例です - ファイルのより多くのタイプを処理したり、エラーハンドリングを追加したり、異なるGradioアプリと統合したりして拡張できます！

![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/gradio-guides/Screen%20Recording%202024-12-19%20at%203.30.00%E2%80%AFPM.gif)

GradioアプリからSlackボットを構築した場合、Xで共有し、[Gradioアカウント](https://x.com/Gradio)をタグ付けしてください。支援できるように喜んでお手伝いします！
