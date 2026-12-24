# CSS変数リファレンス

Tags: THEMES

このページには、Gradioテーマの`.set()`メソッド経由で設定できるすべての利用可能なCSS変数がカテゴリ別にリストされています。CSS変数列は、カスタムスタイルシートなどでCSSで使用される変数名を示し、デフォルト列は`Base`テーマによって設定される値を示します。

これらの変数の使用方法の詳細については、[テーマ設定ガイド](/guides/theming-guide)をご覧ください。

<!-- CSS_VARS_TABLE_START -->

## Body Attributes

| CSS変数 | 説明 | デフォルト |
| --- | --- | --- |
| `--body-background-fill` | アプリ全体の背景。 | `*background_fill_primary` |
| `--body-background-fill-dark` | ダークモードのアプリ全体の背景。 | `*background_fill_primary` |
| `--body-text-color` | デフォルトのテキスト色。 | `*neutral_800` |
| `--body-text-color-dark` | ダークモードのデフォルトのテキスト色。 | `*neutral_100` |
| `--body-text-size` | デフォルトのテキストサイズ。 | `*text_md` |
| `--body-text-color-subdued` | より柔らかく、重要な度の低いテキストに使用されるテキスト色。 | `*neutral_400` |
| `--body-text-color-subdued-dark` | ダークモードでより柔らかく、重要な度の低いテキストに使用されるテキスト色。 | `*neutral_400` |
| `--body-text-weight` | デフォルトのテキスト太さ。 | `400` |
| `--embed-radius` | アプリがページ内に埋め込まれたときの埋め込み時の角半径。 | `*radius_sm` |

## Element Colors

| CSS変数 | 説明 | デフォルト |
| --- | --- | --- |
| `--background-fill-primary` | ページに直接配置された項目に主に使用される背景。 | `white` |
| `--background-fill-primary-dark` | ダークモードでページに直接配置された項目に主に使用される背景。 | `*neutral_950` |
| `--background-fill-secondary` | 他の項目の上に配置された項目に主に使用される背景。 | `*neutral_50` |
| `--background-fill-secondary-dark` | ダークモードで他の項目の上に配置された項目に主に使用される背景。 | `*neutral_900` |
| `--border-color-accent` | アクセント項目に使用されるボーダー色。 | `*primary_300` |
| `--border-color-accent-dark` | ダークモードのアクセント項目に使用されるボーダー色。 | `*neutral_600` |
| `--border-color-accent-subdued` | アクセント項目の控えめなボーダー色。 | `*border_color_accent` |
| `--border-color-accent-subdued-dark` | ダークモードのアクセント項目の控えめなボーダー色。 | `*border_color_accent` |
| `--border-color-primary` | ページに直接配置された項目に主に使用されるボーダー色。 | `*neutral_200` |
| `--border-color-primary-dark` | ダークモードでページに直接配置された項目に主に使用されるボーダー色。 | `*neutral_700` |
| `--color-accent` | アクセント項目に使用される色。 | `*primary_500` |
| `--color-accent-soft` | アクセント項目に使用される柔らかい色。 | `*primary_50` |
| `--color-accent-soft-dark` | ダークモードのアクセント項目に使用される柔らかい色。 | `*neutral_700` |
| `--link-text-color` | リンクに使用されるテキスト色。 | `*secondary_600` |
| `--link-text-color-dark` | ダークモードのリンクに使用されるテキスト色。 | `*secondary_500` |
| `--link-text-color-active` | リンクがアクティブのときに使用されるテキスト色。 | `*secondary_600` |
| `--link-text-color-active-dark` | ダークモードでリンクがアクティブのときに使用されるテキスト色。 | `*secondary_500` |
| `--link-text-color-hover` | リンクにホバーされたときに使用されるテキスト色。 | `*secondary_700` |
| `--link-text-color-hover-dark` | ダークモードでリンクにホバーされたときに使用されるテキスト色。 | `*secondary_400` |
| `--link-text-color-visited` | リンクが訪問された後に使用されるテキスト色。 | `*secondary_500` |
| `--link-text-color-visited-dark` | ダークモードでリンクが訪問された後に使用されるテキスト色。 | `*secondary_600` |
| `--prose-text-size` | マークダウンやその他の文章に使用されるテキストサイズ。 | `*text_md` |
| `--prose-text-weight` | マークダウンやその他の文章に使用されるテキスト太さ。 | `400` |
| `--prose-header-text-weight` | マークダウンやその他の文章の見出しのテキスト太さ。 | `600` |
| `--code-background-fill` | コードブロックの背景色。 | `*neutral_100` |
| `--code-background-fill-dark` | ダークモードのコードブロックの背景色。 | `*neutral_800` |

