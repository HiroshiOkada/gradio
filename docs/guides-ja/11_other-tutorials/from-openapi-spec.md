# OpenAPI SpecからGradioアプリを作成

Tags: OPENAPI, SPEC

## はじめに

**[OpenAPI](https://www.openapis.org/)**は、機械可読形式でRESTful APIを記述するための広く採用されている標準で、通常JSONファイルとして提供されます。

**Pythonわずか1行**でOpenAPI SpecからGradio UIを作成でき、あらゆるAPIのインタラクティブなウェブインターフェースを即座に生成します。これにより、カスタムフロントエンドコードを書かずに、デモ、テスト、または非開発者との共有のためにアクセス可能になります。

## 動作原理

Gradioは now `gr.load_openapi`という便利な関数を提供しており、OpenAPI v3仕様からGradioアプリを自動的に生成できます。この関数は仕様を解析し、各エンドポイントとパラメータのUIコンポーネントを作成し、ブラウザから直接APIと対話できます。

以下が最小限の例です：

```python
import gradio as gr

demo = gr.load_openapi(
    openapi_spec="https://petstore3.swagger.io/api/v3/openapi.json",
    base_url="https://petstore3.swagger.io/api/v3",
    paths=["/pet.*"],
    methods=["get", "post"],
)

demo.launch()
```

**パラメータ：**
- **openapi_spec**: OpenAPI v3仕様を含むURL、ファイルパス、またはPython辞書（JSON形式のみ）。
- **base_url**: APIエンドポイントのベースURL（例：`https://api.example.com/v1`）。
- **paths**（オプション）：含めるエンドポイントパスパターンのリスト（regexをサポート）。設定しない場合、すべてのパスが含まれます。
- **methods**（オプション）：含めるHTTPメソッドのリスト（例：`["get", "post"]`）。設定しない場合、すべてのメソッドが含まれます。

生成されたアプリは、利用可能なエンドポイントを表示するサイドバーと、各操作のためのインタラクティブなフォームを表示し、リアルタイムでAPI呼び出しを行い、応答を表示できます。

## 次のステップ

Gradioアプリが実行されたら、URLを共有して、他の人がフレンドリなウェブインターフェースを介してAPIを試せるようにできます -- コード不要。さらに多くの機能を得るには、[GradioのMCP統合](https://www.gradio.app/guides/building-mcp-server-with-gradio)を使用してアプリをMCP（Model Control Protocol）サーバーとして起動できます。これにより、MCPエコシステムを介してAPIのプログラムによるアクセスとオーケストレーションが可能になります。これにより、最小限の労力でAPIワークフローを構築、共有、自動化するのが容易になります。
