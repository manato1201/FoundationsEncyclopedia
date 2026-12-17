---
name: 関数とクロージャの基礎
category: プログラミング言語
subcategory: PHP
summary: 名前付き関数に加え、変数に入れて渡せる無名関数(クロージャ)がある。useで外の変数を捕まえるのが要点。
operationSteps:
  - label: 名前付き関数を定義する
    note: "function 名前(引数): 型 で宣言し、returnで返す"
  - label: 無名関数を変数に入れる
    note: 名前のない関数を値として扱える
  - label: useで外の変数を捕まえる
    note: 定義時点の値をクロージャの中へ持ち込む
  - label: 捕まえた値で呼ぶ
    note: 外の変数を変えても、定義時点の値で計算する
  - label: アロー関数で短く書く
    note: fnは外の変数を自動で捕まえ、式1つを返す
visual:
  kind: trace
  language: php
  question: $rateを変えたあとにクロージャを呼ぶと、どちらの値で計算される?
  code: |-
    <?php
    function tax(int $price, float $rate): int {
        return (int)($price * $rate);
    }
    $rate = 0.1;
    $withTax = function (int $price) use ($rate): int {
        return $price + tax($price, $rate);
    };
    $rate = 0.2;
    echo $withTax(1000), PHP_EOL;
    $double = fn(int $n): int => $n * 2;
    echo $double(21), PHP_EOL;
  vars:
    - id: rate
      label: 外の $rate
    - id: captured
      label: 捕まえた $rate
    - id: result
      label: 計算結果
  panes: [vars, output]
  steps:
    - short: 名前付き関数
      line: 2
      set: { rate: "(まだ無い)", captured: "(まだ無い)", result: "(まだ無い)" }
      verdict: tax()は名前で呼べる通常の関数として定義される
    - short: 無名関数
      line: 5
      set: { rate: "0.1" }
      verdict: "$rate に0.1が入った状態で、無名関数を作る準備が整う"
    - short: useで捕まえる
      line: 6
      set: { captured: "0.1(定義時点の値)" }
      verdict: use ($rate) で定義時点の0.1がクロージャの中へ持ち込まれる
    - short: 捕まえた値で呼ぶ
      line: 10
      set: { rate: "0.2", result: "1100" }
      output: "1100"
      verdict: "外の $rate を0.2に変えても、捕まえた0.1で計算し1100になる"
    - short: アロー関数
      line: 12
      set: { result: "42" }
      output: "42"
      verdict: "○ fnは式1つを返し、外の変数はuseなしで自動的に捕まえる"
  summary: 無名関数は値として渡せ、useで定義時点の変数を捕まえる。fnはその短縮形。
tips:
  - 捕まえた変数を後から変えたいときはuse (&$x)と参照で捕まえる。
  - array_mapやusortへ渡す短い処理は、名前付き関数よりクロージャが読みやすい。
  - 引数と戻り値に型を付けると、渡す側と受ける側の約束が明確になる。
---

## 概要

PHPの関数は、名前を付けて宣言する通常の形に加え、名前のない関数を変数に入れて値として渡す形(クロージャ)がある。処理そのものを引数にできるので、`array_map`や`usort`のような「処理を受け取る関数」と組み合わせやすい。

## 基礎文法

```php
<?php
function tax(int $price, float $rate): int {
    return (int)($price * $rate);
}

$rate = 0.1;
$withTax = function (int $price) use ($rate): int {
    return $price + tax($price, $rate);
};
$rate = 0.2;
echo $withTax(1000), PHP_EOL; // 1100 (捕まえた0.1で計算)

// アロー関数: 式1つ、外の変数は自動で捕まえる
$double = fn(int $n): int => $n * 2;
echo $double(21), PHP_EOL; // 42
```

- `use ($x)`: 定義した時点の`$x`の値をクロージャの中へ持ち込む
- `use (&$x)`: 参照で捕まえると、外の変更が見え、内側の変更も外へ伝わる
- `fn(...) => 式`: アロー関数。`return`は書かず、式の値がそのまま返る

## つまずきやすい点

- 無名関数は外の変数を自動では見られない。`use`を書き忘れると未定義変数の警告になる(アロー関数は例外で自動)
- `use`で捕まえるのは定義時点の値。あとで外の変数を変えても、既定では追随しない
- クロージャを入れた変数を呼ぶときは`$withTax(1000)`の形。`$withTax`だけでは関数オブジェクトそのもの

## 実装例(コード)

```php
<?php
$prices = [100, 250, 400];
$rate = 0.1;
$withTax = array_map(
    fn(int $p): int => $p + (int)($p * $rate),
    $prices
);
print_r($withTax); // [110, 275, 440]

$counter = 0;
$inc = function () use (&$counter): void { $counter++; };
$inc();
$inc();
echo $counter, PHP_EOL; // 2 (参照で捕まえたので外に伝わる)
```

## まとめ

名前付き関数は再利用する処理に、クロージャはその場で渡す処理に向く。外の変数の持ち込みは`use`(値)か`use (&...)`(参照)か、アロー関数の自動捕捉かを意識して選ぶ。
