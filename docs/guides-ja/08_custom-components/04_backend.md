# バックエンド 🐍

このガイドでは、カスタムコンポーネントのバックエンド処理を実装するために必要なすべての情報をカバーします。

## 継承するクラス

すべてのコンポーネントは、3つのクラスのいずれかから継承します：`Component`、`FormComponent`、または`BlockContext`。
コンポーネントが他のすべてのGradioコンポーネントと同様に動作するように、いずれかから継承する必要があります。
`gradio cc create --template`でテンプレートから始めると、テンプレートが正しいものを使用するため、どちらを選ぶか心配する必要はありません。
完全性を保つために、また、ゼロから独自のコンポーネントを作成する必要がある場合に備えて、各クラスが何のために使用されるかを説明します。

* `FormComponent`: 他の`FormComponents`と同じ`Form`レイアウトにコンポーネントをグループ化したい場合に使用します。`Slider`、`Textbox`、`Number`コンポーネントはすべて`FormComponents`です。
* `BlockContext`: コンポーネントを他のコンポーネント「内」に配置したい場合に使用します。これにより、`with MyComponent() as component:`構文が有効になります。
* `Component`: その他のすべてのケースで使用します。

ヒント: コンポーネントがストリーミング出力をサポートする場合、`StreamingOutput`クラスから継承します。

ヒント: `BlockContext`から継承する場合は、メタクラスを`ComponentMeta`に設定する必要があります。以下に例を示します。

```python
from gradio.blocks import BlockContext
from gradio.component_meta import ComponentMeta



@document()
class Row(BlockContext, metaclass=ComponentMeta):
    pass
```

## 実装する必要のあるメソッド

これらのクラスのいずれかから継承すると、次のメソッドを実装する必要があります。
そうしないと、Pythonインタープリタがコンポーネントをインスタンス化する際にエラーを発生させます！

### `preprocess`と`postprocess`

