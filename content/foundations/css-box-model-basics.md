---
name: "CSSのボックスモデルの基礎"
category: IT知識
subcategory: "Webの基礎"
summary: "すべての要素は、内容・padding・border・margin の4層の箱でできている。width が何を指すかは、box-sizing で決まる。"
claim: "要素は、内側から content・padding・border・margin の箱。実際の幅は、box-sizing で変わる。"
operationSteps:
  - label: "要素は箱として扱われる"
    note: "ブラウザは、すべての要素を、長方形の箱として並べて、ページを組み立てる"
  - label: "4つの層を理解する"
    note: "内側から content(中身)・padding(内側の余白)・border(枠線)・margin(外側の余白)"
  - label: "widthが指す範囲を知る"
    note: "既定(content-box)の width は content だけ。padding と border は、その外側に足される"
  - label: "border-boxにそろえる"
    note: "`box-sizing: border-box` にすると、width が padding と border を含む。指定した幅のまま収まる"
  - label: "marginの重なりに注意する"
    note: "縦に隣り合う要素の margin は、足されず、大きいほうに重なる(マージンの相殺)ことがある"
quiz:
  - question: "width: 200px、padding: 20px(左右)、border: 5px(左右)で、box-sizing が既定(content-box)のとき、要素が占める幅はいくつか"
    choices:
      - "200px"
      - "250px"
      - "240px"
    answer: 1
    explanation: "200 + 20×2 + 5×2 = 250px。border-box なら、全体が 200px に収まる。"
visual:
  kind: grid
  question: width:200pxの要素は、実際には何pxを占める?
  legend:
    - key: content
      label: content(中身)
      tone: blue
      mark: 中
    - key: padding
      label: padding(内側余白)
      tone: cyan
      mark: 内
    - key: border
      label: border(枠線)
      tone: amber
      mark: 枠
    - key: margin
      label: margin(外側余白)
      tone: gray
      mark: 外
    - key: included
      label: widthに含まれる
      tone: green
      mark: 含
  rows:
    - margin
    - border
    - padding
    - content
    - content
    - content
    - padding
    - border
    - margin
  cols:
    - margin
    - border
    - padding
    - content
    - content
    - content
    - padding
    - border
    - margin
  rowLabel: 縦の層
  colLabel: 横の層(数値はpx)
  steps:
    - short: 箱として扱う
      verdict: 要素は長方形の箱。まず中身(content)が200pxある
      cells:
        3,3: content
        3,4: content
        3,5: content
        4,3: content
        4,4: content
        4,5: content
        5,3: content
        5,4: content
        5,5: content
      values:
        4,4: '200'
      focus:
        - 4,4
    - short: 4つの層
      verdict: 内側からcontent・padding20・border5・margin16の4層
      cells:
        0,0: margin
        0,1: margin
        0,2: margin
        0,3: margin
        0,4: margin
        0,5: margin
        0,6: margin
        0,7: margin
        0,8: margin
        1,0: margin
        1,1: border
        1,2: border
        1,3: border
        1,4: border
        1,5: border
        1,6: border
        1,7: border
        1,8: margin
        2,0: margin
        2,1: border
        2,2: padding
        2,3: padding
        2,4: padding
        2,5: padding
        2,6: padding
        2,7: border
        2,8: margin
        3,0: margin
        3,1: border
        3,2: padding
        3,3: content
        3,4: content
        3,5: content
        3,6: padding
        3,7: border
        3,8: margin
        4,0: margin
        4,1: border
        4,2: padding
        4,3: content
        4,4: content
        4,5: content
        4,6: padding
        4,7: border
        4,8: margin
        5,0: margin
        5,1: border
        5,2: padding
        5,3: content
        5,4: content
        5,5: content
        5,6: padding
        5,7: border
        5,8: margin
        6,0: margin
        6,1: border
        6,2: padding
        6,3: padding
        6,4: padding
        6,5: padding
        6,6: padding
        6,7: border
        6,8: margin
        7,0: margin
        7,1: border
        7,2: border
        7,3: border
        7,4: border
        7,5: border
        7,6: border
        7,7: border
        7,8: margin
        8,0: margin
        8,1: margin
        8,2: margin
        8,3: margin
        8,4: margin
        8,5: margin
        8,6: margin
        8,7: margin
        8,8: margin
      values:
        4,4: '200'
        2,4: '20'
        1,4: '5'
        0,4: '16'
        4,2: '20'
        4,1: '5'
        4,0: '16'
    - short: widthの範囲
      verdict: △ 既定(content-box)ではpaddingとborderが外側に足され、占める幅は250px
      cells:
        1,1: border
        1,2: border
        1,3: border
        1,4: border
        1,5: border
        1,6: border
        1,7: border
        2,1: border
        2,7: border
        3,1: border
        3,7: border
        4,1: border
        4,7: border
        5,1: border
        5,7: border
        6,1: border
        6,7: border
        7,1: border
        7,2: border
        7,3: border
        7,4: border
        7,5: border
        7,6: border
        7,7: border
        2,2: padding
        2,3: padding
        2,4: padding
        2,5: padding
        2,6: padding
        3,2: padding
        3,6: padding
        4,2: padding
        4,6: padding
        5,2: padding
        5,6: padding
        6,2: padding
        6,3: padding
        6,4: padding
        6,5: padding
        6,6: padding
      focus:
        - 4,1
        - 4,2
        - 4,6
        - 4,7
      callout:
        value: 250px
        label: 200+20×2+5×2
    - short: border-box
      verdict: ○ border-boxなら全体が200px。中身は150pxに縮んで収まる
      cells:
        1,1: included
        1,2: included
        1,3: included
        1,4: included
        1,5: included
        1,6: included
        1,7: included
        2,1: included
        2,7: included
        3,1: included
        3,7: included
        4,1: included
        4,7: included
        5,1: included
        5,7: included
        6,1: included
        6,7: included
        7,1: included
        7,2: included
        7,3: included
        7,4: included
        7,5: included
        7,6: included
        7,7: included
        2,2: included
        2,3: included
        2,4: included
        2,5: included
        2,6: included
        3,2: included
        3,6: included
        4,2: included
        4,6: included
        5,2: included
        5,6: included
        6,2: included
        6,3: included
        6,4: included
        6,5: included
        6,6: included
      values:
        4,4: '150'
      callout:
        value: 200px
        label: padding・border込み
    - short: marginの相殺
      verdict: △ 縦に隣り合うmargin16と16は足されず、大きいほうの16に重なることがある
      focus:
        - 0,4
        - 8,4
      callout:
        value: 16px
        label: 16+16ではなく16
  summary:
    title: widthが指す範囲
    columns:
      - content-box(既定)
      - border-box
    rows:
      - label: width:200pxの全体
        cells:
          - 250px
          - 200px
      - label: 中身の幅
        cells:
          - 200px
          - 150px
      - label: 背景色
        cells:
          - contentとpadding(とborderの下)に付く
          - contentとpadding(とborderの下)に付く
    note: marginには背景色が付かない。余白に色が要るならpaddingを使う。
