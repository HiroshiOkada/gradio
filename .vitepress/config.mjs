import { defineConfig } from 'vitepress'
import { readFileSync, existsSync, readdirSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const repoRoot = join(__dirname, '..')
const demoDir = join(repoRoot, 'demo')
const guidesJaRoot = join(repoRoot, 'guides-ja')

// セクション名（ディレクトリ名 → 表示名）
const sectionNames = {
  '01_getting-started': '入門',
  '02_building-interfaces': 'インターフェースの構築',
  '03_building-with-blocks': 'Blocks の構築',
  '04_additional-features': '追加機能',
  '05_chatbots': 'チャットボット',
  '06_data-science-and-plots': 'データサイエンスとプロット',
  '07_streaming': 'ストリーミング',
  '08_custom-components': 'カスタムコンポーネント',
  '09_gradio-clients-and-lite': 'Gradio クライアントと Lite',
  '10_mcp': 'MCP',
  '11_other-tutorials': 'その他のチュートリアル',
}

// ファイル先頭の "# " 見出しをページタイトルとして使う
function getPageTitle(filePath, fallback) {
  try {
    const lines = readFileSync(filePath, 'utf-8').split('\n')
    for (const line of lines) {
      const t = line.trim()
      if (t.startsWith('# ')) return t.slice(2).trim()
      if (t) break
    }
  } catch {
    /* ignore */
  }
  return fallback
}

// サイドバーを guides-ja/ の実際のファイルから自動生成する
// （手書きのマップはリンク drift で 404 を起こすため、実ファイル基準にする）
function generateSidebar() {
  const sidebar = {}
  if (!existsSync(guidesJaRoot)) return sidebar

  const dirs = readdirSync(guidesJaRoot, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name !== 'public' && d.name !== 'assets')
    .map((d) => d.name)
    .sort()

  for (const dir of dirs) {
    const files = readdirSync(join(guidesJaRoot, dir))
      .filter((f) => f.endsWith('.md'))
      .sort()
    sidebar[`/${dir}/`] = [
      {
        text: sectionNames[dir] || dir.replace(/^\d+_/, '').replace(/-/g, ' '),
        collapsed: false,
        items: files.map((f) => ({
          text: getPageTitle(join(guidesJaRoot, dir, f), f.replace(/\.md$/, '')),
          link: `/${dir}/${f.replace(/\.md$/, '')}`,
        })),
      },
    ]
  }

  // ホームページ
  sidebar['/'] = [
    {
      text: 'ホーム',
      items: [{ text: 'はじめに', link: '/' }],
    },
  ]

  return sidebar
}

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
