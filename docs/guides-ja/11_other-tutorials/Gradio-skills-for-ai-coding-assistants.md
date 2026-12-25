# AIコーディングアシスタントのためのGradioスキル

Tags: CLI, AI, AGENTS

[Claude Code](https://docs.anthropic.com/en/docs/claude-code)、[Cursor](https://cursor.com)、[Codex](https://openai.com/index/codex/)、[OpenCode](https://opencode.ai)などのAIコーディングアシスタントは、最新API知識にアクセスできる場合に、より良いGradioコードを記述できます。Gradio**スキル**はこれを解決します -- これらは構造化された参照ファイルで、アシスタントのコンテキストに読み込まれ、Gradioのコンポーネント、イベント、エコシステムがどのように動作するかを正確に理解できます。

`gradio skills add`コマンドは、これらの参照ファイルを互換性のあるアシスタントが使用する共有スキルのロケーションにインストールし、自動的に使用できます。

## 前提条件

`huggingface_hub`の最近のバージョンとともにGradioがインストールされていることを確認してください：

```bash
pip install --upgrade gradio huggingface_hub
```

> スキルコマンドには`huggingface_hub >= 1.4.0`が必要です。

## 一般Gradioスキルのインストール

一般Gradioスキルは、アシスタントにGradio API -- コンポーネント、イベントリスナー、レイアウトパターン、作業例 -- の包括的な知識を提供します。

Codex、Cursor、OpenCodeなど、共有`.agents/skills`ディレクトリを使用するアシスタントにインストールするには：

```bash
gradio skills add
```

これにより、GradioおよびHF Gradioスキルのファイルが中央の`.agents/skills/`ロケーションにダウンロードされます。アシスタント固有のスキルディレクトリからもリンクを作成するには、そのフラグを渡します：`--claude`、`--cursor`、`--codex`、または`--opencode`。シンボリックリンクの作成権限がないWindowsシステムでは、Gradioはスキルをアシスタント固有のディレクトリにコピーします。

## プロジェクトレベル vs グローバルインストール

デフォルトでは、スキルは現在のプロジェクトディレクトリに**ローカル**にインストールされます。つまり、アシスタントはそのプロジェクトで作業する際にのみGradio知識を持っています。

**グローバル**（ユーザーレベル、すべてのプロジェクトで利用可能）にインストールするには：

```bash
gradio skills add --global
```

または短いフラグを使用：

```bash
gradio skills add -g
```

## 特定のHuggingFaceスペースのスキルの生成

最も強力な機能の一つは、あらゆる公開HuggingFaceスペースのスキルを生成することです。これにより、アシスタントにそのスペースのAPI -- エンドポイント、パラメータ、戻り値の型、使用準備完了のコードスニペット -- の完全な知識が提供されます。

```bash
gradio skills add abidlabs/english-translator
```

これによりスペースに接続し、APIスキーマを抽出し、以下の情報を含む`SKILL.md`ファイルを生成します：

- 各APIエンドポイントの説明
- パラメータ名、型、デフォルト、必須かどうか
- 戻り値の型
- Python、JavaScript、cURLのコードスニペット

プライベートスペースの場合、Hugging Faceトークンを設定します：

```bash
export HF_TOKEN=hf_xxxxx
gradio skills add my-org/private-space
```

## 既存のスキルの上書き

既にスキルがインストールされている場合、コマンドはエラーで終了します。上書きするには：

```bash
gradio skills add --force
```

## インストールされるもの

### 一般Gradioスキル

| ファイル | 内容 |
|------|----------|
| `SKILL.md` | コアAPIリファレンス -- コンポーネントシグネチャ、イベントリスナー、レイアウトパターン、ChatInterface、詳細ガイドへのリンク |
| `examples.md` | 一般的なパターン（フォーム、チャットボット、ストリーミング、画像処理など）をカバーする完全な動作Gradioアプリ |

### スペース固有スキル

| ファイル | 内容 |
|------|----------|
| `SKILL.md` | スペースのエンドポイントの自動生成APIリファレンス。Python、JavaScript、cURLのコードスニペット付き |

## 作業例

以下はClaude Codeでスキルを使用する典型的なワークフローです：

1. **プロジェクトにスキルをインストール**：
    ```bash
    cd my-project
    gradio skills add --claude
    ```

2. **Claude Codeを開始し、Gradioアプリの構築を依頼**：
    ```
    > イメージ入力があり、セピアフィルターを適用して結果を表示するGradioアプリを構築してください
    ```

    Claude Codeは теперь `gr.Image`、`gr.Interface`、イベントリスナーの完全な知識を持っており、正しく Idiomatic なGradioコードを記述できます。

3. **既存のスペースと統合する場合はスペーススキルを追加**：
    ```bash
    gradio skills add abidlabs/english-translator --claude
    ```

    その後、以下のように依頼できます：
    ```
    > english-translator Space APIを使用して、翻訳機能をアプリに追加してください
    ```
