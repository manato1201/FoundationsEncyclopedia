---
name: DOM(Document Object Model)の基礎
category: IT知識
subcategory: Webの基礎
masteryBadge: done
summary: HTML文書をプログラムから操作できるツリー構造のオブジェクトとして表現したもの。
operationSteps:
  - label: HTMLが解析されDOMツリーが構築される
    note: 各タグがツリー上のノードに対応する
  - label: JavaScriptがノードを取得する
    menuPath: "document.querySelector(...)"
  - label: ノードを操作する
    note: テキストの変更、要素の追加・削除等を行う
  - label: 画面が再描画される
    note: DOMの変更がブラウザの表示にリアルタイムに反映される
visual:
  kind: tree
  mode: tree
  question: HTMLのタグは、JavaScriptからどう触れる形になる?
  valueLabel: 中身
  legend:
    - key: built
      label: 構築されたノード
      tone: gray
      mark: 節
    - key: target
      label: 取得したノード
      tone: amber
      mark: 取
    - key: changed
      label: 書き換えた
      tone: pink
      mark: 変
    - key: added
      label: 追加した
      tone: cyan
      mark: 追
  items:
    - id: html
      label: html
    - id: head
      label: head
      parent: html
    - id: body
      label: body
      parent: html
    - id: h1
      label: h1
      parent: body
      note: 見出し
    - id: p
      label: p
      parent: body
      note: 段落
    - id: button
      label: button
      parent: body
      note: ボタン
    - id: newp
      label: p(新規)
      parent: body
      note: createElementで作成
      hidden: true
  steps:
    - short: ツリー構築
      verdict: 各タグがノードになり、親子の木として構築される
      state:
        html: built
        head: built
        body: built
        h1: built
        p: built
        button: built
      values:
        h1: 元のタイトル
        p: 本文
      run:
        - html
        - body
        - h1
    - short: ノード取得
      verdict: querySelector("h1")で、木の中のh1ノードを掴む
      state:
        h1: target
      focus:
        - h1
      values:
        h1: 元のタイトル(取得済み)
    - short: ノード操作
      verdict: ○ textContentの書き換えと、新しいpの追加が木に反映される
      reveal:
        - newp
      state:
        h1: changed
        newp: added
      values:
        h1: 新しいタイトル
        newp: 追加された段落
      run:
        - h1
        - newp
    - short: 再描画
      verdict: 木の変更が画面に反映される。ただし大量操作は再描画のコストになる
      state:
        body: changed
      focus:
        - body
      values:
        body: 再描画
  summary: DOMはHTMLの木構造オブジェクト。取得・変更・追加がそのまま画面に反映される。テキストはinnerHTMLでなくtextContentで扱うと安全。
tips:
  - 信頼できない文字列はinnerHTMLに入れず、textContentで入れる
  - 要素が見えないときは、DOMに無いのかdisplay:noneなのかを分けて確かめる
  - 大量の要素追加は、まとめて行い再描画の回数を減らす
---

## 概要

DOM(Document Object Model)は、ブラウザが読み込んだHTML文書を、JavaScriptから操作できるツリー構造のオブジェクトとして表現したもの。`<div>`や`<p>`のようなHTMLタグはそれぞれDOMツリー上のノードに対応し、JavaScriptからノードの追加・削除・属性の変更などを行うと、画面の表示にリアルタイムに反映される。

## 基礎文法

```javascript
const heading = document.querySelector("h1"); // DOMツリーからノードを取得
heading.textContent = "新しいタイトル"; // ノードの中身を書き換える

const newParagraph = document.createElement("p"); // 新しいノードを作成
newParagraph.textContent = "追加された段落";
document.body.appendChild(newParagraph); // DOMツリーに追加
```

## つまずきやすい点

- DOM操作(要素の追加・削除・スタイル変更)は、ブラウザに再描画(レイアウトの再計算、リフロー)を発生させる可能性があり、頻繁に・大量に行うとパフォーマンスに影響する。ReactやVueのような仮想DOMを使うフレームワークは、実際のDOM操作をまとめて最小限に抑える最適化を内部で行っている
- `innerHTML`に信頼できない文字列を代入すると、[XSSの基礎](/foundations/xss-basics)で触れた脆弱性の入り口になりうる。テキストとして扱いたいだけなら`textContent`を使うのが安全
- HTMLの構文解析結果であるDOMと、CSSの適用結果を含めた実際の描画情報(レンダーツリー、レイアウト情報)は別の概念。「DOM要素は存在するが画面には表示されていない(display: none等)」状態もありうるため、「DOMに存在する=見えている」と決めつけると誤ったデバッグをしてしまうことがある

## 実装例(コード)

```javascript
// イベントリスナーの登録もDOM APIの一部
document.querySelector("button").addEventListener("click", () => {
  console.log("クリックされました");
});
```