tips:
  - レイアウトがずれたら、開発者ツールの要素欄で4層の大きさを図で確かめる
  - 幅100%にpaddingを足す前に、border-boxになっているか確認する
  - 縦の間隔が想定より小さいときは、marginの相殺を疑って片側だけに寄せる
---

## 概要

CSSでは、すべての要素が**箱**として扱われる。箱は、内側から順に、中身(content)・内側の余白(padding)・枠線(border)・外側の余白(margin)でできている。レイアウトのずれの多くは、この箱の大きさの計算を、思い違いすることで起こる。次の章の[Flexbox・Grid](/foundations/css-flexbox-grid-basics)も、この箱を並べる仕組み。

## 基礎文法

```css
.card {
  width: 200px;
  padding: 20px;
  border: 5px solid #888;
  margin: 16px;
}
```

| 層 | 役割 | 背景色 |
| --- | --- | --- |
| content | 文字や画像などの中身 | 付く |
| padding | 中身と枠線の間 | 付く |
| border | 枠線 | 付く(borderの下にも。既定のbackground-clip) |
| margin | 他の要素との間 | 付かない(透明) |

- 既定の`box-sizing: content-box`では、占める幅は、`width + padding左右 + border左右`
- `box-sizing: border-box`では、`width`が、padding と border を含む全体の幅になる
- ブラウザの開発者ツールの「要素」の欄で、各層の大きさを、図で確かめられる

## つまずきやすい点

- 幅を100%にして、さらにpaddingを足すと、親からはみ出す。`border-box`にしておくと、はみ出しにくい。多くのサイトは、全体に`*, *::before, *::after { box-sizing: border-box; }`を設定している
- 縦方向のmarginは、隣り合う要素どうしで、大きいほうに重なって、足されないことがある。横方向では、重ならない
- `margin`は、背景色が付かない。余白に色を付けたいときは、`padding`を使う
- インライン要素(`<span>`など)は、縦のmargin・widthが効かない。`display: inline-block`や`block`にする

## 実装例(コード)

```css
*,
*::before,
*::after {
  box-sizing: border-box;   /* width に padding と border を含める */
}

.card {
  width: 200px;             /* 全体で 200px(padding・border を含む) */
  padding: 20px;
  border: 5px solid #888;
  margin: 16px auto;        /* 上下 16px、左右は中央寄せ */
}
```
