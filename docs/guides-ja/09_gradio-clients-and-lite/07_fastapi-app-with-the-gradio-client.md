# Gradio Pythonクライアントを使用したWebアプリの構築

Tags: CLIENT, API, WEB APP

このガイドでは、FastAPIを使用してエンドツーエンドのWebアプリを作成することで、Gradioアプリにプログラムでリクエストを行うことができる`gradio_client`[Pythonライブラリ](getting-started-with-the-python-client/)の使用法を示します。構築するWebアプリは「Acapellify」と呼ばれ、ユーザーが動画ファイルをアップロードして、その動画から楽器音楽を取り除いたバージョンを返すことができます。生成された動画のギャラリーも表示します。

**前提条件**

始める前に、Python 3.9以降を実行していることを確認し、以下のライブラリがインストールされていることを確認してください：

- `gradio_client`
- `fastapi`
- `uvicorn`

これらは`pip`からインストールできます：

```bash
$ pip install gradio_client fastapi uvicorn
```

また、ffmpegがインストールされている必要があります。ターミナルで以下を実行して、すでにffmpegがインストールされているかどうかを確認できます：

```bash
$ ffmpeg version
```

それ以外の場合は、[これらの手順に従って](https://www.hostinger.com/tutorials/how-to-install-ffmpeg)ffmpegをインストールしてください。

## ステップ1：動画処理関数の作成

最も複雑な部分から始めましょう -- 機械学習を使用して動画から音楽を削除します。

幸いなことに、このプロセスを簡単にするための既存のスペースがあります：[https://huggingface.co/spaces/abidlabs/music-separation](https://huggingface.co/spaces/abidlabs/music-separation)。このスペースはオーディオファイルを受け取り、2つの別々のオーディオファイルを生成します：1つは楽器音楽のみ、もう1つは元のクリップ内の他のすべてのサウンドです。クライアントと併用するのに完璧です！

新しいPythonファイル（例えば`main.py`）を開き、`gradio_client`から`Client`クラスをインポートし、このスペースに接続することから始めましょう：

```py
from gradio_client import Client, handle_file

client = Client("abidlabs/music-separation")

def acapellify(audio_path):
    result = client.predict(handle_file(audio_path), api_name="/predict")
    return result[0]
```

これですべてのコードが完了します -- APIエンドポイントは2つのオーディオファイル（音楽なしのもの、音楽のみのもの）をリストで返すことに注目してください。そのため、リストの最初の要素を返すだけです。

---

**注**：これは公開スペースであるため、他のユーザーもこのスペースを使用している可能性があり、その場合、経験が遅くなる可能性があります。[Hugging Faceトークン](https://huggingface.co/settings/tokens)を使用してこのスペースを複製し、あなただけがアクセスできるプライベートスペースを作成して、キューをバイパスできます。これを行うには、上記の最初の2行を以下に置き換えるだけです：

```py
from gradio_client import Client

client = Client.duplicate("abidlabs/music-separation", token=YOUR_HF_TOKEN)
```

他のすべては同じままです！

---

さて、もちろん、動画ファイルを扱っているので、最初に動画ファイルからオーディオを抽出する必要があります。これには、オーディオおよび動画ファイルを扱う際に多くの重労働を行う`ffmpeg`ライブラリを使用します。`ffmpeg`を使用する最も一般的な方法はコマンドライン経由であり、Pythonの`subprocess`モジュールを介して呼び出します：

動画処理ワークフローは3つのステップで構成されます：

1. まず、動画ファイルパスを受け取り、`ffmpeg`を使用してオーディオを抽出します。
2. 次に、オーディオファイルを上の`acapellify()`関数に渡します。
3. 最後に、新しいオーディオを元の動画と組み合わせて、最終的なアカペラ動画を作成します。

以下がPythonの完全なコードで、`main.py`ファイルに追加できます：

```python
import subprocess
import os

def process_video(video_path):
    old_audio = os.path.basename(video_path).split(".")[0] + ".m4a"
    subprocess.run(['ffmpeg', '-y', '-i', video_path, '-vn', '-acodec', 'copy', old_audio])

    new_audio = acapellify(old_audio)

    new_video = f"acap_{video_path}"
    subprocess.call(['ffmpeg', '-y', '-i', video_path, '-i', new_audio, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-strict', 'experimental', f"static/{new_video}"])
    return new_video
```

コマンドラインパラメータのすべてを理解したい場合は、[ffmpegドキュメント](https://ffmpeg.org/ffmpeg.html)を読むことができます。これらはこのチュートリアルの範囲を超えています。

## ステップ2：FastAPIアプリの作成（バックエンドルーティング）

次に、シンプルなFastAPIアプリを作成します。FastAPIを使用したことがない場合は、[優れたFastAPIドキュメント](https://fastapi.tiangolo.com/)をチェックしてください。それ以外の場合、`main.py`に追加するこの基本テンプレートはよく馴染みがあるでしょう：

```python
import os
from fastapi import FastAPI, File, UploadFile, Request
from fastapi.responses import HTMLResponse, RedirectResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates

app = FastAPI()
os.makedirs("static", exist_ok=True)
app.mount("/static", StaticFiles(directory="static"), name="static")
templates = Jinja2Templates(directory="templates")

videos = []

@app.get("/", response_class=HTMLResponse)
async def home(request: Request):
    return templates.TemplateResponse(
        "home.html", {"request": request, "videos": videos})

@app.post("/uploadvideo/")
async def upload_video(video: UploadFile = File(...)):
    video_path = video.filename
    with open(video_path, "wb+") as fp:
        fp.write(video.file.read())

    new_video = process_video(video.filename)
    videos.append(new_video)
    return RedirectResponse(url='/', status_code=303)
```

この例では、FastAPIアプリには2つのルーティングがあります：`/`および`/uploadvideo/`。

`/`ルーティングは、アップロードされたすべての動画のギャラリーを表示するHTMLテンプレートを返します。

`/uploadvideo/`ルーティングは、`UploadFile`オブジェクトを含む`POST`リクエストを受け入れます。これはアップロードされた動画ファイルを表します。動画ファイルは`process_video()`メソッドを通じて「アカペラ化」され、出力動画はメモリにアップロードされたすべての動画を格納するリストに保存されます。

これは非常に基本的な例であり、これが本番アプリである場合、ファイルストレージ、ユーザー認証、およびセキュリティの考慮事項を処理するためのより多くのロジックを追加する必要があることに注目してください。

## ステップ3：FastAPIアプリの作成（フロントエンドテンプレート）

最後に、Webアプリケーションのフロントエンドを作成します。まず、`main.py`と同じディレクトリに`templates`というフォルダーを作成します。その後、`templates`フォルダー内にテンプレート`home.html`を作成します。以下が結果のファイル構造です：

```csv
├── main.py
├── templates
│   └── home.html
```

以下を`home.html`の内容として書き込みます：

```html
<!DOCTYPE html>
<html>
<head>
    <title>動画ギャラリー</title>
    <style>
        body { font-family: sans-serif; margin: 0; padding: 0; background-color: #f5f5f5; }
        h1 { text-align: center; margin-top: 30px; margin-bottom: 20px; }
        .gallery { display: flex; flex-wrap: wrap; justify-content: center; gap: 20px; padding: 20px; }
        .video { border: 2px solid #ccc; box-shadow: 0px 0px 10px rgba(0, 0, 0, 0.2); border-radius: 5px; overflow: hidden; width: 300px; margin-bottom: 20px; }
        .video video { width: 100%; height: 200px; }
        .video p { text-align: center; margin: 10px 0; }
        form { margin-top: 20px; text-align: center; }
        input[type="file"] { display: none; }
        .upload-btn { display: inline-block; background-color: #3498db; color: #fff; padding: 10px 20px; font-size: 16px; border: none; border-radius: 5px; cursor: pointer; }
        .upload-btn:hover { background-color: #2980b9; }
        .file-name { margin-left: 10px; }
    </style>
</head>
<body>
    <h1>動画ギャラリー</h1>
    {% if videos %}
    <div class="gallery">
        {% for video in videos %}
        <div class="video">
            <video controls>
                <source src="{{ url_for('static', path=video) }}" type="video/mp4">
                あなたのブラウザはvideoタグをサポートしていません。
            </video>
            <p>{{ video }}</p>
        </div>
        {% endfor %}
    </div>
    {% else %}
    <p>まだ動画がアップロードされていません。</p>
    {% endif %}
    <form action="/uploadvideo/" method="post" enctype="multipart/form-data">
        <label for="video-upload" class="upload-btn">動画ファイルを選択</label>
        <input type="file" name="video" id="video-upload">
        <span class="file-name"></span>
        <button type="submit" class="upload-btn">アップロード</button>
    </form>
    <script>
        // フォームで選択されたファイル名を表示
        const fileUpload = document.getElementById("video-upload");
        const fileName = document.querySelector(".file-name");
        fileUpload.addEventListener("change", (e) => {
            fileName.textContent = e.target.files[0].name;
        });
    </script>
</body>
</html>
```

## ステップ4：FastAPIアプリの実行

最後に、Gradio Pythonクライアントによって駆動されるFastAPIアプリを実行する準備が整いました！

ターミナルを開き、`main.py`を含むディレクトリに移動します。その後、ターミナルで次のコマンドを実行します：

```bash
$ uvicorn main:app
```

以下のような出力が表示されるはずです：

```csv
Loaded as API: https://abidlabs-music-separation.hf.space ✔
INFO:     Started server process [1360]
INFO:     Waiting for application startup.
INFO:     Application startup complete.
INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
```

これですべてです！動画のアップロードを開始し、「アカペラ化された」動画を返します（動画の長さに依存して処理に数秒から数分かかる場合があります）。2つの動画をアップロードした後のUIの外観：

![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/gradio-guides/acapellify.png)

プロジェクトでGradio Pythonクライアントの使用方法について詳しく知りたい場合は、[専用のガイドをお読みください](/guides/getting-started-with-the-python-client/)。