[主要コンセプト](./key-component-concepts#the-value-and-how-it-is-preprocessed-postprocessed)ガイドで説明されています。
フロントエンドから送信されたデータをPython関数が期待するフォーマットに変換します。

```python
    def preprocess(self, x: Any) -> Any:
        """
        フロントエンドのウェブフレンドリー（通常JSON）の値を、Python関数が期待するフォーマットに変換します。
        """
        return x

    def postprocess(self, y):
        """
        Python関数によって返されたデータを、フロントエンドが期待するウェブフレンドリー（通常JSON）の値に変換します。
        """
        return y
```

### `process_example`

元のPython値を受け取り、アプリの例プレビューに表示されるように修正された値を返します。
提供されていない場合、`.postprocess()`メソッドが代わりに使用されます。以下は`SimpleDropdown`コンポーネントの例です。

```python
def process_example(self, input_data):
    return next((c[0] for c in self.choices if c[1] == input_data), None)
```

`self.choices`が（`display_name`、`value`）に対応するタプルのリストであるため、これはユーザーが提供する値を表示値に変換します（または、値が`self.choices`に存在しない場合、`None`に変換されます）。


### `api_info`

`preprocess`が期待する値のJSON-schema表現。
これはgradioクライアントを介したAPI使用を支援します。
コンポーネントが`data_model`を指定している場合、自分で実装する必要はありません。
以下のセクションの`data_model`を参照してください。

```python
def api_info(self) -> dict[str, list[str]]:
    """
    `preprocess`が期待する値と`postprocess`が返す値のJSON-schema表現。
    """
    pass
```

### `example_payload`

コンポーネントの例のペイロード、例えば、コンポーネントの`.preprocess()`メソッドに渡せるもの。
例入力は、カスタムコンポーネントを使用するGradioアプリの`View API`ページに表示されます。
JSONシリアライズ可能である必要があります。コンポーネントがファイルを期待する場合、パブリックにアクセス可能なURLを使用するのが最適です。

```python
def example_payload(self) -> Any:
    """
    API使用のためのこのコンポーネントの例入力。JSONシリアライズ可能である必要があります。
    """
    pass
```

### `example_value`

コンポーネントの例の値、例えば、コンポーネントの`.postprocess()`メソッドに渡せるもの。
これは、カスタムコンポーネント開発で作成されるデフォルトアプリで例の値として使用されます。

```python
def example_payload(self) -> Any:
    """
    API使用のためのこのコンポーネントの例入力。JSONシリアライズ可能である必要があります。
    """
    pass
```

### `flag`

フラギングに使用される`csv`または`json`ファイルに保存できるフォーマットでコンポーネントの値を書き込みます。
コンポーネントが`data_model`を指定している場合、自分で実装する必要はありません。
以下のセクションの`data_model`を参照してください。

```python
def flag(self, x: Any | GradioDataModel, flag_dir: str | Path = "") -> str:
    pass
```

### `read_from_flag`
フラギングに使用される`csv`または`json`ファイルに保存されたフォーマットから、コンポーネントのPython`value`に変換します。
コンポーネントが`data_model`を指定している場合、自分で実装する必要はありません。
以下のセクションの`data_model`を参照してください。

```python
def read_from_flag(
    self,
    x: Any,
) -> GradioDataModel | Any:
    """
    csvまたはjsonlファイルのデータをコンポーネント状態に変換します。
    """
    return x
```

## `data_model`

`data_model`は、フロントエンドに保存されるコンポーネント値の期待データフォーマットを定義する方法です。
`preprocess`メソッドが期待するデータフォーマットと`postprocess`メソッドが返すフォーマットを指定します。
コンポーネントに`data_model`を定義する必要はありませんが、カスタムコンポーネントの作成プロセスを大幅に簡素化します。
カスタムコンポーネントを定義する場合、4つのメソッドのみを実装する必要があります - `preprocess`、`postprocess`、`example_payload`、および`example_value`！

`data_model`は、[pydanticモデル](https://docs.pydantic.dev/latest/concepts/models/#basic-model-usage)を定義することで定義します。これは`GradioModel`または`GradioRootModel`のいずれかを継承します。

これは例で最もよく説明されます。動画を2つのキー`video`と`subtitles`を持つJSONオブジェクトとして保存するコア`Video`コンポーネントを見てみましょう。これらは別のファイルを指します。

```python
from gradio.data_classes import FileData, GradioModel

class VideoData(GradioModel):
    video: FileData
    subtitles: Optional[FileData] = None

class Video(Component):
    data_model = VideoData
```

これらの4行のコードを追加するだけで、コンポーネントはAPI使用、フラギングメソッド、および例キャッシュメソッドに必要なメソッドを自動的に実装します！
さらに、コードの自己文書化という利点もあります。
あなたのコンポーネントコードを読む人は、必要なデータが正確に分かります。

ヒント: コンポーネントがフロントエンドからファイルをアップロードすることを期待する場合、`FileData`モデルを使用してファイルを型付けする必要があります！次のセクションで説明します。

ヒント: pydanticドキュメントは[こちら](https://docs.pydantic.dev/latest/concepts/models/#basic-model-usage)をお読みください。

`GradioModel`と`GradioRootModel`の違いは、`RootModel`がデータをディクショナリにシリアライズしないことです。
例えば、`Names`モデルはデータを`{'names': ['freddy', 'pete']}にシリアライズしますが、`NamesRoot`モデルは`['freddy', 'pete']`にシリアライズします。

```python
from typing import List

class Names(GradioModel):
    names: List[str]

class NamesRoot(GradioRootModel):
    root: List[str]
```

コンポーネントが「複雑な」JSONデータ構造を期待しない場合でも、`GradioRootModel`を定義するメリットがあります。これにより、APIとフラギングメソッドを実装する必要がなくなります。

ヒント: Pythonのtypingライブラリのクラスを使用してモデルを型付けします。例えば、`list`ではなく`List`を使用。

## ファイルの処理

コンポーネントが入力としてアップロードされたファイルを期待する場合、または保存されたファイルをフロントエンドに返す場合、**必ず**`FileData`を使用して`data_model`でファイルを型付けする必要があります。

`FileData`を使用する場合：

* Gradioは、このファイルをフロントエンドに提供することを許可する必要があることを認識します。Gradioは、サーバーを実行しているコンピュータでの任意のファイルを提供するリクエストを自動的にブロックします。

* Gradioは、ファイルの重複コピーが保存されないように、自動的にファイルをキャッシュに配置します。

* クライアントライブラリは、リクエストを送信する前に入力ファイルをアップロードする必要があることを自動的に認識します。また、ファイルを自動的にダウンロードします。

`FileData`を使用しない場合、コンポーネントは期待どおりに機能しません！


## コンポーネントへのイベントトリガーの追加

コンポーネントのイベントトリガーは、`EVENTS`クラス属性で定義されます。
これは、イベントの文字列名を含むリストです。
このリストにイベントを追加すると、同じ名前のメソッドが自動的にコンポーネントに追加されます！

`gradio.events`から`Events`列挙型をインポートして、コアGradioコンポーネントで使用される一般的なイベントにアクセスできます。

例えば、次のコードは`MyComponent`クラスに`text_submit`、`file_upload`、`change`メソッドを定義します。

```python
from gradio.events import Events
from gradio.components import FormComponent

class MyComponent(FormComponent):

    EVENTS = [
        "text_submit",
        "file_upload",
        Events.change
    ]
```

ヒント: JavaScriptコードでもこれらのイベントを処理することを忘れないでください！

## 結論
