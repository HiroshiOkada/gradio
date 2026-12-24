# GradioとW&Bの統合

関連スペース: https://huggingface.co/spaces/akhaliq/JoJoGAN
Tags: WANDB, SPACES
Gradioチームによって貢献

## はじめに

このガイドでは、以下の内容について説明します：

- Gradio、Hugging Faceスペース、Wandbの紹介
- JoJoGANのWandb統合を使用してGradioデモをセットアップする方法
- wandbで実験を追跡した後、Hugging FaceのWandb組織に独自のGradioデモを貢献する方法

## Wandbとは？

Weights and Biases（W&B）は、データサイエンティストや機械学習サイエンティストが、トレーニングから本番まであらゆる段階で機械学習実験を追跡できるようにします。あらゆるメトリクスをサンプルで集約し、以下のようにカスタマイズ可能で検索可能なダッシュボードのパネルに表示できます：

<img alt="Screen Shot 2022-08-01 at 5 54 59 PM" src="https://user-images.githubusercontent.com/81195143/182252755-4a0e1ca8-fd25-40ff-8c91-c9da38aaa9ec.png">

## Hugging FaceスペースとGradioとは？

### Gradio

Gradioを使用すると、ユーザーは数行のPythonコードだけで機械学習モデルをウェブアプリとしてデモできます。GradioはあらゆるPython関数（機械学習モデルの推論関数など）をユーザーインターフェースにラップし、デモはJupyterノートブック、Colabノートブック内で起動でき、また自分のウェブサイトに埋め込んでHugging Faceスペースで無料でホストできます。

