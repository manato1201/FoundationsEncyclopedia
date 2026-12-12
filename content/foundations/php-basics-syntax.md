---
name: PHPの基本文法
category: プログラミング言語
subcategory: PHP
summary: HTMLに埋め込んで実行できるサーバーサイドスクリプト言語。変数の$記号が特徴的。
operationSteps:
  - label: "<?php ... ?>で囲む"
    note: "PHPのコードを、タグの中に書く"
  - label: "変数は$を付ける"
    note: "$name = \"A\"; のように、変数の名前に $ を付ける"
  - label: "echoで出力する"
    note: "echo で、式の結果を出力する"
  - label: "HTMLに埋め込める"
    note: "HTMLの中に、PHPのコードを混ぜられる"
  - label: "サーバーで実行される"
    note: "サーバー側で実行され、結果が、ブラウザへ送られる"
visual:
  kind: zones
  question: <?php ?>で囲んだ部分は、どこで実行されて何がブラウザに届く?
  legend:
    - key: code
      label: PHPコード
      tone: violet
      mark: P
    - key: html
      label: HTML
      tone: blue
      mark: H
    - key: out
      label: 出力された文字
      tone: green
      mark: 出
  zones:
    - id: file
      label: ファイルの中
      note: index.php
    - id: server
      label: サーバー
      note: PHPが実行
    - id: browser
      label: ブラウザ
      note: 受け取るだけ
  items:
    - id: tag
      label: <?php … ?>
    - id: var
      label: $name = "World"
    - id: echo
      label: echo / <?= ?>
    - id: h1
      label: <h1>…</h1>
    - id: result
      label: こんにちは、Worldさん
  steps:
    - short: 囲む
      verdict: ○ コードは<?php ?>の中、HTMLはその外に混在する
      place:
        tag: file
        h1: file
      state:
        tag: code
        h1: html
      highlight:
        - tag
    - short: 変数
      verdict: ○ $nameに"World"が入る。$が変数の印
      place:
        var: server
      state:
        var: code
      highlight:
        - var
      zoneFocus:
        - server
    - short: echo
      verdict: ○ echoは出力のための言語構造で、<?= ?>はその短縮記法。式の結果を出力する
      place:
        echo: server
      state:
        echo: code
      highlight:
        - echo
    - short: 埋め込み
      verdict: ○ <h1><?= greet($name) ?></h1>のようにHTMLへ差し込める
      place:
        h1: server
      highlight:
        - h1
        - echo
    - short: 実行
      verdict: ○ ブラウザに届くのは実行結果のHTMLだけで、PHPコードは残らない
      place:
        result: browser
        h1: browser
        tag: null
        var: null
        echo: null
      state:
        result: out
      highlight:
        - result
      zoneFocus:
        - browser
  summary: PHPはサーバーで実行され、ブラウザには結果のHTMLだけが届く
tips:
  - 比較は===を基本にし、0や空文字と比べる箇所は緩い==の結果を疑って確かめるとよい。
  - 表示用ファイルでは<?= ?>だけに寄せ、計算は別の場所へ分けておくと保守しやすくなる。
  - 関数の中で外の変数が見えないときは、globalの追加より引数で渡す形に直すとよい。
---

## 概要

PHPは、Webページを動的に生成するために設計されたサーバーサイドスクリプト言語。HTMLファイルの中に`<?php ... ?>`タグで直接コードを埋め込める点が大きな特徴で、WordPressをはじめ多くのCMS・Webアプリケーションの基盤として使われている。

## 基礎文法

```php
<?php
$name = "World"; // 変数には$記号を付ける
$items = ["Sort", "Search", "Tree"];

foreach ($items as $item) {
    echo "アイテム: {$item}\n"; // 文字列内での変数展開({}で囲む)
}

function greet(string $name): string {
    return "こんにちは、{$name}さん";
}
?>
<h1><?= greet($name) ?></h1>
```

- `<?= ... ?>`は`<?php echo ...; ?>`の短縮記法

## つまずきやすい点

- 変数のスコープはデフォルトで関数内に閉じており、グローバル変数を関数内で使うには`global`キーワードでの明示が必要。他言語のようにブロックスコープではなく関数スコープである点に注意
- PHPは緩やかな型付けの言語で、`==`(緩やかな比較)と`===`(厳密な比較)の挙動が大きく異なる。`0 == "abc"`のような直感に反する比較結果(PHPのバージョンによって挙動が変わった経緯もある)でバグを生みやすいため、`===`を基本に使うことが推奨される
- HTMLとPHPコードが同じファイルに混在しやすいため、ロジックとテンプレート(表示)の分離を意識しないと、保守性の低いコードになりがち。Laravel等のフレームワークはテンプレートエンジン(Blade等)でこの分離を促す設計になっている

## 実装例(コード)

```php
<?php
declare(strict_types=1); // 型の厳密なチェックを有効化する宣言

function add(int $a, int $b): int {
    return $a + $b;
}
```
