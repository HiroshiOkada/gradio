import { defineConfig } from 'vitepress'
import { readFileSync, existsSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const repoRoot = join(__dirname, '..')
const demoDir = join(repoRoot, 'demo')

// demo/<id>/run.py のコードをキャッシュして読み込む
const codeCache = new Map()
function loadDemoCode(id) {
  if (codeCache.has(id)) return codeCache.get(id)
  const runFile = join(demoDir, id, 'run.py')
  let code = null
  if (existsSync(runFile)) {
    code = readFileSync(runFile, 'utf-8')
      // 公式サイトの処理（js/_website/generate_jsons/src/guides/__init__.py）に準拠
      .replace('if __name__ == "__main__":\n    demo.launch()', 'demo.launch()')
      .replace('# type: ignore', '')
      .trim()
  }
  codeCache.set(id, code)
  return code
}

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
    sidebar[`/${dir}/`] = [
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
  // 各ディレクトリの主要ページへのリンク
  const dirMap = {
    '01_getting-started': [
      { text: 'クイックスタート', link: '/01_getting-started/01_quickstart' },
    ],
    '02_building-interfaces': [
      { text: 'Interface クラス', link: '/02_building-interfaces/00_the-interface-class' },
      { text: 'ブロックとイベントリスナー', link: '/02_building-interfaces/01_blocks-and-event-listeners' },
      { text: 'Blocks クラス', link: '/02_building-interfaces/02_the-blocks-class' },
    ],
    '03_building-with-blocks': [
      { text: 'ブロックの構築', link: '/03_building-with-blocks/01_blocks-and-event-listeners' },
    ],
    '04_additional-features': [
      { text: '追加機能', link: '/04_additional-features/01_queuing' },
    ],
    '05_chatbots': [
      { text: 'チャットボット', link: '/05_chatbots/01_creating-a-chatbot-fast' },
    ],
    '06_data-science-and-plots': [
      { text: 'データサイエンスとプロット', link: '/06_data-science-and-plots/01_creating-plots' },
    ],
    '07_streaming': [
      { text: 'ストリーミング', link: '/07_streaming/01_streaming-ai-generated-audio' },
    ],
    '08_custom-components': [
      { text: 'カスタムコンポーネント', link: '/08_custom-components/01_custom-components-in-five-minutes' },
    ],
    '09_gradio-clients-and-lite': [
      { text: 'Gradio クライアント', link: '/09_gradio-clients-and-lite/01_getting-started-with-the-python-client' },
    ],
    '10_mcp': [
      { text: 'MCP サーバー', link: '/10_mcp/01_building-mcp-server-with-gradio' },
    ],
    '11_other-tutorials': [
      { text: 'その他のチュートリアル', link: '/11_other-tutorials/01_using-hugging-face-integrations' },
    ],
  }

  return dirMap[dir] || []
}

export default defineConfig({
  title: 'Gradio 日本語ガイド',
  description: 'Gradio の公式ガイドの日本語翻訳',
  srcDir: 'guides-ja',
  // GitHub Pages のプロジェクトページ（https://<user>.github.io/gradio/）では
  // base にリポジトリ名が必要。'/'' のままだと CSS/JS や内部リンクが
  // /gradio なしで解決され 404 になる
  base: '/gradio/',
  cleanUrls: true,
  lastUpdated: true,
  ignoreDeadLinks: true,

  // gradio.js Web Component を読み込んで <gradio-app> タグを実際にレンダリングする
  head: [
    [
      'script',
      {
        type: 'module',
        src: 'https://gradio.s3-us-west-2.amazonaws.com/6.34.0/gradio.js',
      },
    ],
  ],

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
      // $demo_* タグを HuggingFace Spaces 埋め込みに変換
      // （公式サイトの js/_website/generate_jsons/src/guides/__init__.py と同じマッピング）
      // ※ core ルールは 'block'（パース処理）より前に実行して source を書き換える必要がある
      md.core.ruler.before('block', 'demo-embed', (state) => {
        state.src = state.src.replace(
          /\$demo_([a-zA-Z0-9_-]+)/g,
          (match, id) => `<gradio-app space="gradio/${id}"></gradio-app>`
        )
      })

      // $code_* タグを demo/<id>/run.py の実コードに変換
      md.core.ruler.before('block', 'code-embed', (state) => {
        state.src = state.src.replace(
          /\$code_([a-zA-Z0-9_-]+)/g,
          (match, id) => {
            const code = loadDemoCode(id)
            if (code) {
              return '```python\n' + code + '\n```'
            }
            return '```python\n# コード: demo/' + id + '/run.py が見つかりません\n```'
          }
        )
      })
    },
  },
})