## Shadows

| CSS変数 | 説明 | デフォルト |
| --- | --- | --- |
| `--shadow-drop` | 他の影付き項目によって使用されるドロップシャドウ。 | `rgba(0,0,0,0.05) 0px 1px 2px 0px` |
| `--shadow-drop-lg` | 他の影付き項目によって使用される大きなドロップシャドウ。 | `0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)` |
| `--shadow-inset` | 他の影付き項目によって使用されるインセットシャドウ。 | `rgba(0,0,0,0.05) 0px 2px 4px 0px inset` |
| `--shadow-spread` | 影付き項目によって使用されるシャドウの広がりサイズ。 | `3px` |
| `--shadow-spread-dark` | ダークモードの影付き項目によって使用されるシャドウの広がりサイズ。 | `1px` |

## Layout Atoms

| CSS変数 | 説明 | デフォルト |
| --- | --- | --- |
| `--block-background-fill` | 項目の周囲の背景。 | `*background_fill_primary` |
| `--block-background-fill-dark` | ダークモードの項目の周囲の背景。 | `*neutral_800` |
| `--block-border-color` | 項目の周囲のボーダー色。 | `*border_color_primary` |
| `--block-border-color-dark` | ダークモードの項目の周囲のボーダー色。 | `*border_color_primary` |
| `--block-border-width` | 項目の周囲のボーダー幅。 | `1px` |
| `--block-border-width-dark` | ダークモードの項目の周囲のボーダー幅。 |  |
| `--block-info-text-color` | 情報テキストの色。 | `*body_text_color_subdued` |
| `--block-info-text-color-dark` | ダークモードの情報テキストの色。 | `*body_text_color_subdued` |
| `--block-info-text-size` | 情報テキストのサイズ。 | `*text_sm` |
| `--block-info-text-weight` | 情報テキストの太さ。 | `400` |
| `--block-label-background-fill` | メディア要素（例：画像）のタイトルラベルの背景。 | `*background_fill_primary` |
| `--block-label-background-fill-dark` | ダークモードのメディア要素（例：画像）のタイトルラベルの背景。 | `*background_fill_secondary` |
| `--block-label-border-color` | メディア要素（例：画像）のタイトルラベルのボーダー色。 | `*border_color_primary` |
| `--block-label-border-color-dark` | ダークモードのメディア要素（例：画像）のタイトルラベルのボーダー色。 | `*border_color_primary` |
| `--block-label-border-width` | メディア要素（例：画像）のタイトルラベルのボーダー幅。 | `1px` |
| `--block-label-border-width-dark` | ダークモードのメディア要素（例：画像）のタイトルラベルのボーダー幅。 |  |
| `--block-label-shadow` | メディア要素（例：画像）のタイトルラベルのシャドウ。 | `*block_shadow` |
| `--block-label-text-color` | メディア要素（例：画像）のタイトルラベルのテキスト色。 | `*neutral_500` |
| `--block-label-text-color-dark` | ダークモードのメディア要素（例：画像）のタイトルラベルのテキスト色。 | `*neutral_200` |
| `--block-label-margin` | 周囲のコンテナからのメディア要素（例：画像）のタイトルラベルのマージン。 | `0` |
| `--block-label-padding` | メディア要素（例：画像）のタイトルラベルのパディング。 | `*spacing_sm *spacing_lg` |
| `--block-label-radius` | メディア要素（例：画像）のタイトルラベルの角半径。 | `calc(*radius_sm - 1px) 0 calc(*radius_sm - 1px) 0` |
| `--block-label-right-radius` | 右揃えのヘルパーラベルの角半径。 | `0 calc(*radius_sm - 1px) 0 calc(*radius_sm - 1px)` |
| `--block-label-text-size` | メディア要素（例：画像）のタイトルラベルのテキストサイズ。 | `*text_sm` |
| `--block-label-text-weight` | メディア要素（例：画像）のタイトルラベルのテキスト太さ。 | `400` |
| `--block-padding` | 項目のパディング。 | `*spacing_xl calc(*spacing_xl + 2px)` |
| `--block-radius` | 項目の角半径。 | `*radius_sm` |
| `--block-shadow` | 項目の下のシャドウ。 | `none` |
| `--block-shadow-dark` | ダークモードの項目の下のシャドウ。 |  |
| `--block-title-background-fill` | フォーム要素（例：テキストボックス）のタイトルの背景。 | `none` |
| `--block-title-background-fill-dark` | ダークモードのフォーム要素（例：テキストボックス）のタイトルの背景。 |  |
| `--block-title-border-color` | フォーム要素（例：テキストボックス）のタイトルのボーダー色。 | `none` |
| `--block-title-border-color-dark` | ダークモードのフォーム要素（例：テキストボックス）のタイトルのボーダー色。 |  |
| `--block-title-border-width` | フォーム要素（例：テキストボックス）のタイトルのボーダー幅。 | `0px` |
| `--block-title-border-width-dark` | ダークモードのフォーム要素（例：テキストボックス）のタイトルのボーダー幅。 |  |
| `--block-title-text-color` | フォーム要素（例：テキストボックス）のタイトルのテキスト色。 | `*neutral_500` |
| `--block-title-text-color-dark` | ダークモードのフォーム要素（例：テキストボックス）のタイトルのテキスト色。 | `*neutral_200` |
| `--block-title-padding` | フォーム要素（例：テキストボックス）のタイトルのパディング。 | `0` |
| `--block-title-radius` | フォーム要素（例：テキストボックス）のタイトルの角半径。 | `none` |
| `--block-title-text-size` | フォーム要素（例：テキストボックス）のタイトルのテキストサイズ。 | `*text_md` |
| `--block-title-text-weight` | フォーム要素（例：テキストボックス）のタイトルのテキスト太さ。 | `400` |
| `--container-radius` | 他のコンテンツを持つレイアウトコンポーネントの角半径。 | `*radius_sm` |
| `--form-gap-width` | フォーム要素の間のボーダーギャップ（例：連続するテキストボックス）。 | `0px` |
| `--layout-gap` | 行または列内の項目間のギャップ。 | `*spacing_xxl` |
| `--panel-background-fill` | パネルの背景。 | `*background_fill_secondary` |
| `--panel-background-fill-dark` | ダークモードのパネルの背景。 | `*background_fill_secondary` |
| `--panel-border-color` | パネルのボーダー色。 | `*border_color_primary` |
| `--panel-border-color-dark` | ダークモードのパネルのボーダー色。 | `*border_color_primary` |
| `--panel-border-width` | パネルのボーダー幅。 | `0` |
| `--panel-border-width-dark` | ダークモードのパネルのボーダー幅。 |  |
| `--section-header-text-size` | セクション見出し（例：タブ名）のテキストサイズ。 | `*text_md` |
| `--section-header-text-weight` | セクション見出し（例：タブ名）のテキスト太さ。 | `400` |

