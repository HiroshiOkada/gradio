# GitHub Pages 公開の仕組みと構築の記録

この文書は、本フォークで **Gradio ガイドの日本語訳ページ**（https://hiroshiokada.github.io/gradio/）
を公開するための仕組みと、構築過程で得た教訓をまとめたものです。

---

## 1. 全体構成

```
[main ブランチ]                       [GitHub Actions]                 [GitHub Pages]
guides-ja/*.md   ──push──▶  deploy-guides-ja.yml が VitePress    ──▶  https://hiroshiokada.github.io/gradio/
.vitepress/config.mjs         でビルド（VitePress を独立 install）
guides-ja/public/（アセット）
demo/*/run.py（$code_* の解決元）
```

**翻訳は `main` ブランチの `guides-ja/` で編集する。** push するとワークフロー
（paths フィルタ: `guides-ja/**`, `.vitepress/**`, `demo/**`）が自動で
ビルド＆デプロイするため、別ブランチへの同期は不要。

初代構成（`guides-ja-gh-pages` ブランチ + Jekyll）は退役済み。
旧ブランチ上面のワークフローは削除してあり、ブランチ自体は削除してもよい。

## 2. GitHub 側の設定（一度だけ）

1. **Settings → Pages → Build and deployment → Source: `GitHub Actions`**
   - `Deploy from a branch` のままだと、ブランチルートの `README.md`（英語）を
     Jekyll がレンダリングしてしまい、ビルド成果物が一切表示されない。
     実際にこの原因で「英語ページのまま」という問題に直面した（教訓 #8）。
2. その他（Environments / custom domain 等）は設定不要。
   `github-pages` 環境はワークフロー初実行時に自動作成される。

## 3. リポジトリ内のファイル

| ファイル | 役割 |
|---|---|
| `guides-ja/**/*.md` | 翻訳ガイド本文（編集対象） |
| `guides-ja/index.md` | ホームページ |
| `guides-ja/public/assets/` | ロゴ等の公開アセット（**`<srcDir>/public` がコピー元**） |
| `.vitepress/config.mjs` | VitePress 設定（srcDir, base, サイドバー自動生成, プレースホルダー変換） |
| `.vitepress/theme/index.js` | `<gradio-app>` ラッパーコンポーネント（重要・教訓 #6） |
| `.github/workflows/deploy-guides-ja.yml` | ビルド＆デプロイ |
| `scripts/verify-guides-site.py` | デプロイ後のライブサイト検証スクリプト |

## 4. プレースホルダーの解決（公式サイトと同一ロジック）

公式の処理は `js/_website/generate_jsons/src/guides/__init__.py` にあり、
`.vitepress/config.mjs` の markdown ルールがこれに準拠している：

- `$demo_<id>` → `<gradio-app space="gradio/<id>"></gradio-app>`
  - head で読み込む gradio.js（Web Component）が HF Spaces を埋め込み描画
- `$code_<id>` → `demo/<id>/run.py` の実コードを python コードブロックとして埋め込み
  - 公式同様 `if __name__ == "__main__": demo.launch()` → `demo.launch()` に置換、
    `# type: ignore` を除去
  - 対応する demo が無い場合はフォールバックのコメントブロック

## 5. 日常運用（翻訳の更新）

```bash
git checkout main
# guides-ja/ 以下の .md を翻訳・修正
git add guides-ja/...
git commit -m "Translate: <内容>"
git push origin main
# → deploy-guides-ja.yml が自動実行され、数分後にサイトへ反映
```

- `demo/<id>/run.py` を変更した場合も `$code_*` が更新される（paths に `demo/**` を含む）。
- 新規 `.md` をディレクトリに追加すれば、サイドバーに自動で現れる（自動生成方式）。
- 手動実行: Actions タブ → "Deploy guides-ja to GitHub Pages" → Run workflow。

## 6. ローカル確認

```bash
# 初回のみ: VitePress を独立インストールして node_modules として見せる
# （ルート package.json は gradio 本体の pnpm ワークスペース用なので
#   そのまま npm install すると `workspace:` 依存で失敗する）
mkdir -p /tmp/vp && cd /tmp/vp && npm init -y && npm install vitepress@1.6.4
cd <repo> && ln -s /tmp/vp/node_modules node_modules   # node_modules が無い場合のみ

npx vitepress dev      # 開発サーバー
npx vitepress build    # 本番ビルド（.vitepress/dist/）
```

## 7. デプロイ後の検証（必須）

「ページタイトルが表示された」だけで完成判定しないこと（教訓 #9 の失敗）。
ライブサイト全体を HTTP ステータスで機械的に検証する：

