---
name: クラスの基礎
category: プログラミング言語
subcategory: PHP
summary: プロパティとメソッドをまとめた設計図がクラス、newで作る実物がオブジェクト。コンストラクタと$thisが核。
operationSteps:
  - label: クラスを定義する
    note: classの中にプロパティとメソッドを書く
  - label: コンストラクタを定義する
    note: __constructはnewのときに自動で呼ばれる
  - label: newでオブジェクトを作る
    note: 設計図から実物を1つ作る
  - label: メソッドを呼ぶ
    note: $obj->メソッド() で中の値を使う
  - label: 別のオブジェクトを作る
    note: 同じクラスでも値の組は別々に持てる
visual:
  kind: trace
  language: php
  question: new Counter(10) のあと increment() を呼ぶと、countはどう変わる?
  code: |-
    <?php
    class Counter {
        public function __construct(private int $count = 0) {}
        public function increment(): int {
            return ++$this->count;
        }
    }
    $a = new Counter(10);
    echo $a->increment(), PHP_EOL;
    $b = new Counter();
    echo $b->increment(), PHP_EOL;
  vars:
    - id: a_count
      label: "$a の count"
    - id: b_count
      label: "$b の count"
  panes: [vars, output]
  steps:
    - short: 定義
      line: 2
      set: { a_count: "(まだ無い)", b_count: "(まだ無い)" }
      verdict: classは設計図。この時点ではオブジェクトは存在しない
    - short: コンストラクタ定義
      line: 3
      set: { a_count: "(まだ無い)" }
      verdict: __constructを定義するだけでは実行されない。newのときに呼ばれる
    - short: new
      line: 8
      set: { a_count: "10" }
      verdict: "$a に Counter の実物が入る"
    - short: メソッド
      line: 5
      set: { a_count: "11" }
      output: "11"
      verdict: "++$this->count で自分の count が11になり、それが返る"
    - short: 別オブジェクト
      line: 10
      set: { b_count: "1" }
      output: "1"
      verdict: "○ $b は既定値0から始まる。$a の11とは別々に持つ"
  summary: クラスは設計図、newで作るオブジェクトごとにプロパティの値を持つ。$thisは自分自身を指す。
tips:
  - プロパティはprivateにして、読み書きはメソッド経由にすると不変条件を守りやすい。
  - コンストラクタ引数に可視性を付けると、宣言と代入を1行にまとめられる。
  - オブジェクトの代入はコピーでなく、同じ実物を指す変数が増える点に注意する。
---

## 概要

クラスは、値(プロパティ)と処理(メソッド)をひとまとめにした設計図。`new`で作る実物がオブジェクトで、同じクラスから作ってもプロパティの値はオブジェクトごとに別々に持つ。

## 基礎文法

```php
<?php
class Counter {
    // コンストラクタ引数の可視性指定で、プロパティ宣言と代入を兼ねる
    public function __construct(private int $count = 0) {}

    public function increment(): int {
        return ++$this->count; // $this は「このオブジェクト自身」
    }
}

$a = new Counter(10);
echo $a->increment(), PHP_EOL; // 11
$b = new Counter();
echo $b->increment(), PHP_EOL; // 1 ($aとは別)
```

- `__construct`: `new`のときに自動で呼ばれる初期化用メソッド
- `$this->プロパティ`: 自分のプロパティへのアクセス。`$`は`$this`側にだけ付く
- `public` / `private`: 外から触れるかどうか。`private`はクラスの中からだけ
- 型宣言(`int`など)を付けると、想定外の値の代入を早く見つけられる

## つまずきやすい点

- `$obj = $a;`はオブジェクトのコピーではなく、同じ実物を指す変数が増えるだけ。片方で変更するともう片方からも見える。複製したいときは`clone`を使う
- プロパティ名に`$`を付け直す(`$this->$count`)と、変数名でプロパティを選ぶ別の意味になる
- コンストラクタは戻り値を返さない。初期化に失敗したら例外で知らせるのが通常の形

## 実装例(コード)

```php
<?php
class BankAccount {
    public function __construct(private int $balance = 0) {}

    public function deposit(int $amount): void {
        if ($amount <= 0) {
            throw new InvalidArgumentException('金額は正の数');
        }
        $this->balance += $amount;
    }

    public function balance(): int {
        return $this->balance;
    }
}

$acc = new BankAccount(1000);
$acc->deposit(500);
echo $acc->balance(), PHP_EOL; // 1500
```

## まとめ

クラスで値と処理をまとめ、`new`で実物を作る。初期化は`__construct`、自分自身は`$this`、外に見せる範囲は可視性で決める。
