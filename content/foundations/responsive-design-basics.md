---
name: レスポンシブデザインの基礎
category: IT知識
subcategory: Webの基礎
summary: 1つのHTMLを画面幅に合わせて組み替える手法。viewport指定・可変レイアウト・メディアクエリが3本柱。
operationSteps:
  - label: viewportを指定する
    note: スマホで縮小表示されず、実際の幅で描画させる
  - label: 幅を相対単位で可変にする
    note: "%やfr、max-widthで伸縮に追従させる"
  - label: メディアクエリで組み替える
    note: 狭い幅では1列、広い幅では複数列に切り替える
  - label: 実機幅で確認する
    note: 折り返し・横スクロール・タップ領域を点検する
visual:
  kind: compare
  question: "同じページは、画面幅でどう組み替わる?"
  approx: "列数は説明用の例"
  columns:
    - { id: phone, label: "スマホ", tag: "約390px", tone: cyan, units: { count: 12, cols: 1, label: "カードの並び" } }
    - { id: tablet, label: "タブレット", tag: "約820px", tone: green, units: { count: 12, cols: 2, label: "カードの並び" } }
    - { id: pc, label: "PC", tag: "約1280px", tone: violet, units: { count: 12, cols: 4, label: "カードの並び" } }
  steps:
    - short: "viewport"
      cells:
        phone: { lit: 12, order: row, text: "実際の幅で描画される" }
        tablet: { lit: 12, order: row, text: "実際の幅で描画される" }
        pc: { lit: 12, order: row, text: "実際の幅で描画される" }
      verdict: "viewport指定がないとスマホはPC幅を縮小表示し、文字が極小になる"
    - short: "可変レイアウト"
      cells:
        phone: { lit: 12, order: row, text: "幅いっぱいに伸縮する" }
        tablet: { lit: 12, order: row, text: "幅いっぱいに伸縮する" }
        pc: { lit: 12, order: row, text: "max-widthで頭打ち" }
      verdict: "固定pxではなく%やfrで組むと、幅の変化に滑らかに追従する"
    - short: "組み替え"
      cells:
        phone: { lit: 12, order: row, mark: good, text: "1列に積む" }
        tablet: { lit: 12, order: diagonal, mark: good, text: "2列に並べる" }
        pc: { lit: 12, order: all, mark: good, text: "4列に並べる" }
      verdict: "メディアクエリの境界(ブレークポイント)で列数を切り替える"
    - short: "確認"
      cells:
        phone: { lit: 12, order: row, mark: fair, text: "横スクロールがないか" }
        tablet: { lit: 12, order: diagonal, mark: fair, text: "中間幅で崩れないか" }
        pc: { lit: 12, order: all, mark: fair, text: "広すぎて間延びしないか" }
      verdict: "○ 境界の前後と中間幅で、崩れと横スクロールを点検する"
  summary: "viewportで実幅描画、可変レイアウトで追従、メディアクエリで組み替え。HTMLは1つのまま。"
tips:
  - ブレークポイントは機種名ではなく、レイアウトが崩れ始める幅を基準に決めるとよい
  - 狭い幅から書くモバイルファーストだと、打ち消しのCSSが減って見通しがよくなる
  - 画像にはmax-width:100%とheight:autoを付け、はみ出しによる横スクロールを防ぐ
---

## 概要

レスポンシブデザインは、スマホ・タブレット・PCで同じHTMLを使い、CSSでレイアウトを画面幅に合わせて組み替える手法。端末ごとに別ページを用意する方式と違い、URLと内容が1つに保たれる。

## 仕組み

1. viewport指定: `<meta name="viewport" content="width=device-width, initial-scale=1">`で、スマホに実際の画面幅で描画させる。これがないとPC向け幅を縮小して表示する
2. 可変レイアウト: 幅を`%`や`fr`、`max-width`で指定し、画面幅の伸縮に追従させる。文字サイズも`rem`などの相対単位が扱いやすい
3. メディアクエリ: `@media (min-width: 768px)`のように条件付きでCSSを適用し、列数や配置を切り替える。切り替えの境界をブレークポイントと呼ぶ

## つまずきやすい点

- ブレークポイントを特定機種の幅に合わせると、新機種や中間幅で崩れる。内容が崩れる幅を基準にする
- 固定幅の表や長い英単語・URLは狭い画面ではみ出す。折り返しや横スクロール領域の指定が要る
- タップ対象が小さいとスマホで押しにくい。ボタンやリンクには十分な高さと間隔を持たせる
- 開発者ツールの端末エミュレーションと実機では、フォントやスクロールバーの分だけ幅がずれることがある

## 実装例(コード)

```html
<meta name="viewport" content="width=device-width, initial-scale=1">
```

```css
.cards { display: grid; grid-template-columns: 1fr; gap: 16px; }
img { max-width: 100%; height: auto; }

@media (min-width: 768px) {
  .cards { grid-template-columns: repeat(2, 1fr); }
}
@media (min-width: 1100px) {
  .cards { grid-template-columns: repeat(4, 1fr); }
}
```
