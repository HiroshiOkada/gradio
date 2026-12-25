# LLMエージェントのUIを構築する

Tags: LLM, AGENTS, CHAT

Gradioのチャットボットは、チャットメッセージの隣に折りたたみ可能なアコーディオンとして、中間的思考やツールの使用をネイティブに表示できます。これにより、LLMエージェントや思考チェーン（CoT）や推論デモのUIを作成するのに最適です。このガイドでは、`gr.Chatbot`と`gr.ChatInterface`を使用して思考とツールの使用方法を表示する方法を示します。

![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/gradio-guides/nested-thoughts.png)

## `ChatMessage`データクラス

チャットボット値の各要素は、`role`と`content`キーの辞書です。常にプレーンなPython辞書を使用してチャットボットに新しい値を追加できますが、GradioはIDEの自動補完を支援するために`ChatMessage`データクラスも提供しています。`ChatMessage`のスキーマは以下の通りです：

```py
MessageContent = Union[str, FileDataDict, FileData, Component]

@dataclass
class ChatMessage:
    content: MessageContent | [MessageContent]
    role: Literal["user", "assistant"]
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

私たちの目的にとって、最も重要なキーは辞書を受け取る`metadata`キーです。この辞書にメッセージの`title`が含まれている場合、思考を表す折りたたみ可能なアコーディオンとして表示されます。それほどシンプルです！以下の例をご覧ください：

```python
import gradio as gr

with gr.Blocks() as demo:
    chatbot = gr.Chatbot(
        value=[
            gr.ChatMessage(
                role="user", 
                content="サンフランシスコの天気は何ですか？"
            ),
            gr.ChatMessage(
                role="assistant", 
                content="天気APIツールを使用する必要がありますか？",
                metadata={"title":  "🧠 思考中"}
            )
        ]
    )

demo.launch()
```

`title`に加えて、`metadata`に渡される辞書は、いくつかのオプションのキーを受け取ることができます：

* `log`: 思考タイトルの隣に控えめなフォントで表示されるオプションの文字列値。
* `duration`: 思考/ツールの使用の継続時間を秒単位で表すオプションの数値。思考タイトルの隣の内側のかっこ内に控えめなフォントで表示されます。
* `status`: `"pending"`に設定されている場合、スピナーが思考タイトルの隣に表示され、アコーディオンが開始時に開きます。`status`が`"done"`の場合、思考アコーディオンは開始時に閉じます。`status`が提供されていない場合、思考アコーディオンは開始時に開き、スピナーは表示されません。
* `id`と`parent_id`: これらが提供されている場合、他の思考の中に思考をネストするために使用できます。

以下では、`gr.Chatbot`と`gr.ChatInterface`を使用して、ツールの使用または思考UIを表示するいくつかの完全な例を示します。

## エージェントで構築する

### transformers.agentsを使用した実際の例

テキストから画像へのツールにアクセスできるシンプルなエージェントを持つGradioアプリケーションを作成します。

ヒント: まず[smolagentsドキュメント](https://huggingface.co/docs/smolagents/index)をお読みください

transformersとgradioから必要なクラスをインポートすることから始めます。

```python
import gradio as gr
from gradio import ChatMessage
from transformers import Tool, ReactCodeAgent  # type: ignore
from transformers.agents import stream_to_gradio, HfApiEngine  # type: ignore

# Hubからツールをインポート
image_generation_tool = Tool.from_space(
    space_id="black-forest-labs/FLUX.1-schnell",
    name="image_generator",
    description="プロンプトに従って画像を生成します。PIL画像を返します。",
    api_name="/infer",
)

llm_engine = HfApiEngine("Qwen/Qwen2.5-Coder-32B-Instruct")
# 両方のツールとエンジンでエージェントを初期化
agent = ReactCodeAgent(tools=[image_generation_tool], llm_engine=llm_engine)
```

次にUIを構築します：

```python
def interact_with_agent(prompt, history):
    messages = []
    yield messages
    for msg in stream_to_gradio(agent, prompt):
        messages.append(asdict(msg))
        yield messages
    yield messages


