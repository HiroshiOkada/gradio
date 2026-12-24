# GradioとLLMエージェント 🤝

大規模言語モデル（LLM）は非常に印象的ですが、専門的なタスクを完了するためのスキルを与えることで、さらに強力にすることができます。

[gradio_tools](https://github.com/freddyaboulton/gradio-tools)ライブラリは、[Gradio](https://github.com/gradio-app/gradio)アプリケーションを、[エージェント](https://docs.langchain.com/docs/components/agents/agent)がタスクを完了するために使用できる[ツール](https://python.langchain.com/en/latest/modules/agents/tools.html)に変換します。例えば、LLMはGradioツールを使用して、オンラインで見つけた音声録音を文字起こしし、要約することができます。または、Google Drive上のドキュメントにOCRを適用し、それについて質問に答えるために、異なるGradioツールを使用することもできます。

このガイドでは、`gradio_tools`を使用して、LLMエージェントが世界中でホストされている最先端のGradioアプリケーションにアクセスする方法を示します。`gradio_tools`は1つ以上のエージェントフレームワークと互換性がありますが、このガイドでは[Langchainエージェント](https://docs.langchain.com/docs/components/agents/)に焦点を当てます。

## 背景

### エージェントとは？

[LangChainエージェント](https://docs.langchain.com/docs/components/agents/agent)は、ユーザー入力を受け取り、利用可能な多数のツールのいずれかを使用して出力を報告する大規模言語モデル（LLM）です。

### Gradioとは？

[Gradio](https://github.com/gradio-app/gradio)は、機械学習Webアプリケーションを構築し、世界中と共有するための事実上の標準フレームワークです - Pythonだけです！🐍

## gradio_tools - エンドツーエンドの例

`gradio_tools`を始めるには、ツールをインポートして初期化し、LangChainエージェントに渡すだけです！

次の例では、stable diffusionの良いプロンプトを作成するための`StableDiffusionPromptGeneratorTool`、改善されたプロンプトで画像を作成するための`StableDiffusionTool`、生成された画像にキャプションを付けるための`ImageCaptioningTool`、およびプロンプトからビデオを作成するための`TextToVideoTool`をインポートします。

その後、犬がスケートボードに乗っている画像を作成するようにエージェントに指示しますが、画像生成器を使用する前にプロンプトを改善してください。また、生成された画像にキャプションを付け、それ用のビデオも作成するように依頼します。エージェントは、明示的に指示しなくても、どのツールを使用するかを決定できます。

```python
import os

if not os.getenv("OPENAI_API_KEY"):
    raise ValueError("OPENAI_API_KEYを設定する必要があります")

from langchain.agents import initialize_agent
from langchain.llms import OpenAI
from gradio_tools import (StableDiffusionTool, ImageCaptioningTool, StableDiffusionPromptGeneratorTool,
                          TextToVideoTool)

from langchain.memory import ConversationBufferMemory

llm = OpenAI(temperature=0)
memory = ConversationBufferMemory(memory_key="chat_history")
tools = [StableDiffusionTool().langchain, ImageCaptioningTool().langchain,
         StableDiffusionPromptGeneratorTool().langchain, TextToVideoTool().langchain]


agent = initialize_agent(tools, llm, memory=memory, agent="conversational-react-description", verbose=True)
output = agent.run(input=("犬がスケートボードに乗っている写真を作成してほしいが、画像生成器を使用する前にプロンプトを改善してほしい。"
                           "生成された画像にキャプションを付け、改善されたプロンプトを使用してビデオを作成してほしい。"))
```

`gradio_tools`に同梱されている事前構築されたツールを使用していることに注目してください。`gradio_tools`に同梱されているツールの完全なリストについては、この[ドキュメント](https://github.com/freddyaboulton/gradio-tools#gradio-tools-gradio--llm-agents)をご覧ください。
`gradio_tools`に含まれていないツールを使用したい場合は、独自のツールを追加するのは非常に簡単です。これが次のセクションでカバーする内容です。

## gradio_tools - 独自のツール作成

核心となる抽象化は`GradioTool`で、標準インターフェースを実装する限り、LLM用の新しいツールを定義できます：

```python
class GradioTool(BaseTool):

    def __init__(self, name: str, description: str, src: str) -> None:

    @abstractmethod
    def create_job(self, query: str) -> Job:
        pass

    @abstractmethod
    def postprocess(self, output: Tuple[Any] | Any) -> str:
        pass
```

要件は以下の通りです：

1. ツールの名前
2. ツールの説明。これが最も重要です！エージェントは、説明に基づいてどのツールを使用するかを決定します。正確に記述し、入出力の例を含めることを忘れないでください。
3. GradioアプリケーションのURLまたはスペースID（例：`freddyaboulton/calculator`）。この値に基づいて、`gradio_tool`は[gradioクライアント](https://github.com/gradio-app/gradio/blob/main/client/python/README.md)インスタンスを作成し、APIを介してアップストリームアプリケーションにクエリを実行します。これになじみがない場合は、リンクをクリックしてgradioクライアントライブラリについてもっと学ぶことを忘れないでください。
4. create_job - 文字列を受け取り、その文字列を解析してクライアントからジョブを返す必要があります。ほとんどの場合、これは単に文字列をクライアントの`submit`関数に渡すだけです。ジョブの作成に関する詳細情報は[こちら](https://github.com/gradio-app/gradio/blob/main/client/python/README.md#making-a-prediction)
5. postprocess - ジョブの結果を受け取り、LLMがユーザーに表示できる文字列に変換します。
6. _オプション_ - 一部のライブラリ（例：[MiniChain](https://github.com/srush/MiniChain/tree/main)）は、ツールで使用される基礎となるGradioの入力および出力タイプに関する情報を必要とする場合があります。デフォルトでは、`gr.Textbox()`を返しますが、より正確な情報を提供したい場合は、ツールの`_block_input(self, gr)`および`_block_output(self, gr)`メソッドを実装します。`gr`変数はgradioモジュール（`import gradio as gr`の結果）です。`GradiTool`親クラスによって自動的にインポートされ、`_block_input`および`_block_output`メソッドに渡されます。

これで完了です！

ツールを作成したら、`gradio_tools`リポジトリにプルリクエストを開いてください！すべての貢献を歓迎します。

## 例のツール - Stable Diffusion

以下がStableDiffusionツールのコードの例です：

```python
from gradio_tool import GradioTool
import os

class StableDiffusionTool(GradioTool):
    """LLMからのstable diffusionのツール"""

    def __init__(
        self,
        name="StableDiffusion",
        description=(
            "画像生成器。テキスト入力に基づいて画像を生成するために使用します。入力は、画像がどのように見えるべきかの説明である必要があります。出力は画像へのパスになります。"
        ),
        src="gradio-client-demos/stable-diffusion",
        token=None,
    ) -> None:
        super().__init__(name, description, src, token)

    def create_job(self, query: str) -> Job:
        return self.client.submit(query, "", 9, fn_index=1)

    def postprocess(self, output: str) -> str:
        return [os.path.join(output, i) for i in os.listdir(output) if not i.endswith("json")][0]

    def _block_input(self, gr) -> "gr.components.Component":
        return gr.Textbox()

    def _block_output(self, gr) -> "gr.components.Component":
        return gr.Image()
```

この実装に関するいくつかのノート：

1. すべての`GradioTool`インスタンスには、基礎となる[gradioクライアント](https://github.com/gradio-app/gradio/tree/main/client/python#gradio_client-use-a-gradio-app-as-an-api----in-3-lines-of-python)を指す`client`という属性があります。それが`create_job`メソッドで使用するものです。
2. `create_job`は、クエリ文字列を他のパラメータ（つまり、ネガティブプロンプト文字列とガイダンススケール）と一緒にクライアントの`submit`関数に渡します。次のバージョンで、入力文字列からこれらの値を受け付けるようにツールを変更できます。
3. `postprocess`メソッドは、stable diffusionスペースで生成された画像のギャラリーから最初の画像を返すだけです。`os`モジュールを使用して、画像のフルパスを取得します。

## 結論

これで、野外で実行されている数千のgradioスペースでLLMの能力を拡張する方法がわかりました！
 again、[gradio_tools](https://github.com/freddyaboulton/gradio-tools)ライブラリへのすべての貢献を歓迎します。
皆さんが構築するツールを見るのが楽しみです！
