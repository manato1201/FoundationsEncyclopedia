---
name: "配列の基礎(PHP)"
category: プログラミング言語
subcategory: "PHP"
summary: "PHPの配列は、番号で並べるリストにも、キーで引く連想配列にもなる1つの型。array_map や array_filter で変換・絞り込みができる。"
claim: "PHP の配列は、リストと連想配列を兼ねる1つの型。filter では、キーが保たれる。"
operationSteps:
  - label: "配列を作る"
    note: "`$names = ['Ann', 'Bob'];`(番号で並ぶ)や、`$prices = ['pen' => 100];`(キーで引く)と書く"
  - label: "要素を追加・更新する"
    note: "`$names[] = 'Cid';` で末尾に追加。`$prices['bag'] = 3000;` でキーを指定して追加・更新する"
  - label: "要素を読む"
    note: "`$names[0]`、`$prices['pen']`。存在しないキーを読むと、警告が出る(`??` で既定値を使える)"
  - label: "foreachで全部を回す"
    note: "`foreach ($prices as $item => $price)` で、キーと値を取り出す"
  - label: "map・filterで加工する"
    note: "`array_map` は変換、`array_filter` は絞り込み。どちらも新しい配列を返す"
quiz:
  - question: "array_filter で絞り込んだ配列の、キーはどうなるか"
    choices:
      - "元のキーが保たれる"
      - "0から振り直される"
      - "すべて文字列になる"
    answer: 0
    explanation: "array_filter は元のキーを保つ。番号を振り直したいときは、array_values を通す。"
visual:
  kind: grid
  question: リストと連想配列が同じ型のPHPで、filterした後のキーはどうなる?
  legend:
    - key: in
      label: 配列に入っている
      tone: blue
      mark: 入
    - key: read
      label: 読んでいる
      tone: amber
      mark: 読
    - key: kept
      label: filterで残る
      tone: green
      mark: 残
    - key: out
      label: filterで落ちる
      tone: gray
      mark: 落
  rows:
    - 0 / pen
    - 1 / book
    - 2 / bag
    - cup
  cols:
    - キー
    - 値
  rowLabel: 要素
  colLabel: 中身
  initial:
    - - '0'
      - Ann
    - - '1'
      - Bob
    - - ''
      - ''
    - - ''
      - ''
  steps:
    - short: 作る
      verdict: ○ $namesは0,1の番号キー、$pricesはpen,bookの文字キーで同じ型
      cells:
        0,0: in
        0,1: in
        1,0: in
        1,1: in
    - short: 追加
      verdict: ○ $names[]で2にCid、$prices['bag']=3000が増える
      values:
        2,0: 2 / bag
        2,1: Cid / 3000
      cells:
        2,0: in
        2,1: in
      focus:
        - 2,0
        - 2,1
    - short: 読む
      verdict: △ $prices['cup']は無いので ?? 0 で既定値0になる
      values:
        3,0: cup
        3,1: '?? 0'
      cells:
        3,0: read
        3,1: read
      focus:
        - 0,1
        - 3,1
    - short: foreach
      verdict: ○ foreachはキーと値を組で取り出す(pen:100など)
      values:
        0,0: pen
        0,1: '100'
        1,0: book
        1,1: '800'
        2,0: bag
        2,1: '3000'
        3,0: ''
        3,1: ''
      cells:
        0,0: read
        0,1: read
        1,0: read
        1,1: read
        2,0: read
        2,1: read
        3,0: out
        3,1: out
    - short: filter
      verdict: ○ 500円以上はbookとbag。キーは振り直されず保たれる
      cells:
        0,0: out
        0,1: out
        1,0: kept
        1,1: kept
        2,0: kept
        2,1: kept
      focus:
        - 1,0
        - 2,0
  summary:
    title: PHPの配列
    columns:
      - リスト
      - 連想配列
    rows:
      - label: キー
        cells:
          - 0,1,2…の番号
          - penなど文字列
      - label: filter後
        cells:
          - △ 番号が飛ぶ
          - ○ キーが残る
    note: 番号を振り直すならarray_valuesを通す
tips:
  - 番号キーの配列はarray_filter後にキーが飛ぶのでarray_valuesで振り直す。連想配列はキーを残すか先に確認する。
  - 存在しないキーは警告になるため、外部入力由来のキーは ?? かissetで先に受ける形にそろえるとよい。
  - 配列は代入でコピーされるので、関数内で変えたいときだけ &$arr の参照渡しにするとよい。
---

## 概要

PHPの配列は、**番号で並べるリスト**と、**キーで値を引く連想配列**を、同じ`array`という1つの型で扱う。内部では、順序付きの対応表になっている。Webアプリでは、フォームの入力やデータベースの結果、JSONの変換結果など、あらゆる場面で使われる。

## 基礎文法

```php
<?php
$names = ['Ann', 'Bob'];
$names[] = 'Cid';                       // 末尾に追加
echo count($names);                     // 3

$prices = ['pen' => 100, 'book' => 800];
$prices['bag'] = 3000;
echo $prices['pen'];                    // 100
echo $prices['cup'] ?? 0;               // 存在しないキー: 0(既定値)

foreach ($prices as $item => $price) {
    echo "$item: $price\n";
}
```

| 関数 | 働き |
| --- | --- |
| `count($a)` | 要素数 |
| `isset($a['k'])` | キーが存在し、`null`でない |
| `array_key_exists('k', $a)` | キーが存在する(値が`null`でもtrue) |
| `array_keys($a)` / `array_values($a)` | キーだけ / 値だけの配列 |
| `in_array($v, $a)` | 値が含まれるか |

## つまずきやすい点

- 存在しないキーを読むと、警告が出る。`??`や`isset`で先に確認する
- 配列は、代入すると値としてコピーされる(参照ではない)。関数に渡して中で変更しても、呼び出し元は変わらない。変えたいときは、参照渡し(`&$arr`)にする
- `array_filter`は、元のキーを保つ。番号キーの配列では結果の番号が飛ぶので、振り直すには`array_values`を使う。連想配列では意味のあるキーが残るため、無条件に`array_values`を通すとキーが捨てられ、JSONでもオブジェクトから配列に変わってしまう
- `in_array`は、既定では型を厳密に比べない。厳密にするには、第3引数に`true`を渡す

## 実装例(コード)

```php
<?php
$prices = ['pen' => 100, 'book' => 800, 'bag' => 3000];

// 500円以上だけに絞る(キーは保たれる)
$expensive = array_filter($prices, fn($p) => $p >= 500);
echo implode(',', array_keys($expensive));   // book,bag

// 税込みの値に変換する
$withTax = array_map(fn($p) => (int) round($p * 1.1), $prices);
echo $withTax['pen'];                        // 110
```