## Component Atoms

| CSS変数 | 説明 | デフォルト |
| --- | --- | --- |
| `--accordion-text-color` | アコーディオンの本文テキスト色。 | `*body_text_color` |
| `--accordion-text-color-dark` | ダークモードのアコーディオンの本文テキスト色。 | `*body_text_color` |
| `--table-text-color` | テーブルの本文テキスト色。 | `*body_text_color` |
| `--table-text-color-dark` | ダークモードのテーブルの本文テキスト色。 | `*body_text_color` |
| `--checkbox-background-color` | チェックボックスの四角またはラジオの円の背景。 | `*background_fill_primary` |
| `--chatbot-text-size` | チャットボットテキストのテキストサイズ。 | `*text_lg` |
| `--checkbox-background-color-dark` | ダークモードのチェックボックスの四角またはラジオの円の背景。 | `*neutral_800` |
| `--checkbox-background-color-focus` | フォーカス時のチェックボックスの四角またはラジオの円の背景。 | `*checkbox_background_color` |
| `--checkbox-background-color-focus-dark` | ダークモードでフォーカス時のチェックボックスの四角またはラジオの円の背景。 | `*checkbox_background_color` |
| `--checkbox-background-color-hover` | ホバー時のチェックボックスの四角またはラジオの円の背景。 | `*checkbox_background_color` |
| `--checkbox-background-color-hover-dark` | ダークモードでホバー時のチェックボックスの四角またはラジオの円の背景。 | `*checkbox_background_color` |
| `--checkbox-background-color-selected` | 選択時のチェックボックスの四角またはラジオの円の背景。 | `*color_accent` |
| `--checkbox-background-color-selected-dark` | ダークモードで選択時のチェックボックスの四角またはラジオの円の背景。 | `*color_accent` |
| `--checkbox-border-color` | チェックボックスの四角またはラジオの円のボーダー色。 | `*neutral_300` |
| `--checkbox-border-color-dark` | ダークモードのチェックボックスの四角またはラジオの円のボーダー色。 | `*neutral_700` |
| `--checkbox-border-color-focus` | フォーカス時のチェックボックスの四角またはラジオの円のボーダー色。 | `*color_accent` |
| `--checkbox-border-color-focus-dark` | ダークモードでフォーカス時のチェックボックスの四角またはラジオの円のボーダー色。 | `*color_accent` |
| `--checkbox-border-color-hover` | ホバー時のチェックボックスの四角またはラジオの円のボーダー色。 | `*neutral_300` |
| `--checkbox-border-color-hover-dark` | ダークモードでホバー時のチェックボックスの四角またはラジオの円のボーダー色。 | `*neutral_600` |
| `--checkbox-border-color-selected` | 選択時のチェックボックスの四角またはラジオの円のボーダー色。 | `*color_accent` |
| `--checkbox-border-color-selected-dark` | ダークモードで選択時のチェックボックスの四角またはラジオの円のボーダー色。 | `*color_accent` |
| `--checkbox-border-radius` | チェックボックスの四角の角半径。 | `*radius_sm` |
| `--checkbox-border-width` | チェックボックスの四角またはラジオの円のボーダー幅。 | `*input_border_width` |
| `--checkbox-border-width-dark` | ダークモードのチェックボックスの四角またはラジオの円のボーダー幅。 | `*input_border_width` |
| `--checkbox-check` | チェックボックスの四角のチェックマークの視覚表現。 | `url("data:image/svg+xml,...")` |
| `--radio-circle` | ラジオ円の円の視覚表現。 | `url("data:image/svg+xml,...")` |
| `--checkbox-shadow` | チェックボックスの四角またはラジオの円のシャドウ。 | `*input_shadow` |
| `--checkbox-label-background-fill` | チェックボックスまたはラジオ要素の周囲のボタンの背景。 | `*button_secondary_background_fill` |
| `--checkbox-label-background-fill-dark` | ダークモードのチェックボックスまたはラジオ要素の周囲のボタンの背景。 | `*button_secondary_background_fill` |
| `--checkbox-label-background-fill-hover` | ホバー時のチェックボックスまたはラジオ要素の周囲のボタンの背景。 | `*button_secondary_background_fill_hover` |
| `--checkbox-label-background-fill-hover-dark` | ダークモードでホバー時のチェックボックスまたはラジオ要素の周囲のボタンの背景。 | `*button_secondary_background_fill_hover` |
| `--checkbox-label-background-fill-selected` | 選択時のチェックボックスまたはラジオ要素の周囲のボタンの背景。 | `*checkbox_label_background_fill` |
| `--checkbox-label-background-fill-selected-dark` | ダークモードで選択時のチェックボックスまたはラジオ要素の周囲のボタンの背景。 | `*checkbox_label_background_fill` |
| `--checkbox-label-border-color` | チェックボックスまたはラジオ要素の周囲のボタンのボーダー色。 | `*border_color_primary` |
| `--checkbox-label-border-color-dark` | ダークモードのチェックボックスまたはラジオ要素の周囲のボタンのボーダー色。 | `*border_color_primary` |
| `--checkbox-label-border-color-hover` | ホバー時のチェックボックスまたはラジオ要素の周囲のボタンのボーダー色。 | `*checkbox_label_border_color` |
| `--checkbox-label-border-color-hover-dark` | ダークモードでホバー時のチェックボックスまたはラジオ要素の周囲のボタンのボーダー色。 | `*checkbox_label_border_color` |
| `--checkbox-label-border-color-selected` | 選択時のチェックボックスまたはラジオ要素の周囲のボタンのボーダー色。 | `*checkbox_label_border_color` |
| `--checkbox-label-border-color-selected-dark` | ダークモードで選択時のチェックボックスまたはラジオ要素の周囲のボタンのボーダー色。 | `*checkbox_label_border_color` |
| `--checkbox-label-border-width` | チェックボックスまたはラジオ要素の周囲のボタンのボーダー幅。 | `*input_border_width` |
| `--checkbox-label-border-width-dark` | ダークモードのチェックボックスまたはラジオ要素の周囲のボタンのボーダー幅。 | `*input_border_width` |
| `--checkbox-label-gap` | 連続するチェックボックスまたはラジオ要素のギャップ。 | `*spacing_lg` |
| `--checkbox-label-padding` | チェックボックスまたはラジオ要素の周囲のボタンのパディング。 | `*spacing_md calc(2 * *spacing_md)` |
| `--checkbox-label-shadow` | チェックボックスまたはラジオ要素の周囲のボタンのシャドウ。 | `none` |
| `--checkbox-label-text-size` | チェックボックスまたはラジオ要素の隣接するラベルのテキストサイズ。 | `*text_md` |
| `--checkbox-label-text-weight` | チェックボックスまたはラジオ要素の隣接するラベルのテキスト太さ。 | `400` |
| `--checkbox-label-text-color` | チェックボックスまたはラジオ要素の隣接するラベルのテキスト色。 | `*body_text_color` |
| `--checkbox-label-text-color-dark` | ダークモードのチェックボックスまたはラジオ要素の隣接するラベルのテキスト色。 | `*body_text_color` |
| `--checkbox-label-text-color-selected` | 選択時のチェックボックスまたはラジオ要素の隣接するラベルのテキスト色。 | `*checkbox_label_text_color` |
| `--checkbox-label-text-color-selected-dark` | ダークモードで選択時のチェックボックスまたはラジオ要素の隣接するラベルのテキスト色。 | `*checkbox_label_text_color` |
| `--error-background-fill` | エラーメッセージの背景。 | `#fef2f2` |
| `--error-background-fill-dark` | ダークモードのエラーメッセージの背景。 | `*background_fill_primary` |
| `--error-border-color` | エラーメッセージのボーダー色。 | `#b91c1c` |
| `--error-border-color-dark` | ダークモードのエラーメッセージのボーダー色。 | `#ef4444` |
| `--error-border-width` | エラーメッセージのボーダー幅。 | `1px` |
| `--error-border-width-dark` | ダークモードのエラーメッセージのボーダー幅。 |  |
| `--error-text-color` | エラーメッセージのテキスト色。 | `#b91c1c` |
| `--error-text-color-dark` | ダークモードのエラーメッセージのテキスト色。 | `#fef2f2` |
| `--error-icon-color` |  | `#b91c1c` |
| `--error-icon-color-dark` |  | `#ef4444` |
| `--input-background-fill` | 入力フィールドの背景。 | `*neutral_100` |
| `--input-background-fill-dark` | ダークモードの入力フィールドの背景。 | `*neutral_700` |
| `--input-background-fill-focus` | フォーカス時の入力フィールドの背景。 | `*input_background_fill` |
| `--input-background-fill-focus-dark` | ダークモードでフォーカス時の入力フィールドの背景。 |  |
| `--input-background-fill-hover` | ホバー時の入力フィールドの背景。 | `*input_background_fill` |
| `--input-background-fill-hover-dark` | ダークモードでホバー時の入力フィールドの背景。 | `*input_background_fill` |
| `--input-border-color` | 入力フィールドのボーダー色。 | `*border_color_primary` |
| `--input-border-color-dark` | ダークモードの入力フィールドのボーダー色。 | `*border_color_primary` |
| `--input-border-color-focus` | フォーカス時の入力フィールドのボーダー色。 | `*secondary_300` |
| `--input-border-color-focus-dark` | ダークモードでフォーカス時の入力フィールドのボーダー色。 | `*neutral_700` |
| `--input-border-color-hover` | ホバー時の入力フィールドのボーダー色。 | `*input_border_color` |
| `--input-border-color-hover-dark` | ダークモードでホバー時の入力フィールドのボーダー色。 | `*input_border_color` |
| `--input-border-width` | 入力フィールドのボーダー幅。 | `0px` |
| `--input-border-width-dark` | ダークモードの入力フィールドのボーダー幅。 |  |
| `--input-padding` | 入力フィールドのパディング。 | `*spacing_xl` |
| `--input-placeholder-color` | 入力フィールドのプレースホルダーテキスト色。 | `*neutral_400` |
| `--input-placeholder-color-dark` | ダークモードの入力フィールドのプレースホルダーテキスト色。 | `*neutral_500` |
| `--input-radius` | 入力フィールドの角半径。 | `*radius_sm` |
| `--input-shadow` | 入力フィールドのシャドウ。 | `none` |
| `--input-shadow-dark` | ダークモードの入力フィールドのシャドウ。 |  |
| `--input-shadow-focus` | フォーカス時の入力フィールドのシャドウ。 | `*input_shadow` |
| `--input-shadow-focus-dark` | ダークモードでフォーカス時の入力フィールドのシャドウ。 |  |
| `--input-text-size` | 入力フィールドのテキストサイズ。 | `*text_md` |
| `--input-text-weight` | 入力フィールドのテキスト太さ。 | `400` |
| `--loader-color` | リクエストが保留中の間のローディングアニメーションの色。 | `*color_accent` |
| `--loader-color-dark` | ダークモードでリクエストが保留中の間のローディングアニメーションの色。 |  |
| `--slider-color` | 範囲要素のスライダーの色。 | `*color_accent` |
| `--slider-color-dark` | ダークモードの範囲要素のスライダーの色。 |  |
| `--stat-background-fill` | 統計ビジュアル（例：ラベルの信頼度バー）に使用される背景。 | `*primary_300` |
| `--stat-background-fill-dark` | ダークモードの統計ビジュアル（例：ラベルの信頼度バー）に使用される背景。 | `*primary_500` |
| `--table-border-color` | テーブルのボーダー色。 | `*neutral_300` |
| `--table-border-color-dark` | ダークモードのテーブルのボーダー色。 | `*neutral_700` |
| `--table-even-background-fill` | テーブルの偶数行の背景。 | `white` |
| `--table-even-background-fill-dark` | ダークモードのテーブルの偶数行の背景。 | `*neutral_950` |
| `--table-odd-background-fill` | テーブルの奇数行の背景。 | `*neutral_50` |
| `--table-odd-background-fill-dark` | ダークモードのテーブルの奇数行の背景。 | `*neutral_900` |
| `--table-radius` | テーブルの角半径。 | `*radius_sm` |
| `--table-row-focus` | テーブルのフォーカス行の背景。 | `*color_accent_soft` |
| `--table-row-focus-dark` | ダークモードのテーブルのフォーカス行の背景。 | `*color_accent_soft` |

