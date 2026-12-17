---
name: リスト表示とkeyの基礎(React)
category: Framework
subcategory: Web(Next.js等)
summary: 配列をmapで要素の並びに変える方法と、各要素の同一性を示すkeyの役割。keyがずれると入力中の状態が別の行に移る。
operationSteps:
- label: 配列を用意する
  note: 表示したいデータの配列を持つ
- label: 行に入力する
  note: 2行目のみかんに下書きを入力した状態にする
- label: 先頭の行を消す
  note: りんごを消すと、みかんが1行目に上がる
- label: keyが番号だとずれる
  note: indexをkeyにすると、下書きが位置に残って別の行に付く
- label: 安定したidをkeyにする
  note: データのidをkeyにすれば、状態は行について移動する
visual:
  kind: grid
  question: 先頭の行を消したとき、入力中の下書きはどこへ行く?
  legend:
  - key: draft
    label: 入力中
    tone: amber
  - key: moved
    label: 行と一緒に移動
    tone: blue
  - key: wrong
    label: 別の行に付いた
    tone: pink
  rows:
  - 1行目
  - 2行目
  - 3行目
  cols:
  - key
  - 表示
  - 入力欄
  rowLabel: 位置
  colLabel: 項目
  initial:
  - - a
    - りんご
    - ''
  - - b
    - みかん
    - ''
  - - c
    - ぶどう
    - ''
  steps:
  - focus:
    - 0,1
    short: 配列を用意
    verdict: ○ 各行にデータのid(a・b・c)がある
  - cells:
      1,2: draft
    values:
      1,2: 下書き
    focus:
    - 1,2
    short: 入力する
    verdict: ○ みかんの行に入力中の状態がある
  - clear: true
    cells:
      0,2: moved
    values:
      0,0: b
      0,1: みかん
      0,2: 下書き
      1,0: c
      1,1: ぶどう
      1,2: ''
      2,0: ''
      2,1: ''
      2,2: ''
    focus:
    - 0,2
    short: 先頭を消す
    verdict: ○ key=bの行ごと、下書きが1行目へ移動
  - clear: true
    cells:
      1,2: wrong
    values:
      0,0: '0'
      0,1: みかん
      0,2: ''
      1,0: '1'
      1,1: ぶどう
      1,2: 下書き
      2,0: ''
      2,1: ''
      2,2: ''
    focus:
    - 1,2
    short: 番号keyのずれ
    verdict: × indexがkeyだと下書きが2行目の位置に残る
  - clear: true
    cells:
      0,2: moved
    values:
      0,0: b
      0,1: みかん
      0,2: 下書き
      1,0: c
      1,1: ぶどう
      1,2: ''
      2,0: ''
      2,1: ''
      2,2: ''
    focus:
    - 0,0
    short: idをkeyに
    verdict: ○ 安定したidなら状態は行についてくる
tips:
- keyには配列のindexではなく、データの安定したidを使う
- keyは兄弟要素の間で一意であればよく、全体で一意でなくてよい
- 並び替えや削除があるリストほど、keyの付け方を先に決める
---

## 概要

Reactでリストを表示するときは、配列を`map`で要素の並びに変換する。その際、各要素に**key**を付けて「どのデータの行か」をReactに伝える。keyは表示には出ないが、行の同一性を決める重要な情報である。

## 仕組み

- keyが同じ要素は「同じ行」として扱われ、入力欄の状態なども引き継がれる
- 削除・挿入・並び替えが起きると、Reactはkeyで前後の行を対応付ける
- index(0,1,2…)をkeyにすると、同一性が「位置」で決まってしまう
- keyは兄弟の間で一意であればよい。データベースのidなどが向く

## 具体例(コード)

```tsx
type Item = { id: string; name: string };

export function ItemList({ items }: { items: Item[] }) {
  return (
    <ul>
      {items.map((item) => (
        <li key={item.id}>{item.name}</li>
      ))}
    </ul>
  );
}
```

悪い例は`key={index}`である。先頭を消すと、みかんの行は「index=0の行」として扱われて空の入力状態を受け取り、みかんに入力した下書きは「index=1の行」であるぶどうの行に残る。

## よくある誤解

- 「keyは警告を消すためのもの」— 警告は結果であり、本来は行の対応付けのための情報である
- 「keyにランダムな値を使えばよい」— 描画のたびに変わると毎回作り直され、状態が消える
- 「静的なリストでも必ずidが要る」— 並びも中身も変わらない場合はindexでも実害は小さいが、後から変更が入ることが多い

## まとめ

リストのkeyには、データに紐づく安定したidを使う。そうすれば削除や並び替えでも、状態が正しい行について移動する。