demo = gr.ChatInterface(
    interact_with_agent,
    chatbot= gr.Chatbot(
        label="エージェント",
        avatar_images=(
            None,
            "https://em-content.zobj.net/source/twitter/53/robot-face_1f916.png",
        ),
    ),
    examples=[
        ["アストロナットがワニに乗っている画像を生成してください"],
        ["娘のために子供の本を書いています。イラストを手伝ってくれますか？"],
    ],
)
```

完全なデモコードは[こちら](https://huggingface.co/spaces/gradio/agent_chatbot/blob/main/app.py)で確認できます。

![transformers_agent_code](https://github.com/freddyaboulton/freddyboulton/assets/41651716/c8d21336-e0e6-4878-88ea-e6fcfef3552d)

### langchainエージェントを使用した実際の例

検索エンジンにアクセスできるlangchainエージェントのUIを作成します。

インポートとlangchainエージェントの設定から始めます。以下の環境変数が設定された.envファイルが必要であることに注意してください：

```
SERPAPI_API_KEY=
HF_TOKEN=
OPENAI_API_KEY=
```

```python
from langchain import hub
from langchain.agents import AgentExecutor, create_openai_tools_agent, load_tools
from langchain_openai import ChatOpenAI
from gradio import ChatMessage
import gradio as gr

from dotenv import load_dotenv

load_dotenv()

model = ChatOpenAI(temperature=0, streaming=True)

tools = load_tools(["serpapi"])

# プロンプトを取得 - 変更できます！
prompt = hub.pull("hwchase17/openai-tools-agent")
agent = create_openai_tools_agent(
    model.with_config({"tags": ["agent_llm"]}), tools, prompt
)
agent_executor = AgentExecutor(agent=agent, tools=tools).with_config(
    {"run_name": "Agent"}
)
```

次に、Gradio UIを作成します

```python
async def interact_with_langchain_agent(prompt, messages):
    messages.append(ChatMessage(role="user", content=prompt))
    yield messages
    async for chunk in agent_executor.astream(
        {"input": prompt}
    ):
        if "steps" in chunk:
            for step in chunk["steps"]:
                messages.append(ChatMessage(role="assistant", content=step.action.log,
                                  metadata={"title": f"🛠️ ツール {step.action.tool} を使用"}))
                yield messages
        if "output" in chunk:
            messages.append(ChatMessage(role="assistant", content=chunk["output"]))
            yield messages


with gr.Blocks() as demo:
    gr.Markdown("# LangChainエージェントとチャット 🦜⛓️ その思考 💭 を見る")
    chatbot = gr.Chatbot(
        label="エージェント",
        avatar_images=(
            None,
            "https://em-content.zobj.net/source/twitter/141/parrot_1f99c.png",
        ),
    )
    input = gr.Textbox(lines=1, label="チャットメッセージ")
    input.submit(interact_with_langchain_agent, [input_2, chatbot_2], [chatbot_2])

demo.launch()
```

![langchain_agent_code](https://github.com/freddyaboulton/freddyboulton/assets/41651716/762283e5-3937-47e5-89e0-79657279ea67)

これだけです！完成したlangchainデモは[こちら](https://huggingface.co/spaces/gradio/langchain-agent)です。

## 思考するLLMで構築する

Gradioのチャットボットは、_思考する_ LLMの中間思考をネイティブに表示できます。これにより、AIモデルが応答を生成する際に「どのように考えるか」を表示するUIを作成するのに最適です。以下のガイドでは、Gemini AIの思考プロセスをリアルタイムで表示するチャットボットの構築方法を示します。

### Gemini 2.0 Flash Thinking APIを使用した実際の例

思考と応答をリアルタイムで表示する完全なチャットボットを作成しましょう。GoogleのGemini APIを使用してGemini 2.0 Flash Thinking LLMにアクセスし、Gradioを使用してUIを作成します。

インポートとgeminiクライアントの設定から始めます。まず[Google Gemini APIキーを取得](https://aistudio.google.com/apikey)する必要があります：

```python
import gradio as gr
from gradio import ChatMessage
from typing import Iterator
import google.generativeai as genai

