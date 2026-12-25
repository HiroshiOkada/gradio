import { defineConfig } from 'vitepress'

const guidesJaDir = 'guides-ja'

// ディレクトリ構造からサイドバーを生成
function generateSidebar() {
  const sidebar = {}
  const dirs = [
    '01_getting-started',
    '02_building-interfaces',
    '03_building-with-blocks',
    '04_additional-features',
    '05_chatbots',
    '06_data-science-and-plots',
    '07_streaming',
    '08_custom-components',
    '09_gradio-clients-and-lite',
    '10_mcp',
    '11_other-tutorials',
  ]

  for (const dir of dirs) {
    const baseName = dir.replace(/\d+_/, '')
    sidebar[`/guides-ja/${dir}/`] = [
      { text: baseName, items: getFiles(dir) }
    ]
  }

  // ホームページ
  sidebar['/'] = [
    {
      text: 'ホーム',
      items: [
        { text: 'はじめに', link: '/' },
      ]
    }
  ]

  return sidebar
}

function getFiles(dir) {
  // 各ディレクトリのインデックスページへのリンクを返す
  const dirMap = {
    '01_getting-started': [
      { text: 'クイックスタート', link: '/guides-ja/01_getting-started/01_quickstart' },
    ],
    '02_building-interfaces': [
      { text: 'Interface クラス', link: '/guides-ja/02_building-interfaces/00_the-interface-class' },
      { text: 'ブロックとイベントリスナー', link: '/guides-ja/02_building-interfaces/01_blocks-and-event-listeners' },
      { text: 'Blocks クラス', link: '/guides-ja/02_building-interfaces/02_the-blocks-class' },
    ],
    '03_building-with-blocks': [
      { text: 'ブロックの構築', link: '/guides-ja/03_building-with-blocks/01_blocks-and-event-listeners' },
    ],
    '04_additional-features': [
      { text: '追加機能', link: '/guides-ja/04_additional-features/01_queuing' },
    ],
    '05_chatbots': [
      { text: 'チャットボット', link: '/guides-ja/05_chatbots/01_creating-a-chatbot-fast' },
    ],
    '06_data-science-and-plots': [
      { text: 'データサイエンスとプロット', link: '/guides-ja/06_data-science-and-plots/01_creating-plots' },
    ],
    '07_streaming': [
      { text: 'ストリーミング', link: '/guides-ja/07_streaming/01_streaming-ai-generated-audio' },
    ],
    '08_custom-components': [
      { text: 'カスタムコンポーネント', link: '/guides-ja/08_custom-components/01_custom-components-in-five-minutes' },
    ],
    '09_gradio-clients-and-lite': [
      { text: 'Gradio クライアント', link: '/guides-ja/09_gradio-clients-and-lite/01_getting-started-with-the-python-client' },
    ],
    '10_mcp': [
      { text: 'MCP サーバー', link: '/guides-ja/10_mcp/01_building-mcp-server-with-gradio' },
    ],
    '11_other-tutorials': [
      { text: 'その他のチュートリアル', link: '/guides-ja/11_other-tutorials/01_using-hugging-face-integrations' },
    ],
  }

  return dirMap[dir] || []
}

export default defineConfig({
  title: 'Gradio 日本語ガイド',
  description: 'Gradio の公式ガイドの日本語翻訳',
  srcDir: 'docs',
  base: '/',
  cleanUrls: true,
  lastUpdated: true,
  ignoreDeadLinks: true,

  themeConfig: {
    logo: '/assets/logo.png',
    nav: [
      { text: 'English', link: 'https://www.gradio.app/guides/' },
      { text: '日本語ガイド', link: '/' },
    ],
    sidebar: generateSidebar(),
    socialLinks: [
      { icon: 'github', link: 'https://github.com/gradio-app/gradio' },
    ],
    footer: {
      message: 'Gradio 日本語ガイド',
      copyright: 'Copyright © 2025 Gradio',
    },
  },

  markdown: {
    config(md) {
      // $demo_* タグを HuggingFace embed に変換
      md.core.ruler.push('demo-embed', (state) => {
        state.src = state.src.replace(
          /\$demo_([a-zA-Z0-9_-]+)/g,
          (match, id) => `<gradio-app space="gradio/${id}"></gradio-app>`
        )
      })

      // $code_* タグをコードブロックに変換
      md.core.ruler.push('code-embed', (state) => {
        state.src = state.src.replace(
          /\$code_([a-zA-Z0-9_-]+)/g,
          (match, id) => {
            // demo/ ディレクトリからコードを取得
            // ※GitHub Actions 環境では demo/ にアクセスできない場合があるので、
            //    コードを guides-ja 内にコピーしておく必要があります
            return '```python\n// コードは demo/<id>/run.py から取得\n```'
          }
        )
      })
    },
  },

})
