# 人気LLMライブラリとAPIの使用

Tags: LLM, CHATBOT, API

このガイドでは、人気LLMライブラリとAPIプロバイダーとの`gr.ChatInterface`の使用例をいくつか解説します。

以下のライブラリとAPIプロバイダーをカバーします：

* [Llama Index](#llama-index)
* [LangChain](#lang-chain)
* [OpenAI](#open-ai)
* [Hugging Face `transformers`](#hugging-face-transformers)
* [SambaNova](#samba-nova)
* [Hyperbolic](#hyperbolic)
* [Anthropic's Claude](#anthropics-claude)
* [MiniMax](#minimax)

多くのLLMライブラリとプロバイダーには、Gradioアプリをさらに簡単に構築できるコミュニティ管理の統合ライブラリが存在します。これらのライブラリは、以下の適切なセクションで参照します。

## Llama Index

`openai`の上に`llama-index`を使用して、30行以下のコードでデモや共有できる任意のテキストまたはPDFファイルのRAGチャットボットを構築することから始めましょう。この例にはOpenAIキーが必要です（無料のオープンソース版については読み続けてください！）

$code_llm_llamaindex

## LangChain

`openai`の上に`langchain`を使用して、汎用チャットボットを構築する例を以下に示します。前述の通り、この例にはOpenAIキーが必要です。

$code_llm_langchain

ヒント: クイックプロトタイピングの場合、コミュニティ管理の <a href='https://github.com/AK391/langchain-gradio'>langchain-gradioリポジトリ</a> で、LangChainの上にチャットボットをさらに簡単に構築できます。

## OpenAI

もちろん、`openai`ライブラリを直接使用することもできます。以下はLangChainと同様の例ですが、ストリーミングも含まれます：

ヒント: クイックプロトタイピングの場合、<a href='https://github.com/gradio-app/openai-gradio'>openai-gradioライブラリ</a> で、OpenAIモデルの上にチャットボットをさらに簡単に構築できます。

## Hugging Face `transformers`

多くの場合、ローカルでチャットボットを実行したい場合があります。以下は、Hugging Face `transformers`ライブラリを使用してSmolLM2-135M-Instructモデルを使用した同等の例です。

$code_llm_hf_transformers

## SambaNova

SambaNova Cloud APIは、Llamaファミリーなどのフル精度のオープンソースモデルへのアクセスを提供します。以下は、SambaNova APIの周りにGradioアプリを構築する方法の例です

$code_llm_sambanova

ヒント: クイックプロトタイピングの場合、<a href='https://github.com/gradio-app/sambanova-gradio'>sambanova-gradioライブラリ</a> で、SambaNovaモデルの上にチャットボットをさらに簡単に構築できます。

## Hyperbolic

Hyperbolic AI APIは、Llamaファミリーなどの多くのオープンソースモデルへのアクセスを提供します。以下は、Hyperbolicの周りにGradioアプリを構築する方法の例です

$code_llm_hyperbolic

ヒント: クイックプロトタイピングの場合、<a href='https://github.com/HyperbolicLabs/hyperbolic-gradio'>hyperbolic-gradioライブラリ</a> で、Hyperbolicモデルの上にチャットボットをさらに簡単に構築できます。

## Anthropic's Claude

AnthropicのClaudeモデルもAPIを介して使用できます。以下は、Anthropic APIの上に構築されたシンプルな20 Questions風ゲームです：

$code_llm_claude

## MiniMax

MiniMax APIは、OpenAI互換エンドポイントを介してMシリーズモデルを公開します。そのため、標準的な`openai`クライアントがそのまま動作します。以下は、MiniMaxの周りにGradioアプリを構築する方法の例です：

$code_llm_minimax
