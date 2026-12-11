---
name: PDOによるDB接続の基礎
category: プログラミング言語
subcategory: PHP
masteryBadge: review
summary: 複数のデータベース製品に対して統一的なインターフェースでアクセスできる、PHP標準の拡張機能。
operationSteps:
  - label: "PDOで接続する"
    note: "DSN・ユーザー・パスワードを指定して、接続する"
  - label: "SQLを準備する"
    note: "prepare で、プレースホルダーを持つSQLを用意する"
  - label: "値を束縛して実行する"
    note: "execute で、値を渡す(SQLインジェクションを防ぐ)"
  - label: "結果を取得する"
    note: "fetch や fetchAll で、行を取り出す"
  - label: "例外でエラーを扱う"
    note: "エラーモードを例外にして、失敗を検知する"
visual:
  kind: sequence
  question: id=42をSQLに直接つなぐのと、プレースホルダで渡すのとで何が違う?
  legend:
    - key: sql
      label: SQLの骨組み
      tone: blue
      mark: 骨
    - key: val
      label: 値だけ
      tone: green
      mark: 値
    - key: err
      label: 例外
      tone: pink
      mark: 例
  actors:
    - id: app
      label: アプリ
    - id: pdo
      label: PDO
    - id: db
      label: DB
      note: MySQL等
  messages:
    - id: m1
      from: app
      to: pdo
      label: new PDO(DSN, user, pass)
      key: sql
    - id: m2
      from: app
      to: db
      label: 'prepare: … WHERE id = :id'
      note: 骨組みだけ先に送る
      key: sql
    - id: m3
      from: app
      to: db
      label: execute(['id' => 42])
      note: 値は値として渡る
      key: val
    - id: m4
      from: db
      to: app
      label: fetch()で1行返す
      key: val
    - id: m5
      from: db
      to: app
      label: 失敗時は例外を投げる
      note: ERRMODE_EXCEPTION
      key: err
  steps:
    - short: 接続
      verdict: ○ DSNで製品と接続先を指定し、APIは共通のまま
      send:
        - m1
    - short: prepare
      verdict: ○ :idという穴のあるSQLの骨組みを先に用意する
      send:
        - m2
      state:
        db: sql
    - short: execute
      verdict: ○ 42は値として束縛され、SQLの文法にはならない
      send:
        - m3
      state:
        db: val
    - short: fetch
      verdict: ○ 結果はfetchやfetchAllで行として取り出す
      send:
        - m4
    - short: 例外
      verdict: △ 例外モードにしないと失敗が静かに無視される
      send:
        - m5
      state:
        app: err
  summary:
    title: 値の渡し方
    columns:
      - 文字列連結
      - プレースホルダ
    rows:
      - label: 入力がSQLになるか
        cells:
          - × なりうる
          - ○ ならない
      - label: 安全性
        cells:
          - × 注入の原因
          - ○ 必須の対策
tips:
  - 接続直後にERRMODE_EXCEPTIONを設定し、失敗が例外で見える状態にしてから使うとよい。
  - ユーザー入力はSQL文字列へつながず、必ずプレースホルダ経由で渡す形にそろえるとよい。
  - 関連する更新が複数あるときは、トランザクションで囲んで途中失敗に備えるとよい。
---

## 概要

PDO(PHP Data Objects)は、MySQL・PostgreSQL・SQLiteなど複数のデータベース製品に対して、同じAPIでアクセスできるようにするPHPの拡張機能。データベース製品ごとに異なる関数群(`mysql_*`のような古いAPI)を使い分ける必要がなくなる。

## 基礎文法

```php
<?php
$pdo = new PDO("mysql:host=localhost;dbname=app", $user, $password);

// プリペアドステートメント: プレースホルダに値を安全に埋め込む
$stmt = $pdo->prepare("SELECT * FROM users WHERE id = :id");
$stmt->execute(["id" => 42]);
$user = $stmt->fetch();
```

## つまずきやすい点

- ユーザー入力を直接SQL文字列に連結する(`"SELECT * FROM users WHERE id = " . $id`のような書き方)は、[SQLインジェクション](/foundations/sql-injection-basics)の典型的な原因になる。プリペアドステートメントを使い、値をプレースホルダ経由で渡すのが必須の対策
- PDOはデフォルトではエラーを例外として投げない設定になっていることがある。`$pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION)`を設定しておかないと、クエリの失敗が静かに無視され、原因不明のバグにつながる
- トランザクション(`beginTransaction`/`commit`/`rollBack`)を使わずに複数のクエリを実行すると、途中で失敗した場合にデータの整合性が崩れる。関連する複数の更新は必ずトランザクションで囲むべき

## 実装例(コード)

```php
<?php
$pdo->beginTransaction();
try {
    $pdo->prepare("UPDATE accounts SET balance = balance - :amount WHERE id = :from")
        ->execute(["amount" => 100, "from" => 1]);
    $pdo->prepare("UPDATE accounts SET balance = balance + :amount WHERE id = :to")
        ->execute(["amount" => 100, "to" => 2]);
    $pdo->commit();
} catch (Exception $e) {
    $pdo->rollBack();
}
```
