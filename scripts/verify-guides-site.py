#!/usr/bin/env python3
"""ガイド日本語訳サイト（GitHub Pages）のデプロイ後検証スクリプト。

ライブサイトの以下を HTTP ステータスで機械的に検証する：
  1. ホームのアセット（CSS/JS/フォント/ロゴ）が全て 200
  2. サイドバー全リンク（__VP_SITE_DATA__ から抽出）が全て 200
  3. 深層ページに gradio-app 埋め込み・gradio.js・実コードがある
  4. 主要ページのステータス

使い方:
  python3 scripts/verify-guides-site.py [ベースURL]
  デフォルト: https://hiroshiokada.github.io/gradio

終了コード: 全検査成功なら 0、失敗があれば 1
"""

import json
import re
import subprocess
import sys

BASE = sys.argv[1] if len(sys.argv) > 1 else 'https://hiroshiokada.github.io/gradio'


def fetch(url: str) -> str:
    r = subprocess.run(['curl', '-s', '-L', url], capture_output=True, text=True)
    return r.stdout


def status(url: str) -> str:
    r = subprocess.run(
        ['curl', '-s', '-o', '/dev/null', '-w', '%{http_code}', '-L', url],
        capture_output=True,
        text=True,
    )
    return r.stdout


def main() -> int:
    failures = 0
    html = fetch(BASE + '/')
    if not html:
        print(f'ERROR: {BASE}/ を取得できません')
        return 1

    print('=== 1. アセット（CSS/JS/フォント/ロゴ/PNG/SVG） ===')
    assets = sorted(
        set(
            re.findall(
                r'(?:href|src)="/gradio/([^"]*\.(?:css|js|png|woff2|svg))"', html
            )
        )
    )
    for u in assets:
        code = status('https://hiroshiokada.github.io/gradio/' + u)
        if code != '200':
            print(f'  FAIL {code} {u}')
            failures += 1
    print(f'  {len(assets)} checked, {failures} failed')

    print('=== 2. サイドバー全リンク ===')
    m = re.search(r'__VP_SITE_DATA__=JSON\.parse\("(.*?)"\);', html, re.S)
    if not m:
        print('  ERROR: __VP_SITE_DATA__ が見つかりません')
        return 1
    data = json.loads(json.loads('"' + m.group(1) + '"'))
    links = set()
    for _key, groups in data['themeConfig']['sidebar'].items():
        for g in groups:
            for item in g.get('items') or []:
                if item.get('link'):
                    links.add(item['link'])
    print(f'  リンク数: {len(links)}')
    for l in sorted(links):
        url = 'https://hiroshiokada.github.io' + (
            l if l.startswith('/gradio') else '/gradio' + l
        )
        code = status(url)
        if code != '200':
            print(f'  FAIL {code} {url}')
            failures += 1
    if failures == 0:
        print('  全リンク OK')

    print('=== 3. 深層ページの健全性（04_additional-features/07_sharing-your-app） ===')
    p = fetch(BASE + '/04_additional-features/07_sharing-your-app')
    n_apps = len(re.findall(r'gradio-app space=', p))
    print(f'  gradio-app タグ: {n_apps}')
    print(f'  gradio.js 参照: {"gradio.js" in p}')
    print(f'  DeepLinkButton コード: {"DeepLinkButton" in p}')
    if n_apps == 0 or 'gradio.js' not in p or 'DeepLinkButton' not in p:
        failures += 1

    print('=== 4. 主要ページ ===')
    for path in [
        '/01_getting-started/01_quickstart',
        '/02_building-interfaces/00_the-interface-class',
        '/03_building-with-blocks/01_blocks-and-event-listeners',
        '/05_chatbots/01_creating-a-chatbot-fast',
    ]:
        code = status(BASE + path)
        mark = 'OK' if code == '200' else 'FAIL'
        if code != '200':
            failures += 1
        print(f'  {mark} {code} {path}')

    print()
    if failures:
        print(f'結果: {failures} 件の失敗')
        return 1
    print('結果: すべての検査に成功')
    return 0


if __name__ == '__main__':
    sys.exit(main())
