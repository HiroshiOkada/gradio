# 🚀 Gradioでウェブサイトチャットウィジェットを作成する 🚀

Tags: CHAT, DEPLOY, WEB

Gradio Chatbotを、Intercomのような一般的なカスタマーサービスウィジェットと同様に、ウェブサイトの埋め込みチャットウィジェットとして利用可能にできます。これは特に以下に有用です：

- ドキュメントページにAI支援を追加
- ポートフォリオや製品ウェブサイトでインタラクティブなヘルプを提供
- Gradioアプリのカスタムチャットボットインターフェースを作成

![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/gradio-guides/Screen%20Recording%202024-12-19%20at%203.32.46%E2%80%AFPM.gif)

## 仕組みはどうなっていますか？

チャットウィジェットは、ウェブサイトの隅に小さなボタンとして表示されます。クリックすると、JavaScript Client APIを介してGradioアプリと通信するチャットインターフェースが開きます。ユーザーはウィジェット内で直接質問し、応答を受け取ることができます。

## 前提条件

* 実行中のGradioアプリ（ローカルまたはHugging Face Spaces）。この例では、自然言語の説明に基づいてGradioアプリのコードの生成を支援する[Gradio Playground Space](https://huggingface.co/spaces/abidlabs/gradio-playground-bot)を使用します。

### 1. チャットウィジェットの作成とスタイル設定

まず、HTMLとCSSをウェブサイトに追加します：

```html
<div id="chat-widget" class="chat-widget">
    <button id="chat-toggle" class="chat-toggle">💬</button>
    <div id="chat-container" class="chat-container hidden">
        <div id="chat-header">
            <h3>Gradioアシスタント</h3>
            <button id="close-chat">×</button>
        </div>
        <div id="chat-messages"></div>
        <div id="chat-input-area">
            <input type="text" id="chat-input" placeholder="質問を入力...">
            <button id="send-message">送信</button>
        </div>
    </div>
</div>

<style>
.chat-widget {
    position: fixed;
    bottom: 20px;
    right: 20px;
    z-index: 1000;
}

.chat-toggle {
    width: 50px;
    height: 50px;
    border-radius: 50%;
    background: #007bff;
    border: none;
    color: white;
    font-size: 24px;
    cursor: pointer;
}

.chat-container {
    position: fixed;
    bottom: 80px;
    right: 20px;
    width: 300px;
    height: 400px;
    background: white;
    border-radius: 10px;
    box-shadow: 0 0 10px rgba(0,0,0,0.1);
    display: flex;
    flex-direction: column;
}

.chat-container.hidden {
    display: none;
}

#chat-header {
    padding: 10px;
    background: #007bff;
    color: white;
    border-radius: 10px 10px 0 0;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

#chat-messages {
    flex-grow: 1;
    overflow-y: auto;
    padding: 10px;
}

#chat-input-area {
    padding: 10px;
    border-top: 1px solid #eee;
    display: flex;
}

#chat-input {
    flex-grow: 1;
    padding: 8px;
    border: 1px solid #ddd;
    border-radius: 4px;
    margin-right: 8px;
}

.message {
    margin: 8px 0;
    padding: 8px;
    border-radius: 4px;
}

.user-message {
    background: #e9ecef;
    margin-left: 20px;
}

.bot-message {
    background: #f8f9fa;
    margin-right: 20px;
}
</style>
```

### 2. JavaScriptの追加

次に、以下のJavaScriptコード（Gradio JavaScript Clientを使用してSpaceに接続）を、ウェブサイトの`<head>`セクションに含めることで追加します：

```html
<script type="module">
    import { Client } from "https://cdn.jsdelivr.net/npm/@gradio/client/dist/index.min.js";
    
    async function initChatWidget() {
        const client = await Client.connect("https://abidlabs-gradio-playground-bot.hf.space");
        
        const chatToggle = document.getElementById('chat-toggle');
        const chatContainer = document.getElementById('chat-container');
        const closeChat = document.getElementById('close-chat');
        const chatInput = document.getElementById('chat-input');
        const sendButton = document.getElementById('send-message');
        const messagesContainer = document.getElementById('chat-messages');
    
        chatToggle.addEventListener('click', () => {
            chatContainer.classList.remove('hidden');
        });
    
        closeChat.addEventListener('click', () => {
            chatContainer.classList.add('hidden');
        });
    
        async function sendMessage() {
            const userMessage = chatInput.value.trim();
            if (!userMessage) return;

            appendMessage(userMessage, 'user');
            chatInput.value = '';

            try {
                const result = await client.predict("/chat", {
                    message: {"text": userMessage, "files": []}
                });
                const message = result.data[0];
                console.log(result.data[0]);
                const botMessage = result.data[0].join('\n');
                appendMessage(botMessage, 'bot');
            } catch (error) {
                console.error('エラー：', error);
                appendMessage('申し訳ありません、リクエストの処理中にエラーが発生しました。', 'bot');
            }
        }
    
        function appendMessage(text, sender) {
            const messageDiv = document.createElement('div');
            messageDiv.className = `message ${sender}-message`;
            
            if (sender === 'bot') {
                messageDiv.innerHTML = marked.parse(text);
            } else {
                messageDiv.textContent = text;
            }
            
            messagesContainer.appendChild(messageDiv);
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }
    
        sendButton.addEventListener('click', sendMessage);
        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') sendMessage();
        });
    }
    
    initChatWidget();
</script>
```

### 3. これで完了です！

これで、ウェブサイトにGradioアプリに接続するチャットウィジェットができました！ユーザーはチャットボタンをクリックしてウィジェットを開き、アプリと対話し始めることができます。

### カスタマイズ

CSSを変更してウィジェットの外観をカスタマイズできます。アイデア：
- ウェブサイトのテーマに色を変更
- ウィジェットのサイズと位置を調整
- 開閉のアニメーションを追加
- メッセージのスタイルを変更

![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/gradio-guides/Screen%20Recording%202024-12-19%20at%203.32.46%E2%80%AFPM.gif)

Gradioアプリからウェブサイトウィジェットを構築した場合、Xで共有し、[Gradioアカウント](https://x.com/Gradio)をタグ付けしてください。支援できるように喜んでお手伝いします！
