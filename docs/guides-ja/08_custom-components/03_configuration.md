# カスタムコンポーネントの設定

カスタムコンポーネントのワークフローは、開発者がカスタムコンポーネントを開発する際に決定する必要がある数を減らすために[規約による設定](https://en.wikipedia.org/wiki/Convention_over_configuration)に焦点を当てています。
とはいえ、カスタムコンポーネントパッケージとディレクトリの一部の側面を設定することはまだできます。
このガイドでは、その方法について解説します。

## パッケージ名

デフォルトでは、すべてのカスタムコンポーネントパッケージは`gradio_<component-name>`と呼ばれ、`component-name`はコンポーネントのPythonクラスの小文字の名前です。

例として、コンポーネントの名前を`gradio_mytextbox`から`supertextbox`に変更する方法を walkthrough します。

1. `pyproject.toml`ファイル内の`name`を変更します。

```bash
[project]
name = "supertextbox"
```

2. `pyproject.toml`内の`gradio_<component-name>`のすべての発生を`<component-name>`に変更します

```bash
[tool.hatch.build]
artifacts = ["/backend/supertextbox/templates", "*.pyi"]

[tool.hatch.build.targets.wheel]
packages = ["/backend/supertextbox"]
```

3. `backend/`内の`gradio_<component-name>`ディレクトリを`<component-name>`にリネームします

```bash
mv backend/gradio_mytextbox backend/supertextbox
```

ヒント: `demo/app.py`のインポート文を変更することを忘れないでください！

## トップレベルPythonエクスポート

デフォルトでは、カスタムコンポーネントのPythonクラスのみにトップレベルエクスポートがあります。
これは、ユーザーが`from gradio_<component-name> import ...`と入力した場合、利用可能なクラスはカスタムコンポーネントクラスのみであることを意味します。
より多くのクラスをトップレベルエクスポートとして追加するには、`__init__.py`の`__all__`プロパティを変更します

```python
from .mytextbox import MyTextbox
from .mytextbox import AdditionalClass, additional_function

__all__ = ['MyTextbox', 'AdditionalClass', 'additional_function']
```

## Python依存関係

`pyproject.toml`の`dependencies`キーを変更して、Python依存関係を追加できます

```bash
dependencies = ["gradio", "numpy", "PIL"]
```

ヒント: 依存関係を追加したときは、`gradio cc install`を実行することを忘れないでください！

## JavaScript依存関係

`frontend/package.json`の`"dependencies"`キーを変更して、JavaScript依存関係を追加できます

```json
"dependencies": {
    "@gradio/atoms": "0.2.0-beta.4",
    "@gradio/statustracker": "0.3.0-beta.6",
    "@gradio/utils": "0.2.0-beta.4",
    "your-npm-package": "<version>"
}
```

## ディレクトリ構造

デフォルトでは、CLIはPythonコードを`backend`に、JavaScriptコードを`frontend`に配置します。
この構造を変更することはお勧めできません。なぜなら、これは潜在的な貢献者がソースコードを見て、すべてがどこにあるかを知ることができるからですね。
ただし、これを行った場合は、以下のことをする必要があります：

1. Pythonコードを選択したサブディレクトリに配置します。`pyproject.toml`の`[tool.hatch.build]` `[tool.hatch.build.targets.wheel]`を変更することを忘れないでください！

2. JavaScriptコードを選択したサブディレクトリに配置します。

3. コンポーネントのPythonクラスに`FRONTEND_DIR`プロパティを追加します。これは、クラスが定義されているファイルからJavaScriptディレクトリの場所への相対パスでなければなりません。

```python
class SuperTextbox(Component):
    FRONTEND_DIR = "../../frontend/"
```

JavaScriptディレクトリとPythonディレクトリは同じ共通ディレクトリの下にある必要があります！

## 結論

デフォルトに従うことで、他の人があなたのカスタムコンポーネントを理解して貢献しやすくなります。
結局のところ、オープンソースの美しさは、誰でもあなたのコードの改善を手伝うことができることです！
ただし、デフォルトから外れる必要がある場合は、やり方がわかります！
