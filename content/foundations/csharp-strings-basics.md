---
name: 文字列とchar配列の基礎
category: プログラミング言語
subcategory: C#
masteryBadge: done
summary: C#のstringはchar(文字)の読み取り専用シーケンス。内部的には配列に近いが直接要素を書き換えられない。
operationSteps:
  - label: "文字列はcharの並び"
    note: "string は、char(1文字)の、読み取り専用の並び"
  - label: "インデックスで1文字を読む"
    note: "s[0] で、先頭の文字を取得できる"
  - label: "書き換えはできない"
    note: "文字列は不変。変更すると、新しい文字列ができる"
  - label: "連結を繰り返すと重い"
    note: "ループでの連結は、毎回、新しい文字列を作る"
  - label: "StringBuilderで効率よく組み立てる"
    note: "多くの連結には、StringBuilderを使う"
visual:
  kind: grid
  question: '"Player" の先頭を X に変えると、元の文字列はどうなる?'
  legend:
    - key: orig
      label: 元の文字列
      tone: blue
      mark: 元
    - key: read
      label: 読んだ文字
      tone: amber
      mark: 読
    - key: changed
      label: 書き換えた char[]
      tone: green
      mark: 変
    - key: concat
      label: 連結でできた新文字列
      tone: violet
      mark: 新
    - key: builder
      label: StringBuilder の結果
      tone: cyan
      mark: 組
  rows:
    - name
    - chars
    - 新しい文字列
  cols:
    - '0'
    - '1'
    - '2'
    - '3'
    - '4'
    - '5'
    - '6'
  rowLabel: 置き場所
  colLabel: インデックス
  initial:
    - - P
      - l
      - a
      - 'y'
      - e
      - r
      - ''
    - - ''
      - ''
      - ''
      - ''
      - ''
      - ''
      - ''
    - - ''
      - ''
      - ''
      - ''
      - ''
      - ''
      - ''
  steps:
    - short: charの並び
      cells:
        0,0: orig
        0,1: orig
        0,2: orig
        0,3: orig
        0,4: orig
        0,5: orig
      callout:
        value: Length = 6
        label: '"Player" の文字数'
      verdict: string は char の読み取り専用の並びで、Length は6になる
    - short: 1文字を読む
      cells:
        0,0: read
      focus:
        - 0,0
      callout:
        value: name[0] = 'P'
        label: インデックスで読む
      verdict: name[0] で先頭の 'P' を読める。読み取りは可能
    - short: 書き換え不可
      values:
        1,0: X
        1,1: l
        1,2: a
        1,3: 'y'
        1,4: e
        1,5: r
      cells:
        0,0: orig
        0,1: orig
        0,2: orig
        0,3: orig
        0,4: orig
        0,5: orig
        1,0: changed
        1,1: changed
        1,2: changed
        1,3: changed
        1,4: changed
        1,5: changed
      verdict: name[0] = 'X' はエラー。char[] に変換して書き換えると "Xlayer" になり、name は "Player" のまま
    - short: 連結は重い
      values:
        2,0: P
        2,1: l
        2,2: a
        2,3: 'y'
        2,4: e
        2,5: r
        2,6: '!'
      cells:
        2,0: concat
        2,1: concat
        2,2: concat
        2,3: concat
        2,4: concat
        2,5: concat
        2,6: concat
      verdict: name += "!" は変更ではなく "Player!" という新しい文字列の生成。ループでは毎回作られる
    - short: StringBuilder
      cells:
        2,0: builder
        2,1: builder
        2,2: builder
        2,3: builder
        2,4: builder
        2,5: builder
        2,6: builder
      verdict: ○ 多くの連結は StringBuilder に Append して組み立て、最後に ToString する
  summary: string は不変で、変更に見える操作は新しい文字列を作る。書き換えは char[] 経由、大量の連結は StringBuilder を使う。
tips:
  - ループの中で += を繰り返している箇所は、StringBuilder への置き換え候補として探すとよい。
  - 絵文字ではLength(UTF-16コードユニット数)が見た目の文字数とずれる。文字数は書記素クラスタで数え、表示幅は別に計算するとよい。
  - 大文字小文字を区別しない比較は、StringComparison.OrdinalIgnoreCase を明示すると意図が伝わる。
---

## 概要

C#の`string`は、内部的には`char`(1文字を表す値型)の連続したシーケンスに近い構造を持つが、配列と違って各文字を直接書き換えることはできない(イミュータブル)。文字を1つずつ扱いたい場合は、インデックスでの読み取りアクセスや、明示的な`char[]`への変換を行う。

## 基礎文法

```csharp
string name = "Player";
char firstChar = name[0]; // 'P' (読み取りは可能)
// name[0] = 'X'; // コンパイルエラー: stringの要素は書き換えられない

char[] chars = name.ToCharArray(); // char配列に変換すれば書き換え可能
chars[0] = 'X';
string modified = new string(chars); // "Xlayer"

int length = name.Length; // 文字数
```

## つまずきやすい点

- `string`はイミュータブル(不変)なため、`name += "!"`のような「変更」に見える操作は、実際には新しい文字列オブジェクトを毎回生成している。ループの中で文字列連結を繰り返すと、その都度新しいオブジェクトが生成されGCの負荷([ガベージコレクションの基礎](/foundations/java-garbage-collection-basics)参照)が増えるため、大量の連結には`StringBuilder`を使うのが定石
- `char`はC#では1文字(UTF-16の1コードユニット)を表すが、絵文字のような一部の文字はUTF-16で2コードユニット(サロゲートペア)を必要とする。`string.Length`が「見た目の文字数」と一致しないことがある点に注意が必要
- 文字列比較(`==`や`Equals`)はデフォルトで大文字小文字を区別する。区別しない比較をしたい場合は`StringComparison.OrdinalIgnoreCase`のようなオプションを明示する必要がある

## 実装例(コード)

```csharp
// ループの中での文字列連結を避け、StringBuilderを使う例
var sb = new StringBuilder();
foreach (var item in items)
{
    sb.Append(item).Append(", ");
}
string result = sb.ToString();
```
