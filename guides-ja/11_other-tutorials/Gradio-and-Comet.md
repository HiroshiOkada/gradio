# GradioとCometの使用

Tags: COMET, SPACES
Cometチームによって貢献

## はじめに

このガイドでは、GradioとCometを連携して使用するいくつかの方法を示します。GradioでCometを使用する基础と、[iFramesによる埋め込み](https://www.gradio.app/guides/sharing-your-app/#embedding-with-iframes)や[状態](https://www.gradio.app/docs/#state)などのGradioの高度な機能を活用して、素晴らしいモデル評価ワークフローを構築する方法の一部を示します。

以下がこのガイドで扱うトピックのリストです。

1. Gradio UIをComet実験にログ記録
2. GradioアプリケーションをCometプロジェクトに直接埋め込み
3. Hugging FaceスペースをCometプロジェクトに直接埋め込み
4. Gradioアプリケーションからのモデル推論をCometにログ記録

## Cometとは？

[Comet](https://www.comet.com?utm_source=gradio&utm_medium=referral&utm_campaign=gradio-integration&utm_content=gradio-docs)は、データサイエンティストとチームがより良いモデルをより迅速に構築できるように設計されたMLOpsプラットフォームです！Cometは、1つの場所でモデルを追跡、説明、管理、監視するためのツールを提供します！Jupyterノートブックとスクリプトで動作し、何より100%無料です！

## セットアップ

まず、これらの例を実行するために必要な依存関係をインストールします

```shell
pip install comet_ml torch torchvision transformers gradio shap requests Pillow
```

次に、[Cometアカウントに登録](https://www.comet.com/signup?utm_source=gradio&utm_medium=referral&utm_campaign=gradio-integration&utm_content=gradio-docs)する必要があります。アカウントをセットアップしたら、[APIキーを取得](https://www.comet.com/docs/v2/guides/getting-started/quickstart/#get-an-api-key?utm_source=gradio&utm_medium=referral&utm_campaign=gradio-integration&utm_content=gradio-docs)し、Comet資格情報を設定します

これらの例をスクリプトとして実行している場合は、資格情報を環境変数としてエクスポートできます

```shell
export COMET_API_KEY="<あなたのAPIキー>"
export COMET_WORKSPACE="<あなたのワークスペース名>"
export COMET_PROJECT_NAME="<あなたのプロジェクト名>"
```

または、作業ディレクトリに`.comet.config`ファイルに設定します。ファイルは以下の形式でフォーマットする必要があります。

```shell
[comet]
api_key=<あなたのAPIキー>
workspace=<あなたのワークスペース名>
project_name=<あなたのプロジェクト名>
```

提供されたColabノートブックを使用してこれらの例を実行している場合は、Gradio UIを開始する前に次のスニペットを含むセルを実行してください。このセルを実行すると、APIキーをノートブックに対話的に追加できます。

```python
import comet_ml
comet_ml.init()
```

## 1. Gradio UIをComet実験にログ記録

[![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/comet-ml/comet-examples/blob/master/integrations/model-evaluation/gradio/notebooks/Gradio_and_Comet.ipynb)

この例では、GradioアプリケーションをCometにログ記録し、Gradioカスタムパネルを使用してそれらと対話する方法について説明します。

`resnet18`を使用してシンプルな画像分類例から始めましょう。

```python
import comet_ml

import requests
import torch
from PIL import Image
from torchvision import transforms

torch.hub.download_url_to_file("https://github.com/pytorch/hub/raw/master/images/dog.jpg", "dog.jpg")

if torch.cuda.is_available():
    device = "cuda"
else:
    device = "cpu"

model = torch.hub.load("pytorch/vision:v0.6.0", "resnet18", pretrained=True).eval()
model = model.to(device)

# ImageNetの人間が読めるラベルをダウンロード。
response = requests.get("https://git.io/JJkYN")
labels = response.text.split("\n")


def predict(inp):
    inp = Image.fromarray(inp.astype("uint8"), "RGB")
    inp = transforms.ToTensor()(inp).unsqueeze(0)
    with torch.no_grad():
        prediction = torch.nn.functional.softmax(model(inp.to(device))[0], dim=0)
    return {labels[i]: float(prediction[i]) for i in range(1000)}


inputs = gr.Image()
outputs = gr.Label(num_top_classes=3)

io = gr.Interface(
    fn=predict, inputs=inputs, outputs=outputs, examples=["dog.jpg"]
)
io.launch(inline=False, share=True)

experiment = comet_ml.Experiment()
experiment.add_tag("image-classifier")

io.integrate(comet_ml=experiment)
```

このスニペットの最後の行は、GradioアプリケーションのURLをComet実験にログ記録します。URLは実験のTextタブで見つけることができます。

<video width="560" height="315" controls>
    <source src="https://user-images.githubusercontent.com/7529846/214328034-09369d4d-8b94-4c4a-aa3c-25e3ed8394c4.mp4"></source>
</video>

実験にGradioパネルを追加して、アプリケーションと対話します。

<video width="560" height="315" controls>
    <source src="https://user-images.githubusercontent.com/7529846/214328194-95987f83-c180-4929-9bed-c8a0d3563ed7.mp4"></source>
</video>

## 2. GradioアプリケーションをCometプロジェクトに直接埋め込み

<iframe width="560" height="315" src="https://www.youtube.com/embed/KZnpH7msPq0?start=9" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>

Gradioアプリケーションを恒久的にホストしている場合、Gradioパネル拡張カスタムパネルを使用してUIを埋め込むことができます。

Cometプロジェクトページに移動し、Panelsタブに移動します。`+ Add`ボタンをクリックして、パネルの検索ページを表示します。

<img width="560" alt="adding-panels" src="https://user-images.githubusercontent.com/7529846/214329314-70a3ff3d-27fb-408c-a4d1-4b58892a3854.jpeg">

次に、Public PanelsセクションでGradio Panel Extendedを検索し、`Add`をクリックします。

<img width="560" alt="gradio-panel-extended" src="https://user-images.githubusercontent.com/7529846/214325577-43226119-0292-46be-a62a-0c7a80646ebb.png">

パネルを追加したら、`Edit`をクリックしてパネルオプションページにアクセスし、GradioアプリケーションのURLを貼り付けます。

![Edit-Gradio-Panel-Options](https://user-images.githubusercontent.com/7529846/214573001-23814b5a-ca65-4ace-a8a5-b27cdda70f7a.gif)

<img width="560" alt="Edit-Gradio-Panel-URL" src="https://user-images.githubusercontent.com/7529846/214334843-870fe726-0aa1-4b21-bbc6-0c48f56c48d8.png">

## 3. Hugging FaceスペースをCometプロジェクトに直接埋め込み

<iframe width="560" height="315" src="https://www.youtube.com/embed/KZnpH7msPq0?start=107" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>

Hugging Faceスペースパネルを使用して、Hugging FacesスペースにホストされているGradioアプリケーションもCometプロジェクトに埋め込むことができます。

Cometプロジェクトページに移動し、Panelsタブに移動します。`+ Add`ボタンをクリックして、パネルの検索ページを表示します。次に、Public PanelsセクションでHugging Face Spaces Panelを検索し、`Add`をクリックします。

<img width="560" height="315" alt="huggingface-spaces-panel" src="https://user-images.githubusercontent.com/7529846/214325606-99aa3af3-b284-4026-b423-d3d238797e12.png">

パネルを追加したら、`Edit`をクリックしてパネルオプションページにアクセスし、Hugging Faceスペースのパス（例：`pytorch/ResNet`）を貼り付けます。

<img width="560" height="315" alt="Edit-HF-Space" src="https://user-images.githubusercontent.com/7529846/214335868-c6f25dee-13db-4388-bcf5-65194f850b02.png">

## 4. モデル推論をCometにログ記録

<iframe width="560" height="315" src="https://www.youtube.com/embed/KZnpH7msPq0?start=176" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>

[![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/comet-ml/comet-examples/blob/master/integrations/model-evaluation/gradio/notebooks/Logging_Model_Inferences_with_Comet_and_Gradio.ipynb)

前の例では、Comet UIを介してGradioアプリケーションと対話する方法の様々なものを示しました。さらに、GradioアプリケーションからSHAPプロットなどのモデル推論をCometにログ記録することもできます。

次のスニペットでは、テキスト生成モデルからの推論をログ記録します。Gradioの[状態](https://www.gradio.app/docs/#state)オブジェクトを使用して、複数の推論呼び出しにわたって実験を永続化できます。これにより、単一の実験にモデルからの複数の推論をログ記録できます。

```python
import comet_ml
import gradio as gr
import shap
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

if torch.cuda.is_available():
    device = "cuda"
else:
    device = "cpu"

MODEL_NAME = "gpt2"

model = AutoModelForCausalLM.from_pretrained(MODEL_NAME)

# モデルデコーダをtrueに設定
model.config.is_decoder = True
# task_specific_paramsの下にテキスト生成パラメータを設定
model.config.task_specific_params["text-generation"] = {
    "do_sample": True,
    "max_length": 50,
    "temperature": 0.7,
    "top_k": 50,
    "no_repeat_ngram_size": 2,
}
model = model.to(device)

tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)
explainer = shap.Explainer(model, tokenizer)


def start_experiment():
    """スレッドセーフなAPIExperimentオブジェクトを返す
    これは単一の実験に推論をログ記録するために使用できる
    """
    try:
        api = comet_ml.API()
        workspace = api.get_default_workspace()
        project_name = comet_ml.config.get_config()["comet.project_name"]

        experiment = comet_ml.APIExperiment(
            workspace=workspace, project_name=project_name
        )
        experiment.log_other("Created from", "gradio-inference")

        message = f"実験を開始しました: [{experiment.name}]({experiment.url})"

        return (experiment, message)

    except Exception as e:
        return None, None


def predict(text, state, message):
    experiment = state

    shap_values = explainer([text])
    plot = shap.plots.text(shap_values, display=False)

    if experiment is not None:
        experiment.log_other("message", message)
        experiment.log_html(plot)

    return plot


with gr.Blocks() as demo:
    start_experiment_btn = gr.Button("新しい実験を開始")
    experiment_status = gr.Markdown()

    # 実験にメッセージをログ記録して、より多くのコンテキストを提供
    experiment_message = gr.Textbox(label="実験メッセージ")
    experiment = gr.State()

    input_text = gr.Textbox(label="入力テキスト", lines=5, interactive=True)
    submit_btn = gr.Button("送信")

    output = gr.HTML(interactive=True)

    start_experiment_btn.click(
        start_experiment, outputs=[experiment, experiment_status]
    )
    submit_btn.click(
        predict, inputs=[input_text, experiment, experiment_message], outputs=[output]
    )
```

このスニペットからの推論は、実験のHTMLタブに保存されます。

<video width="560" height="315" controls>
    <source src="https://user-images.githubusercontent.com/7529846/214328610-466e5c81-4814-49b9-887c-065aca14dd30.mp4"></source>
</video>

## 結論

このガイドが役に立ち、CometとGradioで素晴らしいモデル評価ワークフローを構築するのに役立つインスピレーションを提供できたことを願っています。

## Comet組織のHFスペースにGradioデモを貢献する方法

- [こちら](https://huggingface.co/join)でHugging Faceにアカウントを作成します。
- あなたのユーザー名の下にGradioデモを追加します。Hugging FaceにGradioデモを設定する方法については、この[コース](https://huggingface.co/course/chapter9/4?fw=pt)を参照してください。
- [こちら](https://huggingface.co/Comet)でComet組織に参加をリクエストします。

## 追加リソース

- [Cometドキュメント](https://www.comet.com/docs/v2/?utm_source=gradio&utm_medium=referral&utm_campaign=gradio-integration&utm_content=gradio-docs)