genai.configure(api_key="your-gemini-api-key")
model = genai.GenerativeModel("gemini-2.0-flash-thinking-exp-1219")
```

まず、モデルの出力を処理するストリーミング関数の設定から始めましょう：

```python
def stream_gemini_response(user_message: str, messages: list) -> Iterator[list]:
    """
    Geminiモデルから思考と応答の両方をストリーミングします。
    """
    # Geminiから応答を初期化
    response = model.generate_content(user_message, stream=True)
    
    # バッファを初期化
    thought_buffer = ""
    response_buffer = ""
    thinking_complete = False
    
    # 初期の思考メッセージを追加
    messages.append(
        ChatMessage(
            role="assistant",
            content="",
            metadata={"title": "⏳思考中: *Gemini2.0 Flashモデルによって生成される思考は実験的です"}
        )
    )
    
    for chunk in response:
        parts = chunk.candidates[0].content.parts
        current_chunk = parts[0].text
        
        if len(parts) == 2 and not thinking_complete:
            # 思考を完了し、応答を開始
            thought_buffer += current_chunk
            messages[-1] = ChatMessage(
                role="assistant",
                content=thought_buffer,
                metadata={"title": "⏳思考中: *Gemini2.0 Flashモデルによって生成される思考は実験的です"}
            )
            
            # 応答メッセージを追加
            messages.append(
                ChatMessage(
                    role="assistant",
                    content=parts[1].text
                )
            )
            thinking_complete = True
            
        elif thinking_complete:
            # 応答のストリーミングを継続
            response_buffer += current_chunk
            messages[-1] = ChatMessage(
                role="assistant",
                content=response_buffer
            )
            
        else:
            # 思考のストリーミングを継続
            thought_buffer += current_chunk
            messages[-1] = ChatMessage(
                role="assistant",
                content=thought_buffer,
                metadata={"title": "⏳思考中: *Gemini2.0 Flashモデルによって生成される思考は実験的です"}
            )
        
        yield messages
```

次に、Gradioインターフェースを作成します：

```python
with gr.Blocks() as demo:
    gr.Markdown("# Gemini 2.0 Flashとチャットしてその思考 💭 を見る")
    
    chatbot = gr.Chatbot(
        label="Gemini2.0 '思考' チャットボット",
        render_markdown=True,
    )
    
    input_box = gr.Textbox(
        lines=1,
        label="チャットメッセージ",
        placeholder="ここにメッセージを入力してEnterを押してください..."
    )
    
    # イベントハンドラーの設定
    msg_store = gr.State("")  # ユーザーメッセージを保持するためのストア
    
    input_box.submit(
        lambda msg: (msg, msg, ""),  # メッセージを保存して入力クリア
        inputs=[input_box],
        outputs=[msg_store, input_box, input_box],
        queue=False
    ).then(
        user_message,  # ユーザーメッセージをチャットに追加
        inputs=[msg_store, chatbot],
        outputs=[input_box, chatbot],
        queue=False
    ).then(
        stream_gemini_response,  # 応答を生成してストリーミング
        inputs=[msg_store, chatbot],
        outputs=chatbot
    )

demo.launch()
```

これにより、以下のチャットボットが作成されます：

- モデルの思考を折りたたみ可能なセクションに表示
- 思考と最終応答をリアルタイムでストリーミング
- クリーンなチャット履歴を維持

これだけです！これで、ユーザーに応答するだけでなく、思考プロセスも表示するチャットボットが作成され、より透明性がありエンゲージメントの高い対話が実現します。完成したGemini 2.0 Flash Thinkingデモは[こちら](https://huggingface.co/spaces/ysharma/Gemini2-Flash-Thinking)です。

## 引用で構築する

Gradioのチャットボットは、LLM応答からの引用を表示できます。これにより、ソースドキュメントと参照を表示するUIを作成するのに最適です。このガイドでは、Claudeの引用をリアルタイムで表示するチャットボットの構築方法を示します。

### AnthropicのCitations APIを使用した実際の例

応答とそれを支持する引用の両方を表示する完全なチャットボットを作成しましょう。AnthropicのClaude APIを引用有効にしてGradioを使用してUIを作成します。

インポートとAnthropicクライアントの設定から始めます。`ANTHROPIC_API_KEY`環境変数が設定されている必要があることに注意してください：

```python
import gradio as gr
import anthropic
import base64
from typing import List, Dict, Any

client = anthropic.Anthropic()
```

まず、ドキュメント準備を処理するメッセージフォーマット関数の設定から始めましょう：

```python
def encode_pdf_to_base64(file_obj) -> str:
    """アップロードされたPDFファイルをbase64文字列に変換します。"""
    if file_obj is None:
        return None
    with open(file_obj.name, 'rb') as f:
        return base64.b64encode(f.read()).decode('utf-8')

