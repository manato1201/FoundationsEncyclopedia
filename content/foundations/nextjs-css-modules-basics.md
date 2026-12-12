---
name: CSS Modulesの基礎
category: Framework
subcategory: Web(Next.js等)
masteryBadge: done
summary: クラス名を自動的にユニーク化し、コンポーネントごとにスタイルの衝突を防ぐCSSの書き方。本図鑑全体で採用。
operationSteps:
  - label: "CSSファイルを作る"
    note: "`〇〇.module.css` という名前で、スタイルを書く"
  - label: "コンポーネントで読み込む"
    note: "`import styles from './〇〇.module.css'` で読み込む"
  - label: "クラス名を指定する"
    note: "`className={styles.title}` のように使う"
  - label: "ビルド時にクラス名が一意になる"
    note: "クラス名に、一意の文字列が付き、衝突しない"
  - label: "コンポーネントごとにスタイルを分けられる"
    note: "ほかのコンポーネントへの影響を、気にせず書ける"
visual:
  columns:
    - id: catalog
      label: カタログ
      tag: Catalog.module.css
      tone: blue
      units:
        cols: 4
        count: 4
        label: .titleの適用先
    - id: card
      label: カード
      tag: Card.module.css
      tone: pink
      units:
        cols: 4
        count: 4
        label: .titleの適用先
  kind: compare
  question: 2つのコンポーネントが同じ.titleを書いたら、どうなる?
  steps:
    - cells:
        card:
          lit: 0
          note: Card.module.css
          text: .title{小・細字}
        catalog:
          lit: 0
          note: Catalog.module.css
          text: .title{大・太字}
      short: CSSを作る
      verdict: △ 同じ.titleでも中身は別々に書ける
    - cells:
        card:
          lit: 0
          note: 自分のCSSだけ
          text: import styles
        catalog:
          lit: 0
          note: 自分のCSSだけ
          text: import styles
      short: 読み込む
      verdict: ○ 各コンポーネントは自分の.module.cssだけ読む
    - cells:
        card:
          lit: 4
          note: 見出しに適用
          order: all
          text: styles.title
        catalog:
          lit: 4
          note: 見出しに適用
          order: all
          text: styles.title
      short: クラス指定
      verdict: △ 書き方は同じstyles.titleで見分けが付かない
    - cells:
        card:
          lit: 4
          mark: good
          note: ビルド後の実名
          text: Card_title__x9y8z
        catalog:
          lit: 4
          mark: good
          note: ビルド後の実名
          text: Catalog_title__a1b2c
      short: 一意化
      verdict: ○ ビルド時に一意な名前に変わり衝突しない
    - cells:
        card:
          lit: 4
          mark: good
          note: 他へ漏れない
          text: 小・細字のまま
        catalog:
          lit: 4
          mark: good
          note: 他へ漏れない
          text: 大・太字のまま
      short: 分けて書ける
      verdict: ○ 相手への影響を気にせず.titleを書ける
  summary:
    columns:
      - 対象
      - 書き方
    rows:
      - cells:
          - ○ .module.css
          - クラス名は自動で一意化
        label: コンポーネント固有
      - cells:
          - ○ globals.css
          - 意図して全体へ当てる
        label: サイト全体の共通
      - cells:
          - △ :global(.生成側のクラス名)
          - 生成側のクラス名をそのまま指すときに使う
        label: Markdown生成HTML
    title: 置き場所の分け方
tips:
  - スタイルが当たらないときは、stylesのクラス名の綴り違いをまず疑って確かめる
  - 全体共通はglobals.css、部品固有は.module.cssと置き場所を分けておくとよい
  - 生成HTML側のクラス名へは:global()で当て、要素名はローカルクラスの子孫として書ける
---

## 概要

CSS Modulesは、`.module.css`という拡張子でCSSファイルを作成すると、ビルドツールがクラス名を自動的にユニークな文字列に変換してくれる仕組み。本図鑑の`FoundationsCatalog.module.css`のような各コンポーネント専用のスタイルファイルは、全てこの仕組みを使っている。

## 基礎文法

```css
/* FoundationsCatalog.module.css */
.chip {
  border-radius: 999px;
}
```

```tsx
import styles from "./FoundationsCatalog.module.css";

// ビルド後、styles.chip は "FoundationsCatalog_chip__a1b2c" のような一意な文字列になる
<button className={styles.chip}>すべて</button>;
```

## つまずきやすい点

- 通常の`.css`ファイル(グローバルCSS)とCSS Modulesを混同すると、意図しないスタイルの衝突が起きることがある。`globals.css`のようなサイト全体の共通スタイルと、コンポーネント固有のスタイルの置き場所を明確に分けるのが本図鑑の設計方針
- `:global()`という記法を使うと、CSS Modules内でも特定のセレクタだけグローバルな名前として扱える。生成側が付けたクラス名など、一意化されたくない名前をそのまま指すときに使う。要素名だけなら`.markdownBody h2`のような子孫セレクタでも届く
- CSS Modulesのクラス名オブジェクト(`styles`)は、TypeScriptの型としては通常`{ [key: string]: string }`のような緩い型になっていることが多く、存在しないクラス名を`styles.typo`のように参照してもコンパイルエラーにならないことがある。実行時に「スタイルが当たっていない」ことで気づくケースがある

## 実装例(コード)

```tsx
// 生成側のクラス名をそのまま指す例。h2など要素名は.markdownBody h2でも届く
.markdownBody :global(.generated-class) {
  color: var(--color-accent-blue);
}
```
