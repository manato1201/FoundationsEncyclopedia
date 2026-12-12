---
name: 文字列の基礎(char型を持たない設計)
category: プログラミング言語
subcategory: TypeScript
masteryBadge: done
summary: TypeScriptにもPythonと同様charという専用型がなく、1文字は「長さ1の文字列」として扱われる。
operationSteps:
  - label: "char型はない"
    note: "1文字も、長さ1の文字列"
  - label: "インデックスで1文字を取得する"
    note: "s[0] や charAt で、取得する"
  - label: "文字列は不変"
    note: "書き換えると、新しい文字列ができる"
  - label: "テンプレートリテラルで組み立てる"
    note: "`${name}さん` のように、値を埋め込む"
  - label: "サロゲートペアに注意する"
    note: "絵文字などは、1文字でも、length が2になる場合がある"
visual:
  kind: grid
  question: name[0]を取り出したり書き換えたりすると、どうなる?
  legend:
    - key: char
      label: 1文字の文字列
      tone: blue
      mark: 字
    - key: changed
      label: 書き換え後
      tone: green
      mark: 新
    - key: surrogate
      label: 2単位分
      tone: pink
      mark: '2'
  rows:
    - name
    - chars
    - modified
    - 絵文字
  cols:
    - '0'
    - '1'
    - '2'
    - '3'
    - '4'
    - '5'
  initial:
    - - P
      - l
      - a
      - 'y'
      - e
      - r
    - - ''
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
    - - ''
      - ''
      - ''
      - ''
      - ''
      - ''
  steps:
    - short: char型なし
      cells:
        0,0: char
        0,1: char
        0,2: char
        0,3: char
        0,4: char
        0,5: char
      verdict: 1文字も長さ1の文字列で、専用のchar型はない
    - short: 1文字取得
      focus:
        - 0,0
      verdict: ○ name[0]は"P"というstring型で取り出せる
    - short: 不変
      cells:
        1,0: changed
        1,1: changed
        1,2: changed
        1,3: changed
        1,4: changed
        1,5: changed
      values:
        1,0: X
        1,1: l
        1,2: a
        1,3: 'y'
        1,4: e
        1,5: r
        2,0: Xlayer
      verdict: △ 直接書き換えは効かず、配列に分けてjoinした"Xlayer"が新しい文字列になる
    - short: 組み立て
      cells:
        2,1: changed
      values:
        2,1: Aliceさんのスコアは90点です
      verdict: ○ テンプレートリテラルで値を埋め込んで組み立てられる
    - short: サロゲート
      cells:
        3,0: surrogate
        3,1: surrogate
      values:
        3,0: 絵文字
        3,1: length=2
      verdict: × 絵文字は見た目1文字でもlengthが2になる場合がある
  summary: 1文字も文字列で、文字列自体は不変。lengthは見た目の文字数とずれることがある。
tips:
  - 文字列を書き換えたつもりで変わっていないときは、splitしてjoinするなど新しい文字列を作る形に直すとよい
  - 文字数を数える場面では絵文字でlengthが2になる場合を想定し、見た目の文字数と一致するか確かめる
  - 連結が増えて読みにくくなったら、テンプレートリテラルで値を埋め込む形に寄せるとよい
---

## 概要

TypeScript(JavaScript)には、[C#のchar型](/foundations/csharp-strings-basics)のような1文字専用の型がない。[Pythonの文字列](/foundations/python-strings-basics)と同様、1文字を取り出してもそれは`string`型のままで、「長さ1の文字列」として扱われる。

## 基礎文法

```typescript
const name: string = "Player";
const firstChar: string = name[0]; // "P" (これもstring型)
// name[0] = "X"; // TypeScriptではコンパイルエラー。JS実行時も文字列は不変(非strictでは無視、strictでは例外)

const chars: string[] = name.split(""); // 1文字ずつの配列に変換
chars[0] = "X";
const modified: string = chars.join(""); // "Xlayer"

const length: number = name.length;
```

## つまずきやすい点

- 文字列はイミュータブルで、TypeScriptでは`name[0] = "X"`はコンパイルエラーになる。JavaScriptに変換後の実行時も文字列は書き換わらず、非strictでは代入が無視され、strictモードでは例外になる。新しい文字列を作る必要がある
- `.length`が返す値は、絵文字のような一部の文字(サロゲートペアを使う文字)では「見た目の文字数」と一致しないことがある。[C#の文字列とchar配列の基礎](/foundations/csharp-strings-basics)で触れたのと同種の問題が、JavaScriptのUTF-16ベースの文字列表現にも存在する
- テンプレートリテラル(バッククォート`` ` ``で囲む書き方)を使うと、変数の埋め込みや複数行文字列を簡潔に書ける。旧来の`+`による文字列連結よりも可読性が高く、現在のTypeScript/JavaScriptコードでは基本的にこちらが推奨される

## 実装例(コード)

```typescript
// テンプレートリテラルでの文字列構築
const name = "Alice";
const score = 90;
const message = `${name}さんのスコアは${score}点です`; // 変数を直接埋め込める
```
