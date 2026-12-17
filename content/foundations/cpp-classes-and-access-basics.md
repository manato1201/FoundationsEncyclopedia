---
name: クラスとアクセス制御の基礎
category: プログラミング言語
subcategory: C++
summary: データとそれを操作する関数を1つの型にまとめ、privateで中身を隠して公開メソッド経由でのみ触らせる仕組み。
operationSteps:
  - label: "クラスを定義する"
    note: "データ(メンバ変数)と操作(メンバ関数)を1つの型にまとめる"
  - label: "privateで中身を隠す"
    note: "classの既定はprivate。外からは直接触れない"
  - label: "コンストラクタで初期化する"
    note: "オブジェクト生成時に、初期値を必ず入れる"
  - label: "メソッド経由で操作する"
    note: "inc()のような公開メソッドだけが中身を変える"
  - label: "constメソッドで読む"
    note: "get() constは、オブジェクトを変更しない約束"
visual:
  kind: trace
  language: cpp
  question: "c.n = 99 と直接書けないのはなぜで、値はどう変わる?"
  code: |
    #include <iostream>
    class Counter {
        int n;                       // private(既定)
    public:
        explicit Counter(int start) : n(start) {}
        void inc() { ++n; }
        int get() const { return n; }
    };
    int main() {
        Counter c(10);
        c.inc();
        c.inc();
        // c.n = 99;                  // コンパイルエラー
        std::cout << c.get() << "\n";
    }
  vars:
    - { id: n, label: "c.n(private)" }
  panes: [vars, output]
  steps:
    - short: "定義"
      line: 2
      verdict: "Counterは「int 1つと、その操作」をまとめた型になる"
    - short: "private"
      line: 3
      verdict: "× nはprivateなので、クラスの外から c.n とは書けない"
    - short: "初期化"
      line: 10
      set: { n: "10" }
      verdict: "コンストラクタが生成と同時に n=10 を入れる(未初期化にならない)"
    - short: "操作"
      line: 12
      set: { n: "12" }
      verdict: "inc()を2回呼ぶと n は 10→11→12。変えられるのはメソッドだけ"
    - short: "読む"
      line: 14
      output: "12"
      verdict: "○ get() const で読み取り、12が出力される"
  summary: "中身(private)を隠し、操作(publicメソッド)だけを公開すると、検査を入れれば不正な状態を防げる型になる。"
tips:
  - "メンバ変数は原則privateにし、必要な操作だけをpublicメソッドとして公開するとよい。"
  - "コンストラクタでは代入でなくメンバ初期化子リスト(: n(start))で初期化するとよい。"
  - "状態を変えないメソッドにはconstを付け、constオブジェクトからも呼べるようにするとよい。"
---

## 概要

クラスは、関連するデータ(メンバ変数)とその操作(メンバ関数)を1つの型にまとめる仕組み。`class`では既定のアクセスが`private`で、クラスの外からは触れない。`public`にしたメソッド経由でのみ操作させることで、コンストラクタやメソッドに検査を入れれば、「カウンタが負になる」「上限を超える」といった不正な状態を型の側で防げる(この例のCounter自体は負の初期値を検査していない)。これをカプセル化という。

## 基礎文法

```cpp
class Counter {
    int n;                       // private(既定): 外からは触れない
public:
    explicit Counter(int start) : n(start) {}
    void inc() { ++n; }
    int get() const { return n; }
};

Counter c(10);
c.inc();
// c.n = 99;                  // コンパイルエラー(private)
```

- `struct`との違いは既定のアクセス(メンバと継承)だけ(`struct`は既定`public`、`class`は既定`private`)。使い分けは「中身を隠したいか」という意図の表明になる
- コンストラクタはクラス名と同じ名前の関数で、生成時に自動で呼ばれる。`: n(start)`の部分をメンバ初期化子リストといい、本体での代入より前に初期化できる
- 引数1つのコンストラクタに付ける`explicit`は、意図しない暗黙変換(`Counter c = 10;`のような書き方)を禁止する
- メソッド末尾の`const`は「このメソッドはオブジェクトを変更しない」という約束。`const`なオブジェクトからは`const`メソッドしか呼べない

## つまずきやすい点

- `private`はセキュリティの仕組みではない。同じクラスの別インスタンスの`private`メンバにはアクセスできるし、目的は「うっかり触って不変条件を壊す」ことを防ぐことにある
- メンバ初期化子リストで初期化し忘れた組み込み型のメンバは未初期化(不定値)になる。宣言時の初期値(`int n = 0;`)を併用すると安全
- セッターを全メンバ分用意すると、隠した意味がほぼ消える。「値を入れる」ではなく「何をしたいか」(inc、resetなど)でメソッドを設計するとよい

## 実装例(コード)

```cpp
#include <iostream>
class Counter {
    int n;
public:
    explicit Counter(int start) : n(start) {}
    void inc() { ++n; }
    int get() const { return n; }
};
int main() {
    Counter c(10);
    c.inc();
    c.inc();
    std::cout << c.get() << "\n";  // 12
}
```

## まとめ

クラスは「データ+操作」の型で、`private`で中身を隠し`public`メソッドだけを公開するのが基本形。生成時の初期化はコンストラクタ、変更しない読み取りには`const`メソッドを使う。
