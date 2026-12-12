---
name: 自作関数(メソッド)の基礎
category: プログラミング言語
subcategory: Java
masteryBadge: done
summary: JavaはC#と同様、関数はクラス内の「メソッド」として定義する。全ての引数は値渡しである点が特徴。
operationSteps:
  - label: "メソッドを定義する"
    note: "修飾子(省略可)・戻り値の型・名前・引数を書く"
  - label: "本体を書いて値を返す"
    note: "処理を書き、return で返す"
  - label: "呼び出して引数を渡す"
    note: "Javaの引数は、値渡し(参照も値として渡される)"
  - label: "オーバーロードで使い分ける"
    note: "同じ名前で、引数が異なるメソッドを作れる"
  - label: "staticかインスタンスかを選ぶ"
    note: "オブジェクトなしで呼ぶなら static"
visual:
  kind: trace
  language: java
  question: メソッドの中でリストに足した100は、呼び出し元にも残る?
  code: |-
    int add(int a, int b) { return a + b; }
    void addScore(List<Integer> scores) {
        scores.add(100);
    }
    void reassign(List<Integer> scores) {
        scores = new ArrayList<>();
    }
    void takeDamage(int amount) { takeDamage(amount, false); }
    void takeDamage(int amount, boolean isCritical) { }
    static int twice(int n) { return n * 2; }
  vars:
    - id: result
      label: add(2, 3)
    - id: list
      label: 呼び出し元のlist
    - id: call
      label: 呼び方
  panes:
    - vars
    - stack
    - output
  steps:
    - short: 定義
      line: 1
      stack:
        - fn: main
      verdict: 修飾子(省略可)・戻り値の型・名前・引数でメソッドを定義する
    - short: return
      line: 1
      set:
        result: '5'
      verdict: add(2, 3)は本体で計算して5を返す
    - short: 値渡し
      line: 3
      set:
        list: '[90, 100]'
      stack:
        - fn: addScore
          note: 参照のコピーを受け取る
        - fn: main
      verdict: ○ 参照のコピーが渡るので、同じリストへのadd(100)は呼び出し元にも残る
    - short: オーバーロード
      line: 8
      set:
        list: '[90, 100]（reassignを呼んでも再代入では変わらない）'
        call: takeDamage(10) → (10, false)
      stack:
        - fn: main
      verdict: △ reassign内の再代入は元に届かない。デフォルト引数の代わりは引数の数違いのオーバーロード
    - short: static
      line: 10
      set:
        call: twice(4) = 8（オブジェクト不要）
      verdict: ○ staticならクラス名から直接呼べる。戻り値の型だけ違うオーバーロードは不可
  summary: 引数は常に値渡し。参照型は参照のコピーが渡るため中身の変更は共有され、再代入は届かない。
tips:
  - 引数のリストを書き換えるメソッドは、呼び出し元にも効く前提で名前やコメントに明示するとよい
  - 引数の組み合わせが増えたら、オーバーロードを増やす前に設定用オブジェクトへまとめるか検討する
  - オーバーライドのつもりのメソッドには@Overrideを付け、名前のタイプミスをコンパイラに検出させる
---

## 概要

Javaの関数は[C#の自作関数の基礎](/foundations/csharp-custom-functions-basics)と同様、クラス内にメソッドとして定義する静的型付けの文法を持つ。C#と大きく異なる点として、Javaには`ref`/`out`のような参照渡しの仕組みが一切なく、全ての引数は常に値渡しで統一されている。

## 基礎文法

```java
int add(int a, int b) {
    return a + b;
}

void printMessage(String message) {
    System.out.println(message);
}

// Javaにはデフォルト引数がない。オーバーロードで代用する
void takeDamage(int amount) {
    takeDamage(amount, false);
}
void takeDamage(int amount, boolean isCritical) {
    // ...
}
```

## つまずきやすい点

- 「Javaは全て値渡し」と言われるが、参照型の変数を渡した場合、渡されるのは「参照のコピー」であるため、メソッド内でオブジェクトのフィールドを変更すると呼び出し元にも影響する(オブジェクト自体は共有されている)。ただし、メソッド内でその変数自体に別のオブジェクトを再代入しても、呼び出し元の変数は元のオブジェクトを指したままになる。この「値渡しだが参照の値が渡される」という二重の性質が誤解を生みやすい
- JavaにはC#のデフォルト引数(`bool isCritical = false`のような記法)がない。同じ処理を異なる引数の数で呼べるようにしたい場合は、メソッドのオーバーロードで代用する必要がある
- メソッドのオーバーロードは、引数の「型」や「数」で区別されるが、戻り値の型だけが異なるオーバーロードは許可されない。「戻り値だけ変えたメソッドを定義したい」という発想はJavaでは通用しない

## 実装例(コード)

```java
// 参照型引数の「値渡しだが参照は共有される」性質の例
void addScore(List<Integer> scores) {
    scores.add(100); // 呼び出し元のリストにも反映される(同じオブジェクトを参照しているため)
}

void reassign(List<Integer> scores) {
    scores = new ArrayList<>(); // 呼び出し元の変数には影響しない(ローカルの再代入)
}
```
