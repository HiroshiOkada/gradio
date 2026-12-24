# バックグラウンドタスクの実行

関連スペース: https://huggingface.co/spaces/freddyaboulton/gradio-google-forms
Tags: TASKS, SCHEDULED, TABULAR, DATA

## はじめに

このガイドでは、Gradioアプリからバックグラウンドタスクを実行する方法について説明します。バックグラウンドタスクは、アプリのリクエストレスポンスライフサイクルの外で、一度または周期的なスケジュールで実行したい操作です。バックグラウンドタスクの例には、外部データベースへのデータの定期的な同期や、モデル予測のレポートをメールで送信することが含まれます。

## 概要

Gradioライブラリのユーザーからフィードバックを収集するシンプルな「Googleフォームスタイル」のアプリケーションを作成します。ローカルsqliteデータベースを使用してデータを保存しますが、データベースの状態を[HuggingFaceデータセット](https://huggingface.co/datasets)と定期的に同期し、ユーザーレビューが常にバックアップされるようにします。同期は、60秒ごとに実行されるバックグラウンドタスクで発生します。

デモの終わりには、以下の完全に動作するアプリケーションが完成します：

<gradio-app space="freddyaboulton/gradio-google-forms"> </gradio-app>

## ステップ1 - データベースロジックの作成 💾

アプリケーションは、レビュアーの名前、Gradioに対する1〜5の尺度での評価、およびライブラリについて共有したいコメントを保存します。このデータを保存するためのデータベーステーブルを作成するコードを書きましょう。また、そのテーブルにレビューを挿入し、最新の10件のレビューを取得する関数も書きます。

`sqlite3`ライブラリを使用してsqliteデータベースに接続しますが、Gradioはあらゆるライブラリで動作します。

コードは以下のようになります：

```python
DB_FILE = "./reviews.db"
db = sqlite3.connect(DB_FILE)

# テーブルが存在しない場合は作成
try:
    db.execute("SELECT * FROM reviews").fetchall()
    db.close()
except sqlite3.OperationalError:
    db.execute(
        '''
        CREATE TABLE reviews (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
                              created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
                              name TEXT, review INTEGER, comments TEXT)
        ''')
    db.commit()
    db.close()

def get_latest_reviews(db: sqlite3.Connection):
    reviews = db.execute("SELECT * FROM reviews ORDER BY id DESC limit 10").fetchall()
    total_reviews = db.execute("Select COUNT(id) from reviews").fetchone()[0]
    reviews = pd.DataFrame(reviews, columns=["id", "date_created", "name", "review", "comments"])
    return reviews, total_reviews


def add_review(name: str, review: int, comments: str):
    db = sqlite3.connect(DB_FILE)
    cursor = db.cursor()
    cursor.execute("INSERT INTO reviews(name, review, comments) VALUES(?,?,?)", [name, review, comments])
    db.commit()
    reviews, total_reviews = get_latest_reviews(db)
    db.close()
    return reviews, total_reviews
```

Gradioアプリケーションが読み込まれたときに最新のレビューを読み込む関数も書きましょう：

```python
def load_data():
    db = sqlite3.connect(DB_FILE)
    reviews, total_reviews = get_latest_reviews(db)
    db.close()
    return reviews, total_reviews
```

## ステップ2 - Gradioアプリの作成 ⚡

データベースロジックを定義したので、Gradioを使用してユーザーにフィードバックを求める動的なウェブページを作成できます！

```python
with gr.Blocks() as demo:
    with gr.Row():
        with gr.Column():
            name = gr.Textbox(label="名前", placeholder="お名前は何ですか？")
            review = gr.Radio(label="Gradioの使用にどのくらい満足していますか？", choices=[1, 2, 3, 4, 5])
            comments = gr.Textbox(label="コメント", lines=10, placeholder="Gradioについてのフィードバックがありますか？")
            submit = gr.Button(value="フィードバックを送信")
        with gr.Column():
            data = gr.Dataframe(label="最近作成された10件の行")
            count = gr.Number(label="レビューの総数")
    submit.click(add_review, [name, review, comments], [data, count])
    demo.load(load_data, None, [data, count])
```

## ステップ3 - HuggingFaceデータセットとの同期 🤗

ステップ2の後に`demo.launch()`を呼び出して、完全に機能するアプリケーションを作成できます。ただし、データはマシンのローカルに保存されます。sqliteファイルが偶然に削除されると、すべてのレビューを失う可能性があります！データをHuggingFaceハブのデータセットにバックアップしましょう。

続行する前に、[こちら](https://huggingface.co/datasets)でデータセットを作成してください。

スクリプトの**上部**で、[huggingface hubクライアントライブラリ](https://huggingface.co/docs/huggingface_hub/index)を使用してデータセットに接続し、最新のバックアップを取得します。

```python
TOKEN = os.environ.get('HUB_TOKEN')
repo = huggingface_hub.Repository(
    local_dir="data",
    repo_type="dataset",
    clone_from="<データセットの名前>",
    use_auth_token=TOKEN
)
repo.git_pull()

shutil.copyfile("./data/reviews.db", DB_FILE)
```

上記のコードを機能させるには、HuggingFaceの「Settings」タブからアクセストークンを取得する必要があります。スクリプトでは、トークンは環境変数経由で安全にアクセスされます。

![access_token](https://github.com/gradio-app/gradio/blob/main/guides/assets/access_token.png?raw=true)

これで、ローカルデータベースをデータセットハブに60秒ごとに同期するバックグラウンドタスクを作成します。スケジュール処理を処理するために[AdvancedPythonScheduler](https://apscheduler.readthedocs.io/en/3.x/)を使用します。ただし、これだけが利用可能なタスクスケジューリングライブラリではありません。快適なものを使用して構いません。

データをバックアップする関数は以下のようになります：

```python
from apscheduler.schedulers.background import BackgroundScheduler

def backup_db():
    shutil.copyfile(DB_FILE, "./data/reviews.db")
    db = sqlite3.connect(DB_FILE)
    reviews = db.execute("SELECT * FROM reviews").fetchall()
    pd.DataFrame(reviews).to_csv("./data/reviews.csv", index=False)
    print("データベースを更新中")
    repo.push_to_hub(blocking=False, commit_message=f"{datetime.datetime.now()}にデータを更新")


scheduler = BackgroundScheduler()
scheduler.add_job(func=backup_db, trigger="interval", seconds=60)
scheduler.start()
```

## ステップ4（ボーナス）- HuggingFace Spacesへのデプロイ

HuggingFaceの[Spaces](https://huggingface.co/spaces)プラットフォームを使用して、このアプリケーションを無料でデプロイできます✨

Spacesを使用したことがない場合は、[こちら](/using_hugging_face_integrations)の前のガイドに従ってください。ガイドで`HUB_TOKEN`環境変数をシークレットとして使用する必要があります。

## 結論

おめでとうございます！Gradioアプリからスケジュールでバックグラウンドタスクを実行する方法がわかりました⏲️。

Spacesで実行されているアプリケーションは[こちら](https://huggingface.co/spaces/freddyaboulton/gradio-google-forms)でご覧いただけます。完全なコードは[こちら](https://huggingface.co/spaces/freddyaboulton/gradio-google-forms/blob/main/app.py)です。
