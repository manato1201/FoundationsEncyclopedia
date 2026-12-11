---
name: 配列の基礎
category: プログラミング言語
subcategory: C#
masteryBadge: done
summary: C#の配列は固定長で、宣言時にサイズを決める。可変長が必要な場合はList<T>を使う。
operationSteps:
  - label: 配列を宣言する
    note: 要素数を決めて作る。要素は初期値で埋まる
  - label: インデックスで読み書きする
    note: 0始まりの番号で要素を指定する
  - label: Lengthで要素数を知る
    note: 末尾の番号は Length - 1
  - label: 範囲外に注意する
    note: Length 以上の番号は例外になる
  - label: 関数に渡して書き換える
    note: 参照が渡るので、変更は呼び出し元にも反映される
visual:
  kind: trace
  language: csharp
  question: 配列を関数に渡して書き換えると、呼び出し元はどうなる?
  code: |-
    int[] scores = new int[5];
    scores[0] = 100;
    int first = scores[0];
    int length = scores.Length;
    // scores[5] は範囲外で例外
    void DoubleAll(int[] arr)
    {
        for (int i = 0; i < arr.Length; i++) arr[i] *= 2;
    }
    int[] numbers = { 1, 2, 3 };
    DoubleAll(numbers);
  vars:
    - id: scores
      label: scores
    - id: first
      label: first
    - id: length
      label: length
    - id: numbers
      label: numbers
  panes:
    - vars
    - output
  steps:
    - short: 宣言
      line: 1
      set:
        scores: '{0, 0, 0, 0, 0}'
      verdict: 要素数5で固定され、各要素は0で初期化される
    - short: 読み書き
      line: 3
      set:
        scores: '{100, 0, 0, 0, 0}'
        first: '100'
      verdict: scores[0] に100を入れ、読み戻すと first は100。番号は0始まり
    - short: Length
      line: 4
      set:
        length: '5'
      verdict: Length は5。使える番号は0〜4で、末尾は Length - 1
    - short: 範囲外
      line: 5
      verdict: × scores[5] は末尾+1で、IndexOutOfRangeException になる
    - short: 関数へ渡す
      line: 10
      set:
        numbers: '{2, 4, 6}'
      verdict: ○ DoubleAll の書き換えが呼び出し元にも反映され、numbers は {2, 4, 6} になる
  summary: 配列は固定長で0始まり、Length が要素数。参照型なので関数内の要素の書き換えは呼び出し元にも反映される。
tips:
  - 要素を追加・削除したくなったら、配列ではなく List<T> への置き換えを先に検討するとよい。
  - 末尾を触るコードは Length - 1 と書いて、範囲外にならないか目で確かめるとよい。
  - 関数に渡した配列を書き換える場合は、呼び出し元にも変わることを名前やコメントで示すとよい。
---

## 概要

C#の配列(`T[]`)は、宣言時にサイズが固定される連続したメモリ領域。[配列と連結リストの違い](/foundations/array-vs-linked-list)で扱った通り、インデックスによるアクセスがO(1)で高速な反面、要素数を後から変更できない。可変長が必要な場合は`List<T>`を使うのが実務では一般的。

## 基礎文法

```csharp
int[] scores = new int[5];        // 要素数5の配列(各要素は0で初期化される)
int[] fixedScores = { 90, 80, 70 }; // 初期値を指定して作成(要素数は自動で3)

scores[0] = 100;   // インデックスは0始まり
int first = scores[0];
int length = scores.Length; // 要素数の取得
```

## つまずきやすい点

- 配列のインデックスは0から始まり、末尾は`Length - 1`になる。`scores[scores.Length]`のように末尾+1にアクセスすると`IndexOutOfRangeException`が発生する
- 配列は宣言時のサイズで固定される。要素を追加・削除したい場合、配列自体にはその機能がなく、`Array.Resize`(内部で新しい配列を作り直す、コストの高い操作)を使うか、そもそもList&lt;T&gt;のような[可変長のコレクション](/foundations/java-collections-basics)を使うべき
- 配列は参照型として扱われる(要素の型が値型でも、配列そのものは参照型)。配列を関数に渡すと、その配列の参照が渡されるため、関数内での要素の書き換えは呼び出し元にも反映される

## 実装例(コード)

```csharp
// 配列を関数に渡すと、中身の変更は呼び出し元にも反映される
void DoubleAll(int[] arr)
{
    for (int i = 0; i < arr.Length; i++)
    {
        arr[i] *= 2;
    }
}

int[] numbers = { 1, 2, 3 };
DoubleAll(numbers);
// numbers は { 2, 4, 6 } になっている
```
