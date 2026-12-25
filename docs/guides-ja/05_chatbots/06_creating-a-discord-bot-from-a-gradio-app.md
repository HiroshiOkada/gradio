# 🚀 GradioでDiscordボットを作成する 🚀

Tags: CHAT, DEPLOY, DISCORD

GradioアプリをDiscordボットとして利用可能にし、Discordサーバーのユーザーが直接対話できるようにできます。

## 仕組みはどうなっていますか？

Discordボットは、チャンネルで自分をメンションするメッセージをリッスンします。メッセージ（テキストとファイルの両方を含む）を受け取ると、Gradioの内蔵APIを介してGradioアプリに送信します。ボットはAPIから受信した応答で返信します。

GradioのAPIは非常に柔軟であるため、テキスト、画像、オーディオ、ストリーミング、チャット履歴など、多種多様な機能をサポートするDiscordボットを非常に簡単に作成できます。

![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/gradio-guides/Screen%20Recording%202024-12-18%20at%204.26.55%E2%80%AFPM.gif)

## 前提条件

* 最新の`gradio`と`discord.py`ライブラリをインストールします：

```
pip install --upgrade gradio discord.py~=2.0
```

* 実行中のGradioアプリを用意します。このアプリはローカルでもHugging Face Spacesでも動作します。この例では、画像と/またはテキストを受け取り、対応するGradioアプリを生成するコードを生成する[Gradio Playground Space](https://huggingface.co/spaces/abidlabs/gradio-playground-bot)を使用します。

これで準備完了です！

### 1. Discordアプリケーションの作成

まず、[Discordアプリダッシュボード](https://discord.com/developers/applications)にアクセスします。「New Application」ボタンを探してクリックします。アプリケーションに名前を付け、次に「Create」をクリックします。

![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/gradio-guides/discord-4.png)

表示される画面で、アプリケーションの基本的な情報が表示されます。Settingsセクションで、「Bot」オプションをクリックします。必要であればボットのユーザー名を更新できます。

次に「Reset Token」ボタンをクリックします。新しいトークンが生成されます。コピーして、次のステップで必要になります。

下にスクロールして「Privileged Gateway Intents」というセクションに移動します。ボットには正常に動作するために特定の権限が必要です。このチュートリアルでは、「Message Content Intent」のみを使用するため、トグルをクリックしてこのインテントを有効にします。変更を保存します。

![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/gradio-guides/discord-3.png)

### 2. Discordボットの作成

まず、すべてが正しく動作することを確認するために、非常にシンプルなDiscordボットを作成しましょう。次のPythonコードを`bot.py`というファイルに書き、前のステップからDiscordボットトークンを貼り付けます：

```python
# bot.py
import discord

TOKEN = #ここにDiscordボットトークンを貼り付け

client = discord.Client()

@client.event
async def on_ready():
    print(f'{client.user} has connected to Discord!')

client.run(TOKEN)
```

これで、このファイルを実行します：`python bot.py`。以下のようなメッセージを印刷して実行するはずです：

```text
We have logged in as GradioPlaygroundBot#1451
```

これが動作すれば、Gradio固有のコードを追加する準備が整いました。[Gradio Python Client](https://www.gradio.app/guides/getting-started-with-the-python-client)を使用して、上記のGradio Playground Spaceにクエリを実行します。以下が更新された`bot.py`ファイルです：

```python
import discord
from gradio_client import Client, handle_file
import httpx
import os

TOKEN = #ここにDiscordボットトークンを貼り付け

intents = discord.Intents.default()
intents.message_content = True

client = discord.Client(intents=intents)
gradio_client = Client("abidlabs/gradio-playground-bot")

def download_image(attachment):
    response = httpx.get(attachment.url)
    image_path = f"./images/{attachment.filename}"
    os.makedirs("./images", exist_ok=True)
    with open(image_path, "wb") as f:
        f.write(response.content)
    return image_path

@client.event
async def on_ready():
    print(f'We have logged in as {client.user}')

@client.event
async def on_message(message):
    # ボット自体からのメッセージは無視
    if message.author == client.user:
        return

    # メッセージにボットがメンションされているか確認し、返信
    if client.user in message.mentions:
        # ボットのメンションを除くメッセージ内容を抽出
        clean_message = message.content.replace(f"<@{client.user.id}>", "").strip()

        # 画像を処理（最初の画像のみ使用）
        files = []
        if message.attachments:
            for attachment in message.attachments:
                if any(attachment.filename.lower().endswith(ext) for ext in ['png', 'jpg', 'jpeg', 'gif', 'webp']):
                    image_path = download_image(attachment)
                    files.append(handle_file(image_path))
                    break
        
        # 応答をチャンネルにストリーミング
        for response in gradio_client.submit(
            message={"text": clean_message, "files": files},
        ):
            await message.channel.send(response[-1])

client.run(TOKEN)
```

### 3. ボットをDiscordサーバーに追加

これで、サーバーにボットをインストールする準備が整いました。[Discordアプリダッシュボード](https://discord.com/developers/applications)に戻ります。Settingsセクションで、「OAuth2」オプションをクリックします。「OAuth2 URL Generator」ボックスにスクロールし、「bot」チェックボックスを選択します：

![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/gradio-guides/discord-2.png)

次に、下にポップアップする「Bot Permissions」ボックスで、次の権限を有効にします：

![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/gradio-guides/discord-1.png)

下に生成されたURLをコピーします。以下のようなものになります：

```text
https://discord.com/oauth2/authorize?client_id=1319011745452265575&permissions=377957238784&integration_type=0&scope=bot
```

ブラウザに貼り付けると、管理しているDiscordサーバーのいずれかにDiscordボットを追加できるようになります。

### 4. これで完了です！

これで、Discordサーバーのあらゆるチャンネルでボットをメンションでき、オプションで画像を添付し、生成されたGradioアプリコードで応答できます！

ボットは以下のことをします：
1. メンションをリッスン
2. 添付された画像を処理
3. テキストと画像をGradioアプリに送信
4. 応答をDiscordチャンネルにストリーミング

これは基本的な例です - ファイルのより多くのタイプを処理したり、エラーハンドリングを追加したり、異なるGradioアプリと統合したりして拡張できます。

![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/gradio-guides/Screen%20Recording%202024-12-18%20at%204.26.55%E2%80%AFPM.gif)

GradioアプリからDiscordボットを構築した場合、Xで共有し、[Gradioアカウント](https://x.com/Gradio)をタグ付けしてください。支援できるように喜んでお手伝いします！