```bash
python3 scripts/verify-guides-site.py
# 検査項目:
#   1. ホームのアセット（CSS/JS/フォント/ロゴ）が全て 200
#   2. サイドバー全リンク（SITE_DATA から抽出）が全て 200
#   3. 深層ページに gradio-app 埋め込み・gradio.js・実コードがある
#   4. 主要ページのステータス
```

## 8. 教訓（troubleshooting 記録）

構築過程で実際に踏んだつまずきと解決策。再発防止の備忘録として残す。

1. **`npm ci` が失敗** → ルートに package-lock.json が無い。しかも main の
   `package.json` は gradio 本体（pnpm ワークスペース、`workspace:` 依存）なので
   `npm install` も不可。**解決**: ワークフロー内で `/tmp/vp` に VitePress だけを
   独立インストールし、`ln -s /tmp/vp/node_modules $GITHUB_WORKSPACE/node_modules`。
2. **リポジトリ全体の .md が Vue パースエラー** → VitePress の srcDir がルートだと
   全 `.md`（`gradio/cli/.../README.md` 等）がスキャンされ、未閉じタグで壊れる。
   **解決**: `srcDir: 'guides-ja'` を設定し guides-ja 内のみスキャン。
3. **dead link 69件でビルド失敗** → 翻訳内の英語サイト参照リンク。
   **解決**: `ignoreDeadLinks: true`。ただし副作用で誤リンクも見えなくなる
   （教訓 #11 参照）。
4. **未閉じ `<gradio-app>` タグ** → `Element is missing end tag` エラー。
   対象2ファイルに `</gradio-app>` を追加して修正。
5. **素の `<script>` タグ（document 参照）** → SSR で `document is not defined`。
   `07_sharing-your-app.md` から削除（コード見本はコードフェンス内にある）。
6. **`<gradio-app>` が SSR で消える** → Vue コンパイラが未解決コンポーネント扱いし
   要素ごと除去（`_resolveComponent("gradio-app")` になる）。
   **解決**: `.vitepress/theme/index.js` で native element としてレンダリングする
   ラッパーコンポーネントを `app.component('gradio-app', ...)` で登録。
7. **markdown-it の core ルールが効かない** → `md.core.ruler.push()` は
   `block`/`inline` パース後に実行され、source の書き換えが無意味になる。
   **解決**: `md.core.ruler.before('block', ...)` を使う。
8. **サイトが英語 README のまま** → Pages の Source が branch 方式（Jekyll）で、
   `README.md` を直接レンダリングしていた。ワークフローは成功していても
   成果物は配信されない。**解決**: Source を `GitHub Actions` に変更。
9. **デザインが全く反映されない＋全リンク 404** → プロジェクトページ
   （`/gradio/` 配下）で `base: '/'` のままだと、CSS/JS・内部リンクが
   `/gradio` なしで解決され 404。**解決**: `base: '/gradio/'`。
   **教訓**: タイトル表示だけでは確認しない。アセットとリンク先を
   HTTP ステータスで検証する（→ `scripts/verify-guides-site.py`）。
10. **ロゴ・画像アセットが 404** → VitePress の静的アセットは
    `<srcDir>/public`（＝`guides-ja/public/`）からコピーされる。
    `.vitepress/public` ではできない（ソースコードで確認済み）。
11. **サイドバーの手書きマップが誤リンク** → 実在しないパス
    （例: `01_blocks-and-event-listeners` を `02_building-interfaces/` に記載
    したが実体は `03_building-with-blocks/`）を指し 404。`ignoreDeadLinks` で
    ビルドからは隠れる。**解決**: サイドバーを `guides-ja/` の実ファイルから
    自動生成する方式に変更（タイトルは各ファイル先頭の `# ` 見出し）。
12. **拡張子無しの .md** → `05_more-blocks-features`（拡張子なし）はページとして
    ビルドされなかった。**解決**: `.md` にリネーム。

## 9. 既知の制限

- gradio.js のバージョンは `.vitepress/config.mjs` に固定（現在 6.34.0）。
  更新時は https://pypi.org/project/gradio/ の最新版に合わせ、S3 URL の存在を
  `curl -I https://gradio.s3-us-west-2.amazonaws.com/<version>/gradio.js` で確認。
- `$demo_*` に対応する Space が存在しない場合は埋め込みエラー表示
  （公式サイトと同じ挙動）。
- サイドバーのセクション見出しは `sectionNames`（config.mjs）で日本語化済み。
  新しいディレクトリを追加した場合は同マップへの追加が必要（未記載の場合は
  ディレクトリ名を表示）。