[こちら](https://gradio.app/getting_started)から始めましょう。

### Hugging Faceスペース

Hugging FaceスペースはGradioデモの無料ホスティングオプションです。スペースには3つのSDKオプションがあります：Gradio、Streamlit、およびStatic HTMLデモ。スペースは公開または非公開にでき、ワークフローはGitHubリポジトリに似ています。Hugging Faceには現在2000以上のスペースがあります。スペースの詳細については[こちら](https://huggingface.co/spaces/launch)をご覧ください。

## JoJoGANのGradioデモのセットアップ

次に、独自のJoJoGANでこれを行う方法を説明します。このチュートリアルの目的で、W&BとGradioの初心者であることを前提とします。

始めましょう！

1. W&Bアカウントを作成

    既に持っていない場合は、[これらの簡単な手順](https://app.wandb.ai/login)に従って無料アカウントを作成してください。数分もかかりません。完了したら（または既にアカウントを持っている場合は）、次にクイックColabを実行します。

2. Colabを開き、GradioとW&Bをインストール

    いくつかの minor な変更を加えたJoJoGANリポジトリで提供されるColabに沿って進めます。W&BとGradioをより効果的に使用します。

    [![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/mchong6/JoJoGAN/blob/main/stylize.ipynb)

    先頭にGradioとWandbをインストールします：

    ```sh
    pip install gradio wandb
    ```

3. StyleGANのファインチューニングとW&B実験追跡

    次のステップでは、実験を追跡するためのW&Bダッシュボードと、Hugging FaceスペースでホストされているGradioデモからドロップダウンメニューで事前学習済みモデルを選択するためのGradioパネルが開きます。そのためのコードは以下の通りです：

    ```python
    alpha =  1.0
    alpha = 1-alpha

    preserve_color = True
    num_iter = 100
    log_interval = 50

    samples = []
    column_names = ["参照 (y)", "スタイルコード(w)", "リアルフェイス画像(x)"]

    wandb.init(project="JoJoGAN")
    config = wandb.config
    config.num_iter = num_iter
    config.preserve_color = preserve_color
    wandb.log(
    {"スタイル参照": [wandb.Image(transforms.ToPILImage()(target_im))]},
    step=0)

    # 知覚損失のために識別子をロード
    discriminator = Discriminator(1024, 2).eval().to(device)
    ckpt = torch.load('models/stylegan2-ffhq-config-f.pt', map_location=lambda storage, loc: storage)
    discriminator.load_state_dict(ckpt["d"], strict=False)

    # ジェネレーターをリセット
    del generator
    generator = deepcopy(original_generator)

    g_optim = optim.Adam(generator.parameters(), lr=2e-3, betas=(0, 0.99))

    # プラス plausible リアル画像 -> フェイク画像を生成するためのレイヤーの交換
    if preserve_color:
        id_swap = [9,11,15,16,17]
    else:
        id_swap = list(range(7, generator.n_latent))

    for idx in tqdm(range(num_iter)):
        mean_w = generator.get_latent(torch.randn([latents.size(0), latent_dim]).to(device)).unsqueeze(1).repeat(1, generator.n_latent, 1)
        in_latent = latents.clone()
        in_latent[:, id_swap] = alpha*latents[:, id_swap] + (1-alpha)*mean_w[:, id_swap]

        img = generator(in_latent, input_is_latent=True)

        with torch.no_grad():
            real_feat = discriminator(targets)
        fake_feat = discriminator(img)

        loss = sum([F.l1_loss(a, b) for a, b in zip(fake_feat, real_feat)])/len(fake_feat)

        wandb.log({"loss": loss}, step=idx)
        if idx % log_interval == 0:
            generator.eval()
            my_sample = generator(my_w, input_is_latent=True)
            generator.train()
            my_sample = transforms.ToPILImage()(utils.make_grid(my_sample, normalize=True, range=(-1, 1)))
            wandb.log(
            {"現在のスタイライズ": [wandb.Image(my_sample)]},
            step=idx)
        table_data = [
                wandb.Image(transforms.ToPILImage()(target_im)),
                wandb.Image(img),
                wandb.Image(my_sample),
            ]
        samples.append(table_data)

        g_optim.zero_grad()
        loss.backward()
        g_optim.step()

    out_table = wandb.Table(data=samples, columns=column_names)
    wandb.log({"現在のサンプル": out_table})
    ```

4. モデルの保存、ダウンロード、ロード

    モデルを保存およびダウンロードする方法：

    ```python
    from PIL import Image
    import torch
    torch.backends.cudnn.benchmark = True
    from torchvision import transforms, utils
    from util import *
    import math
    import random
    import numpy as np
    from torch import nn, autograd, optim
    from torch.nn import functional as F
    from tqdm import tqdm
    import lpips
    from model import *
    from e4e_projection import projection as e4e_projection
    
    from copy import deepcopy
    import imageio
    
    import os
    import sys
    import torchvision.transforms as transforms
    from argparse import Namespace
    from e4e.models.psp import pSp
    from util import *
    from huggingface_hub import hf_hub_download
    from google.colab import files
    
    torch.save({"g": generator.state_dict()}, "your-model-name.pt")
    
    files.download('your-model-name.pt')
    
    latent_dim = 512
    device="cuda"
    model_path_s = hf_hub_download(repo_id="akhaliq/jojogan-stylegan2-ffhq-config-f", filename="stylegan2-ffhq-config-f.pt")
    original_generator = Generator(1024, latent_dim, 8, 2).to(device)
    ckpt = torch.load(model_path_s, map_location=lambda storage, loc: storage)
    original_generator.load_state_dict(ckpt["g_ema"], strict=False)
    mean_latent = original_generator.mean_latent(10000)
    
    generator = deepcopy(original_generator)
    
    ckpt = torch.load("/content/JoJoGAN/your-model-name.pt", map_location=lambda storage, loc: storage)
    generator.load_state_dict(ckpt["g"], strict=False)
    generator.eval()
    
    plt.rcParams['figure.dpi'] = 150
    
    transform = transforms.Compose(
        [
            transforms.Resize((1024, 1024)),
            transforms.ToTensor(),
            transforms.Normalize((0.5, 0.5, 0.5), (0.5, 0.5, 0.5)),
        ]
    )
    
    def inference(img):
        img.save('out.jpg')
        aligned_face = align_face('out.jpg')
    
        my_w = e4e_projection(aligned_face, "out.pt", device).unsqueeze(0)
        with torch.no_grad():
            my_sample = generator(my_w, input_is_latent=True)
    
        npimage = my_sample[0].cpu().permute(1, 2, 0).detach().numpy()
        imageio.imwrite('filename.jpeg', npimage)
        return 'filename.jpeg'
    ```

5. Gradioデモの構築

    ```python
    import gradio as gr
    
    title = "JoJoGAN"
    description = "JoJoGAN: One Shot Face Stylization 用のGradioデモ。使用するには、画像をアップロードするか、例のいずれかをクリックして読み込んでください。以下のリンクを参照してください。"
    
    demo = gr.Interface(
        inference,
        gr.Image(type="pil"),
        gr.Image(type="file"),
        title=title,
        description=description
    )
    
    demo.launch(share=True)
    ```

6. GradioをW&Bダッシュボードに統合

    最後のステップ -- GradioデモをW&Bダッシュボードと統合するのは、たった1行のコードだけです：

    ```python
    demo.integrate(wandb=wandb)
    ```

    `integrate`を呼び出すと、デモが作成され、ダッシュボードやレポートに統合できます。

    W&B外のWebコンポーネントを使用する場合、`gradio-app`タグを使用して、誰でもGradioデモをHFスペースからブログ、ウェブサイト、ドキュメントなどに直接埋め込めます：

    ```html
    <gradio-app space="akhaliq/JoJoGAN"> </gradio-app>
    ```

7. （オプション）GradioアプリにW&Bプロットを埋め込む

    W&BプロットをGradioアプリ内に埋め込むことも可能です。その場合、プロットのW&Bレポートを作成し、`gr.HTML`ブロック内でGradioアプリに埋め込むことができます。

    レポートは公開必要があり、以下のようにURLをiFrameでラップする必要があります：

    ```python
    import gradio as gr
    
    def wandb_report(url):
        iframe = f'<iframe src={url} style="border:none;height:1024px;width:100%">'
        return gr.HTML(iframe)
    
    with gr.Blocks() as demo:
        report_url = 'https://wandb.ai/_scott/pytorch-sweeps-demo/reports/loss-22-10-07-16-00-17---VmlldzoyNzU2NzAx'
        report = wandb_report(report_url)
    
    demo.launch(share=True)
    ```

## 結論

GradioデモをW&Bレポートに埋め込むこのクイックデモを楽しんでいただけたことを願っています！最後までありがとうございます。要約：

- JoJoGANのファインチューニングには、単一の参考画像のみが必要で、通常ColabのGPUで約1分かかります。トレーニング後、スタイルはあらゆる入力画像に適用できます。論文で詳しく読む。

- W&Bは、Colabに数行のコードを追加するだけで実験を追跡し、シングルで一元化されたダッシュボードで実験を可視化、ソート、理解できます。

- Gradioは、モデルをユーザーフレンドリなインターフェースでデモし、ウェブ上のどこにでも共有できます。

## Wandb組織のHFスペースにGradioデモを貢献する方法

- [こちら](https://huggingface.co/join)でHugging Faceにアカウントを作成
- あなたのユーザー名の下にGradioデモを追加。Hugging FaceでのGradioデモのセットアップについては、この[コース](https://huggingface.co/course/chapter9/4?fw=pt)を参照
- [こちら](https://huggingface.co/wandb)でwandb組織への参加をリクエスト
- 承認されたら、モデルをあなたのユーザー名からWandb組織に转移
