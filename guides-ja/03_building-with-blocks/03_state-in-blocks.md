# 状態の管理

`gr.Blocks()`を使用してGradioアプリケーションを構築する場合、ユーザー間で特定の値を共有したい（例えば、ページへの訪問者数）場合があります。または、特定の対話にわたって単一ユーザーの値を永続化したい（例えば、チャット履歴）場合があります。これは**状態**と呼ばれ、Gradioアプリケーションで状態を管理する方法には3つの一般的な方法があります：

* **グローバルステート**: Gradioアプリケーションの実行中に、Gradioアプリケーションのすべてのユーザー間で値を永続化して共有
* **セッションステート**: ユーザーがGradioアプリケーションを単一セッションで使用している間に、各ユーザーの値を永続化。ページを更新した場合、セッションステートはリセットされます。
* **ブラウザステート**: ブラウザのlocalStorageに各ユーザーの値を永続化し、ページが更新または閉じられた後もデータを永続化できるようにします。

## グローバルステート

Gradioアプリのグローバルステートは非常にシンプルです：関数の外で作成された任意の変数は、すべてのユーザー間でグローバルに共有されます。

これにより、外部サービスなしでグローバルステートを非常に簡単に管理できます。例えば、このアプリケーションでは、`visitor_count`変数はすべてのユーザー間で共有されます

```py
import gradio as gr

# すべてのユーザーで共有
visitor_count = 0

def increment_counter():
    global visitor_count
    visitor_count += 1
    return visitor_count

with gr.Blocks() as demo:    
    number = gr.Textbox(label="Total Visitors", value="Counting...")
    demo.load(increment_counter, inputs=None, outputs=number)

demo.launch()
```

これは、ユーザー間で値を共有_したくない_場合は、関数_内_で宣言すべきであることを意味します。ただし、チャット履歴のように、関数呼び出し間で値を共有する必要がある場合はどうでしょうか？その場合、状態を管理するために後続のアプローチのいずれかを使用する必要があります。

## セッションステート

Gradioはセッションステートをサポートしています。ページセッション内の複数の送信にわたってデータが保持されます。再確認しますが、セッションデータはモデルの異なるユーザー間で_共有されず_、ユーザーがページを更新してGradioアプリを再読込みした場合も_永続化されません_。セッションステートにデータを保存するには、次の3つを行う必要があります：

1. `gr.State()`オブジェクトを作成します。この状態オブジェクトにデフォルト値がある場合は、コンストラクタに渡します。`gr.State`オブジェクトは[deepcopy可能](https://docs.python.org/3/library/copy.html)である必要があることに注意してください。そうでない場合は、後述する異なるアプローチを使用する必要があります。
2. イベントリスナーでは、必要に応じて`State`オブジェクトを入力と出力として配置します。
3. イベントリスナー関数では、変数を入力パラメータと戻り値の両方に追加します。

簡単な例を見てみましょう。以下では、カートにアイテムを追加するシンプルなチェックアウトアプリがあります。カートのサイズも確認できます。

$code_simple_state

状態を使用してこれを実現する方法に注目してください：

1. カートのアイテムを`gr.State()`オブジェクトに保存します。ここでは空のリストとして初期化されています。
2. カートにアイテムを追加する場合、イベントリスナーはカートを入力と出力の両方に使用します。すべてのアイテムが含まれた更新されたカートを返します。
3. カートに`.change`リスナーをアタッチでき、そのリスナーは状態変数を入力としても使用します。

`gr.State`を、あらゆる種類の値を保存できる見えないGradioコンポーネントとして考えることができます。ここでは、`cart`はフロントエンドに表示されませんが、計算に使用されます。

状態変数の`.change`リスナーは、任意のイベントリスナーが状態変数の値を変更した後にトリガーされます。状態変数がシーケンス（`list`、`set`、または`dict`）を保持する場合、内部の要素のいずれかが変更されると変更がトリガーされます。オブジェクトまたはプリミティブを保持する場合、値の**ハッシュ**が変更された場合に変更がトリガーされます。したがって、カスタムクラスを定義し、そのクラスのインスタンスである`gr.State`変数を作成する場合は、クラスに適切な`__hash__`実装が含まれていることを確認してください。

セッションState変数の値は、ユーザーがページを更新したときにクリアされます。この値は、ユーザーがタブを閉じた後、60分間、アプリのバックエンドに保存されます（これは`gr.Blocks`の`delete_cache`パラメータで設定できます）。

[ドキュメント](https://gradio.app/docs/gradio/state)で`State`について詳しく学ぶことができます。

**deepcopyできないオブジェクトはどうなるでしょうか？**

前述したように、`gr.State`に保存される値は[deepcopy可能](https://docs.python.org/3/library/copy.html)である必要があります。deepcopyできない複雑なオブジェクトを扱っている場合、ユーザーの`session_hash`を手動で読み取り、各ユーザーのオブジェクトのインスタンスを含むグローバル`ディクショナリ`を保存するという異なるアプローチを取ることができます。以下のようにします：

```py
import gradio as gr

class NonDeepCopyable:
    def __init__(self):
        from threading import Lock
        self.counter = 0
        self.lock = Lock()  # Lockオブジェクトはdeepcopyできません
    
    def increment(self):
        with self.lock:
            self.counter += 1
            return self.counter

# ユーザー固有のインスタンスを保存するためのグローバルディクショナリ
instances = {}

def initialize_instance(request: gr.Request):
    instances[request.session_hash] = NonDeepCopyable()
    return "Session initialized!"

def cleanup_instance(request: gr.Request):
    if request.session_hash in instances:
        del instances[request.session_hash]

def increment_counter(request: gr.Request):
    if request.session_hash in instances:
        instance = instances[request.session_hash]
        return instance.increment()
    return "Error: Session not initialized"

with gr.Blocks() as demo:
    output = gr.Textbox(label="Status")
    counter = gr.Number(label="Counter Value")
    increment_btn = gr.Button("Increment Counter")
    increment_btn.click(increment_counter, inputs=None, outputs=counter)
    
    # ページ読み込み時にインスタンスを初期化
    demo.load(initialize_instance, inputs=None, outputs=output)    
    # ページが閉じられた/更新されたときにインスタンスをクリーンアップ
    demo.unload(cleanup_instance)    

demo.launch()
```

## ブラウザステート

Gradioはブラウザステートもサポートしており、データはページが更新または閉じられた後もブラウザのlocalStorageに永続化されます。これは、ユーザー設定、設定、APIキー、またはセッション間で永続化されるべきその他のデータを保存する場合に役立ちます。ローカルステートを使用するには：

1. `gr.BrowserState`オブジェクトを作成します。初期デフォルト値と、ブラウザのlocalStorageでデータを識別するキーを任意で提供できます。
2. イベントリスナー入出力として通常の`gr.State`コンポーネントとして使用します。

ユーザーのユーザー名とパスワードをセッション間で保存する簡単な例を示します：

$code_browserstate

注: `gr.BrowserState`に保存される値は、Gradioアプリが再起動した場合、永続化されません。永続化するには、`gr.BrowserState`コンポーネントに特定の`storage_key`と`secret`をハードコードし、同じサーバー名とサーバーポートでGradioアプリを再起動します。ただし、これは信頼できるGradioアプリを実行している場合のみ行われるべきです。原則として、これにより1つのGradioアプリが別のGradioアプリによって作成されたlocalStorageデータにアクセスできるようになる可能性があるからです。
