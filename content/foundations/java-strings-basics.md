---
name: 文字列とchar配列の基礎
category: プログラミング言語
subcategory: Java
masteryBadge: done
summary: JavaのStringはchar配列に近い内部構造を持つイミュータブルな参照型。charという専用のプリミティブ型も存在する。
operationSteps:
  - label: "Stringは不変の参照型"
    note: "一度作ると、中身を書き換えられない"
  - label: "charAtで1文字を取得する"
    note: "s.charAt(0) で、先頭の文字を取得する"
  - label: "変更は新しい文字列を作る"
    note: "連結や置換は、新しい String を返す"
  - label: "連結を繰り返すと重い"
    note: "ループでの連結は、毎回、新しい文字列を作る"
  - label: "StringBuilderで効率よく組み立てる"
    note: "多くの連結には、StringBuilder を使う"
visual:
  kind: grid
  question: '"Player" の先頭を X に変えると、元の文字列はどうなる?'
  legend:
    - key: orig
      label: 元のString(不変)
      tone: blue
      mark: 元
    - key: hit
      label: charAtで取得
      tone: amber
      mark: →
    - key: new
      label: 新しく作られた文字列
      tone: green
      mark: 新
    - key: buf
      label: StringBuilderに蓄積中
      tone: cyan
      mark: 蓄
  rows:
    - name
    - chars[]
    - 結果
  cols:
    - '0'
    - '1'
    - '2'
    - '3'
    - '4'
    - '5'
  rowLabel: 対象
  colLabel: 添字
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
  steps:
    - short: 不変
      cells:
        0,0: orig
        0,1: orig
        0,2: orig
        0,3: orig
        0,4: orig
        0,5: orig
      verdict: String "Player"は一度作ると中身を書き換えられない
    - short: charAt
      cells:
        0,0: hit
      focus:
        - 0,0
      callout:
        value: name.charAt(0) = 'P'
        label: '[]は使えない'
      verdict: 先頭の'P'はcharAt(0)で取得する。name[0]とは書けない
    - short: 新しい文字列
      values:
        1,0: X
        1,1: l
        1,2: a
        1,3: 'y'
        1,4: e
        1,5: r
        2,0: X
        2,1: l
        2,2: a
        2,3: 'y'
        2,4: e
        2,5: r
      cells:
        1,0: hit
        2,0: new
        2,1: new
        2,2: new
        2,3: new
        2,4: new
        2,5: new
      verdict: ○ char配列で書き換えてnew Stringすると"Xlayer"ができ、元のnameは"Player"のまま
    - short: 連結の繰り返し
      cells:
        2,0: buf
        2,1: buf
        2,2: buf
      callout:
        value: += のたびに新規生成
        label: 古い文字列は捨てられる
      verdict: △ ループで+=すると毎回新しいStringが作られ、GCの負荷が増える
    - short: StringBuilder
      cells:
        2,3: buf
        2,4: buf
        2,5: buf
      callout:
        value: sb.toString()
        label: 最後に1回だけ文字列化
      verdict: ○ StringBuilderにappendで溜め、最後にtoStringで1回だけ作る
  summary: Stringは不変で変更は新しい文字列を作る。連結の繰り返しにはStringBuilderを使う。
tips:
  - lengthの括弧で迷ったら、Stringはメソッド、配列はフィールドと対で覚えると間違えにくい
  - ループ内の文字列連結を見つけたら、StringBuilderへの置き換えをまず検討する
  - 1文字ずつ書き換えたいときはtoCharArrayで配列にしてから、最後に文字列へ戻すとよい
---

## 概要

Javaは[C#](/foundations/csharp-strings-basics)と同様、`char`という1文字専用のプリミティブ型を持ち、`String`はイミュータブルな文字の列として実装されている。[Pythonのようにchar型を持たない言語](/foundations/python-strings-basics)とは異なり、C系の言語らしい明確な型の区別を保っている。

## 基礎文法

```java
String name = "Player";
char firstChar = name.charAt(0); // 'P' (charAt()メソッドでアクセス、配列のような[]は使えない)
// name.charAt(0) = 'X'; // エラー: Stringはイミュータブル、直接の書き換え不可

char[] chars = name.toCharArray(); // char配列に変換すれば書き換え可能
chars[0] = 'X';
String modified = new String(chars); // "Xlayer"

int length = name.length(); // メソッドとして呼び出す(配列のlengthはフィールドだが、Stringは異なる)
```

## つまずきやすい点

- `String`の`length()`はメソッド(括弧が必要)だが、[配列の`length`](/foundations/java-arrays-basics)はフィールド(括弧なし)という非対称性がある。この違いはJavaの初学者が最も頻繁に間違えるポイントの1つ
- `String`はC#と違い`[]`でのインデックスアクセスができず、`charAt(index)`メソッドを使う必要がある。配列と文字列で異なるアクセス方法を要求される点が、C#やPythonとの大きな違い
- 頻繁な文字列連結(`+=`)は、[C#のStringBuilder](/foundations/csharp-strings-basics)と同様に新しいStringオブジェクトを毎回生成し[ガベージコレクション](/foundations/java-garbage-collection-basics)の負荷を増やす。Javaでも同様に`StringBuilder`クラスを使うのが定石

## 実装例(コード)

```java
// StringBuilderを使った効率的な文字列構築
StringBuilder sb = new StringBuilder();
for (String item : items) {
    sb.append(item).append(", ");
}
String result = sb.toString();
```
