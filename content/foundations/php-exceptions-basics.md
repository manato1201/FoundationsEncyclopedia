---
name: 例外処理の基礎
category: プログラミング言語
subcategory: PHP
summary: 失敗を戻り値でなくthrowで投げ、try/catchで受ける。finallyは成否によらず必ず通る後片付けの場所。
operationSteps:
  - label: tryで囲んで呼ぶ
    note: 失敗しうる処理をtryブロックに入れて呼ぶ
  - label: 失敗の条件を判定する
    note: 割る数が0かどうかを関数の中で確かめる
  - label: 例外を投げる
    note: throw new 例外クラス(メッセージ) で処理を中断する
  - label: catchで受ける
    note: 例外の型ごとに受け止めて対処する
  - label: finallyで後片付けする
    note: 成功でも失敗でも必ず実行される
visual:
  kind: trace
  language: php
  question: divide(10, 0) を呼ぶと、どの行がどの順で実行される?
  code: |-
    <?php
    function divide(int $a, int $b): int {
        if ($b === 0) {
            throw new InvalidArgumentException('0では割れない');
        }
        return intdiv($a, $b);
    }
    try {
        echo divide(10, 0), PHP_EOL;
    } catch (InvalidArgumentException $e) {
        echo 'エラー: ', $e->getMessage(), PHP_EOL;
    } finally {
        echo '後片付け', PHP_EOL;
    }
  vars:
    - id: a
      label: 引数 $a
    - id: b
      label: 引数 $b
    - id: e
      label: 受けた例外 $e
  panes: [vars, stack, output]
  steps:
    - short: tryで呼ぶ
      line: 8
      set: { a: "(まだ)", b: "(まだ)", e: "(まだ)" }
      stack: [{ fn: "トップレベル", note: "tryに入る" }]
      verdict: tryブロックの中で divide(10, 0) を呼ぶ
    - short: 条件判定
      line: 3
      set: { a: "10", b: "0" }
      stack: [{ fn: "divide", note: "b === 0 を判定" }, { fn: "トップレベル", note: "tryの中" }]
      verdict: divideの中で $b が0だと分かる
    - short: throw
      line: 4
      set: { e: "(まだ受けていない)" }
      stack: [{ fn: "トップレベル", note: "catchを探す" }]
      verdict: throwでdivideは即座に中断し、returnには進まない
    - short: catchで受ける
      line: 11
      set: { e: "InvalidArgumentException" }
      output: "エラー: 0では割れない"
      verdict: 型が合うcatchが受け止め、メッセージを表示する
    - short: finally
      line: 13
      output: "後片付け"
      verdict: "○ finallyは例外があっても必ず実行される"
  summary: throwで投げ、型の合うcatchで受け、finallyで必ず後片付けする。
tips:
  - catchは具体的な例外型から書き、Throwableで全部受けるのは最後の砦にする。
  - 例外メッセージには原因の値を含めると、ログだけで追いやすくなる。
  - finallyにreturnを書くと例外が握りつぶされるので避ける。
---

## 概要

例外は、処理の失敗を「戻り値のチェック」ではなく「投げる・受ける」で扱う仕組み。`throw`した時点で通常の流れは中断し、型の合う`catch`まで呼び出しをさかのぼる。

## 基礎文法

```php
<?php
function divide(int $a, int $b): int {
    if ($b === 0) {
        throw new InvalidArgumentException('0では割れない');
    }
    return intdiv($a, $b);
}

try {
    echo divide(10, 0), PHP_EOL;
} catch (InvalidArgumentException $e) {
    echo 'エラー: ', $e->getMessage(), PHP_EOL;
} finally {
    echo '後片付け', PHP_EOL; // 成否によらず必ず通る
}
// 出力: エラー: 0では割れない / 後片付け
```

- 例外クラスは`Exception`を継承したもの。用途別に`InvalidArgumentException`や`RuntimeException`などがある
- `catch`は複数書け、上から順に型が合うものが実行される
- 受け止める`catch`がどこにも無ければ、未捕捉例外としてプログラムが止まる

## つまずきやすい点

- `catch (Exception $e)`だけでは、`TypeError`のような`Error`系は受けられない。全部受けたいときは`Throwable`を使う
- 例外を`catch`して何もしないと、失敗が静かに消えて原因が追えなくなる。最低限ログに残す
- `finally`の中で`return`すると、投げられた例外が消えてしまう

## 実装例(コード)

```php
<?php
function loadConfig(string $path): array {
    if (!is_file($path)) {
        throw new RuntimeException("設定ファイルが無い: {$path}");
    }
    $json = file_get_contents($path);
    $data = json_decode($json, true);
    if (!is_array($data)) {
        throw new RuntimeException('設定のJSONが壊れている');
    }
    return $data;
}

try {
    $config = loadConfig('config.json');
} catch (RuntimeException $e) {
    error_log($e->getMessage());
    $config = []; // 既定値で続ける
}
```

## まとめ

失敗は`throw`で投げ、対処できる場所の`catch`で受ける。型で受け分け、後片付けは`finally`に置き、握りつぶさないことが要点。