def format_message_history(
    history: list, 
    enable_citations: bool,
    doc_type: str,
    text_input: str,
    pdf_file: str
) -> List[Dict]:
    """Gradioチャット履歴をAnthropicメッセージフォーマットに変換します。"""
    formatted_messages = []
    
    # 以前のメッセージを追加
    for msg in history[:-1]:
        if msg["role"] == "user":
            formatted_messages.append({"role": "user", "content": msg["content"]})
    
    # 最新のメッセージをドキュメントで準備
    latest_message = {"role": "user", "content": []}
    
    if enable_citations:
        if doc_type == "plain_text":
            latest_message["content"].append({
                "type": "document",
                "source": {
                    "type": "text",
                    "media_type": "text/plain",
                    "data": text_input.strip()
                },
                "title": "テキストドキュメント",
                "citations": {"enabled": True}
            })
        elif doc_type == "pdf" and pdf_file:
            pdf_data = encode_pdf_to_base64(pdf_file)
            if pdf_data:
                latest_message["content"].append({
                    "type": "document",
                    "source": {
                        "type": "base64",
                        "media_type": "application/pdf",
                        "data": pdf_data
                    },
                    "title": pdf_file.name,
                    "citations": {"enabled": True}
                })
    
    # ユーザーの質問を追加
    latest_message["content"].append({"type": "text", "text": history[-1]["content"]})
    
    formatted_messages.append(latest_message)
    return formatted_messages
```

次に、引用を処理するボット応答ハンドラーを作成します：

```python
def bot_response(
    history: list,
    enable_citations: bool,
    doc_type: str,
    text_input: str,
    pdf_file: str
) -> List[Dict[str, Any]]:
    try:
        messages = format_message_history(history, enable_citations, doc_type, text_input, pdf_file)
        response = client.messages.create(model="claude-3-5-sonnet-20241022", max_tokens=1024, messages=messages)
        
        # メイン応答と引用を初期化
        main_response = ""
        citations = []
        
        # 各コンテンツブロックを処理
        for block in response.content:
            if block.type == "text":
                main_response += block.text
                if enable_citations and hasattr(block, 'citations') and block.citations:
                    for citation in block.citations:
                        if citation.cited_text not in citations:
                            citations.append(citation.cited_text)
        
        # メイン応答を追加
        history.append({"role": "assistant", "content": main_response})
        
        # 折りたたみ可能なセクションで引用を追加
        if enable_citations and citations:
            history.append({
                "role": "assistant",
                "content": "\n".join([f"• {cite}" for cite in citations]),
                "metadata": {"title": "📚 引用"}
            })
        
        return history
            
    except Exception as e:
        history.append({
            "role": "assistant",
            "content": "リクエストの処理中にエラーが発生しました。ごめんなさい。"
        })
        return history
```

最後に、Gradioインターフェースを作成します：

```python
with gr.Blocks() as demo:
    gr.Markdown("# 引用付きチャット")
    
    with gr.Row(scale=1):
        with gr.Column(scale=4):
            chatbot = gr.Chatbot(bubble_full_width=False, show_label=False, scale=1)
            msg = gr.Textbox(placeholder="ここにメッセージを入力してください...", show_label=False, container=False)
            
        with gr.Column(scale=1):
            enable_citations = gr.Checkbox(label="引用を有効化", value=True, info="引用機能を切り替え" )
            doc_type_radio = gr.Radio( choices=["plain_text", "pdf"], value="plain_text", label="ドキュメントタイプ", info="使用するドキュメントタイプを選択")
            text_input = gr.Textbox(label="ドキュメントコンテンツ", lines=10, info="参照したいテキストを入力")
            pdf_input = gr.File(label="PDFをアップロード", file_types=[".pdf"], file_count="single", visible=False)
    
    # メッセージ送信を処理
    msg.submit(
        user_message,
        [msg, chatbot, enable_citations, doc_type_radio, text_input, pdf_input],
        [msg, chatbot]
    ).then(
        bot_response,
        [chatbot, enable_citations, doc_type_radio, text_input, pdf_input],
        chatbot
    )

demo.launch()
```

これにより、以下のチャットボットが作成されます：
- Claudeが引用するためのプレーンテキストとPDFドキュメントの両方をサポート
- `metadata`機能を使用して折りたたみ可能なセクションで引用を表示
- 提供されたドキュメントからのソース引用を直接表示

引用機能は、Gradioチャットボットの`metadata`サポートと特に良く機能し、チャットインターフェースをクリーンに保ちながら、ソースドキュメントへの簡単なアクセスを提供する折りたたみ可能なセクションを作成できます。

これだけです！これで、ユーザーに応答するだけでなく、ソースを表示するチャットボットが作成され、より透明性があり信頼性の高い対話が実現します。完成したCitationsデモは[こちら](https://huggingface.co/spaces/ysharma/anthropic-citations-with-gradio-metadata-key)です。