## Buttons

| CSS変数 | 説明 | デフォルト |
| --- | --- | --- |
| `--button-border-width` | ボタンのボーダー幅。 | `*input_border_width` |
| `--button-border-width-dark` | ダークモードのボタンのボーダー幅。 |  |
| `--button-transform-hover` | ホバー時のボタンのトランスフォームアニメーション。 | `none` |
| `--button-transform-active` | 押された時のボタンのトランスフォームアニメーション。 | `none` |
| `--button-transition` | 通常、ホバー、フォーカスの各状態間のボタンのトランジションアニメーションの継続時間。 | `all 0.2s ease` |
| `--button-large-padding` | デフォルトの「large」サイズのボタンのパディング。 | `*spacing_lg calc(2 * *spacing_lg)` |
| `--button-large-radius` | デフォルトの「large」サイズのボタンの角半径。 | `*radius_md` |
| `--button-large-text-size` | デフォルトの「large」サイズのボタンのテキストサイズ。 | `*text_lg` |
| `--button-large-text-weight` | デフォルトの「large」サイズのボタンのテキスト太さ。 | `600` |
| `--button-small-padding` | 「small」サイズに設定されたボタンのパディング。 | `*spacing_sm calc(1.5 * *spacing_sm)` |
| `--button-small-radius` | 「small」サイズに設定されたボタンの角半径。 | `*radius_md` |
| `--button-small-text-size` | 「small」サイズに設定されたボタンのテキストサイズ。 | `*text_sm` |
| `--button-small-text-weight` | 「small」サイズに設定されたボタンのテキスト太さ。 | `400` |
| `--button-medium-padding` | 「medium」サイズに設定されたボタンのパディング。 | `*spacing_md calc(2 * *spacing_md)` |
| `--button-medium-radius` | 「medium」サイズに設定されたボタンの角半径。 | `*radius_md` |
| `--button-medium-text-size` | 「medium」サイズに設定されたボタンのテキストサイズ。 | `*text_md` |
| `--button-medium-text-weight` | 「medium」サイズに設定されたボタンのテキスト太さ。 | `600` |
| `--button-primary-background-fill` | 「primary」バリアントのボタンの背景。 | `*primary_500` |
| `--button-primary-background-fill-dark` | ダークモードの「primary」バリアントのボタンの背景。 | `*primary_600` |
| `--button-primary-background-fill-hover` | ホバー時の「primary」バリアントのボタンの背景。 | `*primary_600` |
| `--button-primary-background-fill-hover-dark` | ダークモードでホバー時の「primary」バリアントのボタンの背景。 | `*primary_700` |
| `--button-primary-border-color` | 「primary」バリアントのボタンのボーダー色。 | `*primary_500` |
| `--button-primary-border-color-dark` | ダークモードの「primary」バリアントのボタンのボーダー色。 | `*primary_600` |
| `--button-primary-border-color-hover` | ホバー時の「primary」バリアントのボタンのボーダー色。 | `*primary_500` |
| `--button-primary-border-color-hover-dark` | ダークモードでホバー時の「primary」バリアントのボタンのボーダー色。 | `*primary_500` |
| `--button-primary-text-color` | 「primary」バリアントのボタンのテキスト色。 | `white` |
| `--button-primary-text-color-dark` | ダークモードの「primary」バリアントのボタンのテキスト色。 | `white` |
| `--button-primary-text-color-hover` | ホバー時の「primary」バリアントのボタンのテキスト色。 | `*button_primary_text_color` |
| `--button-primary-text-color-hover-dark` | ダークモードでホバー時の「primary」バリアントのボタンのテキスト色。 | `*button_primary_text_color` |
| `--button-primary-shadow` | プライマリボタンの下のシャドウ。 | `none` |
| `--button-primary-shadow-hover` | ホバー時のプライマリボタンの下のシャドウ。 | `*button_primary_shadow` |
| `--button-primary-shadow-active` | 押された時のプライマリボタンの下のシャドウ。 | `*button_primary_shadow` |
| `--button-primary-shadow-dark` | ダークモードのプライマリボタンの下のシャドウ。 |  |
| `--button-primary-shadow-hover-dark` | ダークモードでホバー時のプライマリボタンの下のシャドウ。 | `*button_primary_shadow` |
| `--button-primary-shadow-active-dark` | ダークモードで押された時のプライマリボタンの下のシャドウ。 | `*button_primary_shadow` |
| `--button-secondary-background-fill` | デフォルトの「secondary」バリアントのボタンの背景。 | `*neutral_200` |
| `--button-secondary-background-fill-dark` | ダークモードのデフォルトの「secondary」バリアントのボタンの背景。 | `*neutral_600` |
| `--button-secondary-background-fill-hover` | ホバー時のデフォルトの「secondary」バリアントのボタンの背景。 | `*neutral_300` |
| `--button-secondary-background-fill-hover-dark` | ダークモードでホバー時のデフォルトの「secondary」バリアントのボタンの背景。 | `*neutral_700` |
| `--button-secondary-border-color` | デフォルトの「secondary」バリアントのボタンのボーダー色。 | `*neutral_200` |
| `--button-secondary-border-color-dark` | ダークモードのデフォルトの「secondary」バリアントのボタンのボーダー色。 | `*neutral_600` |
| `--button-secondary-border-color-hover` | ホバー時のデフォルトの「secondary」バリアントのボタンのボーダー色。 | `*neutral_200` |
| `--button-secondary-border-color-hover-dark` | ダークモードでホバー時のデフォルトの「secondary」バリアントのボタンのボーダー色。 | `*neutral_500` |
| `--button-secondary-text-color` | デフォルトの「secondary」バリアントのボタンのテキスト色。 | `black` |
| `--button-secondary-text-color-dark` | ダークモードのデフォルトの「secondary」バリアントのボタンのテキスト色。 | `white` |
| `--button-secondary-text-color-hover` | ホバー時のデフォルトの「secondary」バリアントのボタンのテキスト色。 | `*button_secondary_text_color` |
| `--button-secondary-text-color-hover-dark` | ダークモードでホバー時のデフォルトの「secondary」バリアントのボタンのテキスト色。 | `*button_secondary_text_color` |
| `--button-secondary-shadow` | セカンダリボタンの下のシャドウ。 | `*button_primary_shadow` |
| `--button-secondary-shadow-hover` | ホバー時のセカンダリボタンの下のシャドウ。 | `*button_secondary_shadow` |
| `--button-secondary-shadow-active` | 押された時のセカンダリボタンの下のシャドウ。 | `*button_secondary_shadow` |
| `--button-secondary-shadow-dark` | ダークモードのセカンダリボタンの下のシャドウ。 |  |
| `--button-secondary-shadow-hover-dark` | ダークモードでホバー時のセカンダリボタンの下のシャドウ。 | `*button_secondary_shadow` |
| `--button-secondary-shadow-active-dark` | ダークモードで押された時のセカンダリボタンの下のシャドウ。 | `*button_secondary_shadow` |
| `--button-cancel-background-fill` | 「cancel」バリアントのボタンの背景。 | `*button_secondary_background_fill` |
| `--button-cancel-background-fill-dark` | ダークモードの「cancel」バリアントのボタンの背景。 | `*button_secondary_background_fill` |
| `--button-cancel-background-fill-hover` | ホバー時の「cancel」バリアントのボタンの背景。 | `*button_secondary_background_fill_hover` |
| `--button-cancel-background-fill-hover-dark` | ダークモードでホバー時の「cancel」バリアントのボタンの背景。 | `*button_secondary_background_fill_hover` |
| `--button-cancel-border-color` | 「cancel」バリアントのボタンのボーダー色。 | `*button_secondary_border_color` |
| `--button-cancel-border-color-dark` | ダークモードの「cancel」バリアントのボタンのボーダー色。 | `*button_secondary_border_color` |
| `--button-cancel-border-color-hover` | ホバー時の「cancel」バリアントのボタンのボーダー色。 | `*button_secondary_border_color_hover` |
| `--button-cancel-border-color-hover-dark` | ダークモードでホバー時の「cancel」バリアントのボタンのボーダー色。 | `*button_secondary_border_color_hover` |
| `--button-cancel-text-color` | 「cancel」バリアントのボタンのテキスト色。 | `*button_secondary_text_color` |
| `--button-cancel-text-color-dark` | ダークモードの「cancel」バリアントのボタンのテキスト色。 | `*button_secondary_text_color` |
| `--button-cancel-text-color-hover` | ホバー時の「cancel」バリアントのボタンのテキスト色。 | `*button_secondary_text_color_hover` |
| `--button-cancel-text-color-hover-dark` | ダークモードでホバー時の「cancel」バリアントのボタンのテキスト色。 | `white` |
| `--button-cancel-shadow` | 「cancel」バリアントのボタンの下のシャドウ。 | `*button_secondary_shadow` |
| `--button-cancel-shadow-hover` | ホバー時の「cancel」バリアントのボタンの下のシャドウ。 | `*button_secondary_shadow_hover` |
| `--button-cancel-shadow-active` | 押された時の「cancel」バリアントのボタンの下のシャドウ。 | `*button_secondary_shadow_active` |
| `--button-cancel-shadow-dark` | ダークモードの「cancel」バリアントのボタンの下のシャドウ。 | `*button_secondary_shadow` |
| `--button-cancel-shadow-hover-dark` | ダークモードでホバー時の「cancel」バリアントのボタンの下のシャドウ。 | `*button_secondary_shadow_hover` |
| `--button-cancel-shadow-active-dark` | ダークモードで押された時の「cancel」バリアントのボタンの下のシャドウ。 | `*button_secondary_shadow_active` |
<!-- CSS_VARS_TABLE_END -->
