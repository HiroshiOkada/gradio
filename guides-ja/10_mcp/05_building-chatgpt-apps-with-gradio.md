# GradioとApps SDKを使用したChatGPTアプリの構築

[ChatGPTのApps](https://openai.com/index/introducing-apps-in-chatgpt/)は、ユーザーが慣れ親しんだチャットアプリケーションで会話するだけで、機械学習モデルやその他の種類のアプリを試すことができる素晴らしい方法です。OpenAIは開発者が完全なアプリケーションを構築するための[Apps SDK](https://developers.openai.com/apps-sdk/quickstart)をリリースしましたが、Gradioを使用することで、Gradio MCPサーバーに基づいてChatGPTアプリを非常に迅速に構築できます。また、Gradioのビルトイン[共有リンク](https://www.gradio.app/guides/sharing-your-app#sharing-demos)が、ChatGPTアプリで反復処理を特に容易にする方法も見ていきます！

### はじめに

ChatGPTアプリの構築には2つのことを行う必要があります：

* 少なくとも1つのツールを公開するGradio MCPサーバーの構築。Gradio MCPサーバーの構築にまだなじみがない場合は、[このガイドを最初にお読みください](https://www.gradio.app/guides/building-mcp-server-with-gradio)。

* HTML、JavaScript、CSSを使用したカスタムUIを構築し、ツールが呼び出されたときに表示され、それをMCPリソースとして公開すること。

以下で、手順をより詳細に説明します。

### 前提条件

* ChatGPTの[設定] → [Apps & Connectors] → [詳細設定]で「開発者モード」を有効にする必要があります。これには現在有料のChatGPTアカウントが必要です。
* `gradio>=6.0`を`mcp`アドオン付きでインストールする必要があります：

```bash
pip install --upgrade gradio[mcp]
```

今、GradioでChatGPTアプリを構築する方法の2つの例を順を追って説明します。

### 例1：文字数カウンターアプリ

最初の例は、単語内の文字の出現をカウントし、単語と指定された文字を強調表示したカードを表示するChatGPTアプリです。以下のようなものです：

<video src="https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/gradio-guides/letter-counter-app-recording.mp4" controls></video>

では、これをどのように構築するのでしょうか？文字カウンターアプリの完全なコードは[ここで単一ファイルで見つけることができます](https://github.com/gradio-app/gradio/blob/main/demo/mcp_letter_counter_app/run.py)、または以下の手順に従ってください：

1. Python関数を書くことから始めます。私たちの場合、関数は単なる文字カウンターです：

```py
def letter_counter(word: str, letter: str) -> int:
    """
    単語またはフレーズ内の文字の数をカウント。

    パラメータ:
        word (str): 文字をカウントする単語またはフレーズ。
        letter (str): 出現をカウントする文字。
    """
    return word.count(letter)
```

2. 次に、Python関数をGradio UIでラップします。以下のようなものです：

```py
with gr.Blocks() as demo:
    with gr.Row():
        with gr.Column():
            word = gr.Textbox(label="単語")
            letter = gr.Textbox(label="文字")
            btn = gr.Button("文字をカウント")
        with gr.Column():
            count = gr.Number(label="カウント")

    btn.click(letter_counter, inputs=[word, letter], outputs=count)
```

3. 次に、MCPサーバーを有効にしてGradioアプリを起動します。つまり、`mcp_server=True`を使用します

```py
    demo.launch(mcp_server=True)
```

[以前ガイド](https://www.gradio.app/guides/building-mcp-server-with-gradio)で説明したように、MCP Inspectorツールなどの任意のMCPクライアントを使用してツールをテストできます。テストして、期待どおりに動作することを確認します。

4. ChatGPTアプリのUIを作成し、リソースとして公開します。この部分にはフロントエンドコードの作成が必要で、最初はなじみがないかもしれませんが、いくつかの例がユースケースに適したアプリの作成に役立ちます。私たちの場合、HTML、Javascript、CSSでカードを作成します。カード内に、ユーザーから提示された単語を表示し、指定された文字の各出現を強調表示します。`window.openai?.toolInput?.word`および`window.openai?.toolInput?.letter`を使用してユーザーのツール入力にアクセスすることに注目してください。`window.openai`オブジェクトは、ユーザーのツール呼び出しからデータを挿入してChatGPTによって自動的に挿入されます。これが完全な関数の外観です：

```py
@gr.mcp.resource("ui://widget/app.html", mime_type="text/html+skybridge")
def app_html():
    visual = """
    <div id="letter-card-container"></div>
    <script>
        const container = document.getElementById('letter-card-container');
        const word = window.openai?.toolInput?.word || "";
        const letter = window.openai?.toolInput?.letter || "";
        
        // 単語を強調表示
        let highlighted = "";
        for (let char of word) {
            if (char.toLowerCase() === letter.toLowerCase()) {
                highlighted += `<span style="color: red; font-weight: bold;">${char}</span>`;
            } else {
                highlighted += char;
            }
        }
        
        container.innerHTML = `
            <div style="padding: 20px; border: 1px solid #ccc; border-radius: 8px;">
                <h3>文字カウンター</h3>
                <p>単語: <strong>${word}</strong></p>
                <p>文字: <strong>${letter}</strong></p>
                <p>強調表示: ${highlighted}</p>
            </div>
        `;
    </script>
    """
    return visual
```

これで完了です！ChatGPTでツールを呼び出すと、UIが自動的に表示されます。

### 例2：画像生成アプリ

2番目の例は、テキストプロンプトを使用して画像を生成し、その画像を表示するChatGPTアプリです：

<video src="https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/gradio-guides/image-gen-app-recording.mp4" controls></video>

この例のコードも[こちら](https://github.com/gradio-app/gradio/blob/main/demo/mcp_image_gen_app/run.py)で利用可能です。

## 共有リンクの使用

Gradioの共有リンクを使用すると、ChatGPTアプリをすばやく反復処理できます。`demo.share()`を呼び出すだけで、Gradioアプリに一時的な共有URLが生成されます。これを使用して、ChatGPTでアプリをテストし、必要に応じて変更を加えることができます。

## 結論

このガイドでは、Gradioを使用してChatGPTアプリを構築する方法を示しました。Gradio MCPサーバーとビルトイン共有リンクを組み合わせることで、強力なChatGPTアプリをすばやく構築および反復処理できます。
