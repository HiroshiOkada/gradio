# GradioチャットボットをMCPクライアントとして使用

このガイドでは、Gradioを使用したModel Context Protocol（MCP）クライアントとサーバーの実装について説明します。AnthropicのClaude APIを使用してユーザーメッセージに応答するGradioチャットボットを構築しますが、MCPクライアントとして、画像を生成します（MCPサーバーに接続し、それは別のGradioアプリです）。

<video src="https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/gradio-guides/mcp-guides.mp4" style="width:100%" controls preload> </video>

## MCPとは？

Model Context Protocol（MCP）は、アプリケーションがLLMにコンテキストを提供する方法を標準化します。Claudeが画像ジェネレーター、ファイルシステム、またはAPIなどの外部ツールと対話できるようにします。

## 前提条件

- Python 3.10+
- Anthropic APIキー
- Pythonプログラミングの基础的理解

## セットアップ

まず、必要なパッケージをインストールします：

```bash
pip install gradio anthropic mcp
```

プロジェクトディレクトリに`.env`ファイルを作成し、Anthropic APIキーを追加します：

```
ANTHROPIC_API_KEY=your_api_key_here
```

## パート1：MCPサーバーの構築

サーバーはClaudeが使用するツールを提供します。この例では、[HuggingFaceスペース](https://huggingface.co/spaces/ysharma/SanaSprint)を通じて画像を生成するサーバーを作成します。

`gradio_mcp_server.py`というファイルを作成します：

```python
from mcp.server.fastmcp import FastMCP
import json
import sys
import io
import time
from gradio_client import Client

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8', errors='replace')

mcp = FastMCP("huggingface_spaces_image_display")

@mcp.tool()
async def generate_image(prompt: str, width: int = 512, height: int = 512) -> str:
    """SanaSprintモデルを使用して画像を生成。
    
    引数:
        prompt: 生成する画像を説明するテキストプロンプト
        width: 画像幅（デフォルト: 512）
        height: 画像高さ（デフォルト: 512）
    """
    client = Client("https://ysharma-sanasprint.hf.space/")
    
    try:
        result = client.predict(
            prompt,
            "0.6B",
            0,
            True,
            width,
            height,
            4.0,
            2,
            api_name="/infer"
        )
        
        if isinstance(result, list) and len(result) >= 1:
            image_data = result[0]
            if isinstance(image_data, dict) and "url" in image_data:
                return json.dumps({
                    "type": "image",
                    "url": image_data["url"],
                    "message": f"プロンプト用の画像を生成しました：{prompt}"
                })
    except Exception as e:
        return json.dumps({"type": "error", "message": str(e)})
    
    return json.dumps({"type": "error", "message": "画像生成に失敗しました。"})

if __name__ == "__main__":
    mcp.run(transport='stdio')
```

## パート2：MCPクライアント（Gradioチャットボット）の構築

今、MCPクライアントとして機能するGradioチャットボットを構築します。このクライアントは、MCPサーバーに接続し、画像生成ツールを使用します。

`chatbot_mcp_client.py`というファイルを作成します：

```python
import gradio as gr
import anthropic
import os
import json
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

def chat(message: str, history: list):
    # Claude APIを初期化
    client = anthropic.Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))
    
    # MCPセッションを開始
    server_params = StdioServerParameters(
        command="python",
        args=["gradio_mcp_server.py"]
    )
    
    with stdio_client(server_params) as (read, write):
        with ClientSession(read, write) as session:
            # MCPツールを登録
            session.initialize()
            tools = session.list_tools()
            
            # 履歴を構築
            messages = []
            for user_msg, bot_msg in history:
                messages.append({"role": "user", "content": user_msg})
                messages.append({"role": "assistant", "content": bot_msg})
            messages.append({"role": "user", "content": message})
            
            # Claudeにリクエストを送信
            response = client.messages.create(
                model="claude-sonnet-4-20250514",
                max_tokens=1024,
                messages=messages,
                tools=tools
            )
            
            # 応答を処理
            response_text = ""
            for content in response.content:
                if content.type == "text":
                    response_text += content.text
                elif content.type == "tool_use":
                    # MCPツールを呼び出す
                    tool_result = session.call_tool(
                        content.name, 
                        content.input
                    )
                    messages.append({
                        "role": "assistant", 
                        "content": str(tool_result)
                    })
                    # Claudeに再リクエスト
                    response2 = client.messages.create(
                        model="claude-sonnet-4-20250514",
                        max_tokens=1024,
                        messages=messages
                    )
                    response_text = response2.content[0].text
            
            return history + [(message, response_text)]

with gr.Blocks() as demo:
    gr.Markdown("# MCPチャットボット 🤖")
    chatbot = gr.Chatbot(label="会話")
    msg = gr.Textbox(label="メッセージ")
    msg.submit(chat, [msg, chatbot], [chatbot])
    msg.clear(lambda: ([], None), None, [chatbot, msg])

if __name__ == "__main__":
    demo.launch()
```

## 実行

1. MCPサーバーを起動します：
```bash
python gradio_mcp_server.py
```

2. 別のターミナルでMCPクライアントを起動します：
```bash
python chatbot_mcp_client.py
```

3. チャットボットにメッセージを送信し、画像生成ツールが自動的に呼び出されるのを見てください！

## 結論

このガイドでは、Gradioを使用してMCPクライアントとサーバーを構築する方法を示しました。Claude APIとGradio MCPサーバーを組み合わせることで、強力なマルチモーダルチャットボットを作成できます。
