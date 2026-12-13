---
name: ブラウザの描画パイプライン
category: IT知識
subcategory: Webの基礎
summary: HTMLとCSSは解析されてDOMとCSSOMになり、レイアウト・ペイント・合成を経て画面のピクセルになる。
operationSteps:
  - label: HTMLとCSSを受け取る
    note: 届いた時点ではただの文字列
  - label: 解析してスタイルを計算する
    note: HTMLからDOM、CSSからCSSOMを作り、各要素に効くCSSの値を決める
  - label: レイアウトで位置と大きさを決める
    note: 幅・高さ・座標を計算する(リフローとも呼ばれる)
  - label: ペイントと合成で描く
    note: 色や文字を描き、レイヤーを重ねて画面へ出す
visual:
  kind: zones
  question: "HTMLとCSSの文字列は、どの順で画面の絵になる?"
  arrows: true
  legend:
    - { key: "tree", label: "木構造", tone: "blue", mark: "木" }
    - { key: "geom", label: "位置と大きさ", tone: "amber", mark: "寸" }
    - { key: "pix", label: "ピクセル", tone: "green", mark: "画" }
  zones:
    - { id: "src", label: "文字列", note: "HTML / CSS" }
    - { id: "parse", label: "解析", note: "DOM / CSSOM" }
    - { id: "layout", label: "レイアウト", note: "位置・大きさ" }
    - { id: "paint", label: "ペイント+合成", note: "レイヤーを重ねる" }
  items:
    - { id: "html", label: "HTML" }
    - { id: "css", label: "CSS" }
  steps:
    - short: "文字列"
      place: { html: "src", css: "src" }
      verdict: "届いた時点ではただの文字列。まだ画面には何も出ていない"
    - short: "解析"
      place: { html: "parse", css: "parse" }
      state: { html: "tree", css: "tree" }
      verdict: "HTMLはDOM、CSSはCSSOMという木になり、要素ごとのスタイルが決まる"
    - short: "レイアウト"
      place: { html: "layout", css: "layout" }
      state: { html: "geom", css: "geom" }
      verdict: "各要素の幅・高さ・座標を計算する。幅を変える変更はここからやり直し"
    - short: "描画"
      place: { html: "paint", css: "paint" }
      state: { html: "pix", css: "pix" }
      verdict: "○ 色・文字・影を描き、レイヤーを合成して画面へ出す"
  summary: "解析(DOM/CSSOM)→スタイル計算→レイアウト→ペイント→合成。後ろの段だけの変更ほど軽い。"
tips:
  - アニメーションはwidthやtopよりtransformとopacityを使うとレイアウトを避けやすい
  - サイズの決まらない画像は読み込み後にレイアウトがずれ、文字が跳ねる原因になる
  - 開発者ツールのPerformanceで、どの段に時間がかかっているかを切り分けるとよい
---

## 概要

ブラウザはHTMLとCSSの文字列を受け取ってから、解析・スタイル計算・レイアウト・ペイント・合成という段取りで画面を描く。この流れを描画パイプラインと呼ぶ。どの段からやり直しになるかで、変更の重さが大きく変わる。

## 仕組み

1. 解析: HTMLからDOM(要素の木)、CSSからCSSOM(ルールの木)を作る
2. スタイル計算: セレクタの一致と継承・優先順位を解き、各要素の最終的なCSS値を決める
3. レイアウト: 要素の幅・高さ・座標を計算する。テキストの折り返しもここで決まる
4. ペイント: 背景・枠線・文字・影などをレイヤーへ描く
5. 合成: レイヤーを重ね、transformやopacityを適用して画面へ出す

JavaScriptがDOMやCSSを変えると、必要な段から再実行される。`width`の変更はレイアウトから、`color`の変更はペイントから、`transform`や`opacity`の変更は合成だけで済むことが多い。

## つまずきやすい点

- CSSの読み込みが終わるまで描画を待つため、大きなCSSは最初の表示を遅らせる
- 同期的なJavaScriptは解析を止める。重いスクリプトは表示の遅れに直結する
- レイアウト結果を読む処理(要素の幅取得など)と書き換えを交互に繰り返すと、レイアウトが何度も走る
- 画像やWebフォントで寸法が後から変わると、表示済みの文字がずれる(レイアウトシフト)

## 実装例(コード)

```css
/* 重い: 毎フレーム レイアウトからやり直しになりやすい */
.box { transition: left 0.3s; }
.box.moved { left: 100px; }

/* 軽い: 合成だけで済むことが多い */
.box2 { transition: transform 0.3s; }
.box2.moved { transform: translateX(100px); }
```

```html
<!-- 画像の寸法を先に伝えると、読み込み後のずれを防げる -->
<img src="photo.jpg" width="800" height="450" alt="説明">
```
