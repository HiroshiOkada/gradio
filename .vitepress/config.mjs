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

  // トップレベルに README
  sidebar['/'] = [
    {
      text: '日本語ガイド',
      items: [
        { text: 'はじめに', link: '/guides-ja/README' },
      ]
    }
  ]

  return sidebar
}

function getFiles(dir) {
  const files = [
    '01_quickstart',
    '00_the-interface-class',
    '01_the-blocks-class',
    '02_the-interface-class',
    '03_interface-state',
    '04_gradio-and-github',
    '05_building-with-interfaces',
    '00_blocks-and-event-listeners',
    '01_gradio-blocks',
    '02_layouts',
    '03_styling',
    '04_variables',
    '05_theming',
    '06_blocks-api',
    '07_blocks-examples',
    '00_additional-features',
    '01_customization',
    '02_descriptive-content',
    '03_events',
    '04_event-listeners',
    '05_multiple-listeners',
    '06_reacting-to-events',
    '07_reacting-to-events-advanced',
    '08_custom-events',
    '09_custom-components',
    '10_custom-events-advanced',
    '11_react-to-events-advanced',
    '12_react-to-events-advanced-2',
    '13_react-to-events-advanced-3',
    '14_react-to-events-advanced-4',
    '15_react-to-events-advanced-5',
    '16_react-to-events-advanced-6',
    '17_react-to-events-advanced-7',
    '18_react-to-events-advanced-8',
    '01_quickstart',
    '02_blocks',
    '03_custom-components',
    '04_additional-features',
    '05_chatbots',
    '06_data-science-and-plots',
    '07_streaming',
    '08_custom-components',
    '09_gradio-clients-and-lite',
    '10_mcp',
    '11_other-tutorials',
  ]

  // 実際のファイル名を使う
  const fileMap = {
    '01_getting-started': [
      { text: 'クイックスタート', link: '/guides-ja/01_getting-started/01_quickstart' },
    ],
    '02_building-interfaces': [
      { text: 'インターフェースクラス', link: '/guides-ja/02_building-interfaces/00_the-interface-class' },
      { text: 'ブロックとイベントリスナー', link: '/guides-ja/02_building-interfaces/01_blocks-and-event-listeners' },
      { text: 'Blocks クラス', link: '/guides-ja/02_building-interfaces/02_the-blocks-class' },
      { text: 'インターフェースクラス', link: '/guides-ja/02_building-interfaces/03_interface-state' },
      { text: 'Gradio と GitHub', link: '/guides-ja/02_building-interfaces/04_gradio-and-github' },
    ],
  }

  return fileMap[dir] || []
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
