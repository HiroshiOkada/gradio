import DefaultTheme from 'vitepress/theme'
import { h } from 'vue'

// <gradio-app> タグは Vue コンパイラによって未解決コンポーネント扱いされ、
// SSR 時に除去されてしまう。native element としてレンダリングする
// ラッパーコンポーネントを登録して回避する。
// 実際のデモ描画は head で読み込んだ gradio.js（Web Component）が行う。
const GradioApp = {
  name: 'gradio-app',
  inheritAttrs: false,
  setup(_, { attrs }) {
    return () => h('gradio-app', attrs)
  },
}

export default {
  ...DefaultTheme,
  enhanceApp({ app }) {
    app.component('gradio-app', GradioApp)
  },
}
