# GANで自分だけのフレンドを作成

関連スペース: https://huggingface.co/spaces/NimaBoscarino/cryptopunks, https://huggingface.co/spaces/nateraw/cryptopunks-generator
Tags: GAN, IMAGE, HUB

<a href="https://huggingface.co/NimaBoscarino">Nima Boscarino</a>および<a href="https://huggingface.co/nateraw">Nate Raw</a>によって貢献

## はじめに

暗号通貨、[NFTs](https://www.nytimes.com/interactive/2022/03/18/technology/nft-guide.html)、web3ムーブメントが今まさに話題になっています！デジタル資産が市場で驚くべき金額で取引され、ほぼすべての有名人が自分だけのNFTコレクションをデビューさせています。あなたの暗号資産は[課税対象になる場合があります（カナダなど）](https://www.canada.ca/en/revenue-agency/programs/about-canada-revenue-agency-cra/compliance/digital-currency/cryptocurrency-guide.html)、今日は、自分で生成された[CryptoPunks](https://www.larvalabs.com/cryptopunks)のコレクションを生成する楽しい非課税の方法を探求しましょう。

生成敵対ネットワーク（GAN）は、入力データセットから学習して、元のトレーニングセットの要素と納得いくほど類似した新しい素材を（生成！）するために設計された深層学習モデルの特定のクラスです。有名なウェブサイト[thispersondoesnotexist.com](https://thispersondoesnotexist.com/)は、StyleGAN2と呼ばれるモデルで生成されたリアルな合成人物画像でバイラルになりました。GANは機械学習の世界で traction を得ており、あらゆる種類の画像、テキスト、さらには[音楽](https://salu133445.github.io/musegan/)を生成するために使用されています！

今日は、GANの高能率について簡単に触れ、事前学習済みGANの周りで小さなデモを構築し、そのすべてがどのようなものかを見てみましょう。以下は[プレビュー](https://nimaboscarino-cryptopunks.hf.space)です。

### 前提条件

`gradio`Pythonパッケージが既に[インストール](/getting_started)されていることを確認してください。事前学習済みモデルを使用するには、`torch`および`torchvision`もインストールします。

## GAN：非常に簡単な紹介

[Goodfellow et al. 2014](https://arxiv.org/abs/1406.2661)で最初に提案されたGANは、互いを欺こうとする意図で競争するニューラルネットワークで構成されています。一つは_ジェネレーター_として知られ、画像を生成する責任があります。もう一つは_ディスクリミネーター_として知られ、ジェネレーターから一度に1つの画像とトレーニングデータセットからの**本物**の画像を受け取ります。ディスクリミネーターは次に推測します：どの画像がフェイクか？

ジェネレーターはディスクリミネーターによって識別されにくい画像を作成し続けるために絶えずトレーニングし、ディスクリミネーターは偽物を正しく検出するたびにジェネレーターにとってのハードルを上げます。ネットワークがこのような競争的（_敵対的！_）関係で関わっている間、生成される画像は人間の目には識別不可能になるまで改善されます！

GANについてより詳細に見たい場合は、[この優れたAnalytics Vidhyaの記事](https://www.analyticsvidhya.com/blog/2021/06/a-detailed-explanation-of-gan-with-implementation-using-tensorflow-and-keras/)またはこの[PyTorchチュートリアル](https://pytorch.org/tutorials/beginner/dcgan_faces_tutorial.html)をご覧ください。しかし今は、デモに飛び込みましょう！

## ステップ1 — ジェネレーターモデルの作成

GANで新しい画像を生成するには、ジェネレーターモデルのみが必要です。ジェネレーターが使用する多くの異なるアーキテクチャがありますが、このデモでは以下のアーキテクチャを持つ事前学習済みGANジェネレーターモデルを使用します：

```python
from torch import nn

class Generator(nn.Module):
    # nc、nz、ngfについての説明は以下のリンクを参照
    # https://pytorch.org/tutorials/beginner/dcgan_faces_tutorial.html#inputs
    def __init__(self, nc=4, nz=100, ngf=64):
        super(Generator, self).__init__()
        self.network = nn.Sequential(
            nn.ConvTranspose2d(nz, ngf * 4, 3, 1, 0, bias=False),
            nn.BatchNorm2d(ngf * 4),
            nn.ReLU(True),
            nn.ConvTranspose2d(ngf * 4, ngf * 2, 3, 2, 1, bias=False),
            nn.BatchNorm2d(ngf * 2),
            nn.ReLU(True),
            nn.ConvTranspose2d(ngf * 2, ngf, 4, 2, 0, bias=False),
            nn.BatchNorm2d(ngf),
            nn.ReLU(True),
            nn.ConvTranspose2d(ngf, nc, 4, 2, 1, bias=False),
            nn.Tanh(),
        )

    def forward(self, input):
        output = self.network(input)
        return output
```

[この@teddykokerのリポジトリ](https://github.com/teddykoker/cryptopunks-gan/blob/main/train.py#L90)からジェネレーターを取得しており、そこではオリジナルのディスクリミネーターモデル構造も確認できます。

モデルをインスタンス化した後、Hugging Face Hubから重みを読み込みます、[nateraw/cryptopunks-gan](https://huggingface.co/nateraw/cryptopunks-gan)に保存されています：

```python
from huggingface_hub import hf_hub_download
import torch

model = Generator()
weights_path = hf_hub_download('nateraw/cryptopunks-gan', 'generator.pth')
model.load_state_dict(torch.load(weights_path, map_location=torch.device('cpu'))) # GPUが利用できる場合は'cuda'を使用
```

## ステップ2 — `predict`関数の定義

`predict`関数はGradioを機能させる鍵です！Gradioインターフェースを通じて選択する入力はすべて`predict`関数に渡され、入力に対して操作を行い、Gradio出力コンポーネントで表示できる出力を生成する必要があります。GANの場合、ランダムノイズをモデルに入力として渡すのが一般的なので、乱数のテンソルを生成してモデルに渡します。その後、`torchvision`の`save_image`関数を使用してモデルの出力を`png`ファイルとして保存し、ファイル名を返します：

```python
from torchvision.utils import save_image

def predict(seed):
    num_punks = 4
    torch.manual_seed(seed)
    z = torch.randn(num_punks, 100, 1, 1)
    punks = model(z)
    save_image(punks, "punks.png", normalize=True)
    return 'punks.png'
```

`predict`関数に`seed`パラメータを与えているので、シードを使用して乱数生成を固定できます。同じシードを渡すことで、もう一度見る場合はpunksを再現できます。

_注意！_ モデルは単一の推論のために100x1x1の次元のテンソル入力、または画像バッチの生成には（BatchSize)x100x1x1の入力が必要です。このデモでは、一度に4体のpunksを生成することから始めます。

## ステップ3 — Gradioインターフェースの作成

この時点で、`predict(<SOME_NUMBER>)`でコードを実行でき、`./punks.png`に新しく生成されたpunksが見つかるでしょう。しかし、本当にインタラクティブなデモを作るには、Gradioでシンプルなインターフェースを構築しましょう。ここで目指すものは：

- ユーザーが「シード」値を選択できるようにスライダー入力を設定
- 生成されたpunksを紹介するためにイメージコンポーネントを使用
- `predict()`を使用してシードを受け取り画像を生成

`gr.Interface()`で、これを1つの関数呼び出しで定義できます：

```python
import gradio as gr

gr.Interface(
    predict,
    inputs=[
        gr.Slider(0, 1000, label='シード', value=42),
    ],
    outputs="image",
).launch()
```

## ステップ4 — さらに多くのpunks！

一度に4体のpunksを生成するのは良いスタートですが、毎回いくつ生成したいかを制御したいかもしれません。Gradioインターフェースに入力を追加するのは、`gr.Interface`に渡す`inputs`リストに別の項目を追加するだけです：

```python
gr.Interface(
    predict,
    inputs=[
        gr.Slider(0, 1000, label='シード', value=42),
        gr.Slider(4, 64, label='Punksの数', step=1, value=10), # 別のスライダーを追加！
    ],
    outputs="image",
).launch()
```

新しい入力は`predict()`関数に渡されるので、新しいパラメータを受け入れるように関数に変更を加える必要があります：

```python
def predict(seed, num_punks):
    torch.manual_seed(seed)
    z = torch.randn(num_punks, 100, 1, 1)
    punks = model(z)
    save_image(punks, "punks.png", normalize=True)
    return 'punks.png'
```

インターフェースを再起動すると、punksの数を制御できる2番目のスライダーが表示されるはずです！

## ステップ5 — 仕上げ

Gradioアプリはほぼ完成していますが、さらにいくつかの追加をしてスポットライトの準備を整えましょう✨

`gr.Interface`に以下を追加することで、ユーザーが簡単に試せる例を追加できます：

```python
gr.Interface(
    # ...
    # すべてをそのままにして、以下を追加
    examples=[[123, 15], [42, 29], [456, 8], [1337, 35]],
    cache_examples=True, # cache_examplesはオプション
).launch()
```

`examples`パラメータはリストのリストを取り、サブリストの各項目は`inputs`をリストしたのと同じ順序で並んでいます。私たちの場合、`[シード, punksの数]`です。試してみてください！

`gr.Interface`に`title`、`description`、`article`を追加することもできます。各パラメータは文字列を受け取るので、試してみて何が起きるか見てみましょう👀 `article`はHTMLも受け取ります。[以前の記事](/guides/key-features/#descriptive-content)で探求されているように！

すべて完了すると、[このような](https://nimaboscarino-cryptopunks.hf.space)ものが完成するかもしれません。

参照用に、これが完全なコードです：

```python
import torch
from torch import nn
from huggingface_hub import hf_hub_download
from torchvision.utils import save_image
import gradio as gr

class Generator(nn.Module):
    # nc、nz、ngfについての説明は以下のリンクを参照
    # https://pytorch.org/tutorials/beginner/dcgan_faces_tutorial.html#inputs
    def __init__(self, nc=4, nz=100, ngf=64):
        super(Generator, self).__init__()
        self.network = nn.Sequential(
            nn.ConvTranspose2d(nz, ngf * 4, 3, 1, 0, bias=False),
            nn.BatchNorm2d(ngf * 4),
            nn.ReLU(True),
            nn.ConvTranspose2d(ngf * 4, ngf * 2, 3, 2, 1, bias=False),
            nn.BatchNorm2d(ngf * 2),
            nn.ReLU(True),
            nn.ConvTranspose2d(ngf * 2, ngf, 4, 2, 0, bias=False),
            nn.BatchNorm2d(ngf),
            nn.ReLU(True),
            nn.ConvTranspose2d(ngf, nc, 4, 2, 1, bias=False),
            nn.Tanh(),
        )

    def forward(self, input):
        output = self.network(input)
        return output

model = Generator()
weights_path = hf_hub_download('nateraw/cryptopunks-gan', 'generator.pth')
model.load_state_dict(torch.load(weights_path, map_location=torch.device('cpu'))) # GPUが利用できる場合は'cuda'を使用

def predict(seed, num_punks):
    torch.manual_seed(seed)
    z = torch.randn(num_punks, 100, 1, 1)
    punks = model(z)
    save_image(punks, "punks.png", normalize=True)
    return 'punks.png'

gr.Interface(
    predict,
    inputs=[
        gr.Slider(0, 1000, label='シード', value=42),
        gr.Slider(4, 64, label='Punksの数', step=1, value=10),
    ],
    outputs="image",
    examples=[[123, 15], [42, 29], [456, 8], [1337, 35]],
    cache_examples=True,
).launch()
```

---

おめでとうございます！自分でGAN駆動のCryptoPunksジェネレーターを構築し、誰でも簡単に使用できるようにするファニーなGradioインターフェースが付いています。今では[さらに多くのGANを探索](https://huggingface.co/models?other=gan)できます（または自分でトレーニング）し、さらに素晴らしいデモを作り続けることができます🤗
