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
    note: "PHP 8以降は既定で例外。例外モードを明示して、失敗を検知する"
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
      to: pdo
      label: 'prepare: … WHERE id = :id'
      note: プレースホルダのあるSQLを用意する
      key: sql
    - id: m3
      from: app
      to: pdo
      label: execute(['id' => 42])
      note: 値はSQL文法として解釈されない形で束縛する
      key: val
    - id: m4
      from: pdo
      to: app
      label: fetch()で1行返す
      key: val
    - id: m5
      from: pdo
      to: app
      label: 失敗時はPDOが例外を投げる
      note: ERRMODE_EXCEPTION
      key: err
  steps:
    - short: 接続
      verdict: ○ DSNで製品と接続先を指定し、APIは共通のまま
      send:
        - m1
    - short: prepare
      verdict: ○ :idというプレースホルダのあるSQLを用意する(エミュレーション時はDBへ先に送られるとは限らない)
      send:
        - m2
      state:
        pdo: sql
    - short: execute
      verdict: ○ 42は値として束縛され、SQLの文法にはならない
      send:
        - m3
      state:
        pdo: val
    - short: fetch
      verdict: ○ 結果はfetchやfetchAllで行として取り出す
      send:
        - m4
    - short: 例外
      verdict: △ PHP 7以前やサイレントモードでは失敗を見落としやすいので、例外モードを明示するとよい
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
  - 値のユーザー入力はプレースホルダ経由で渡し、カラム名など束縛できない要素は許可リストから選ぶとよい。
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

- ユーザー入力を直接SQL文字列に連結する(`"SELECT * FROM users WHERE id = " . $id`のような書き方)は、[SQLインジェクション](/foundations/sql-injection-basics)の典型的な原因になる。プリペアドステートメントを使い、値をプレースホルダ経由で渡すのが必須の対策。ただし束縛できるのは値だけで、テーブル名・カラム名・`ORDER BY`の向きなどの識別子や構文要素は束縛できないため、それらをユーザー入力で切り替える場合は許可リストで選ぶ。なおPDOのMySQLドライバでは既定でプリペアドステートメントのエミュレーションが有効なため、`prepare`時点でSQLがDBサーバへ送られるとは限らず、`execute`時にPDO側で値をクォートして組み立てたSQLが送られる場合がある
- PHP 8.0以降はPDOの既定のエラーモードが`ERRMODE_EXCEPTION`であり、明示設定しなくても失敗時に例外が投げられる。PHP 7以前やサイレントモードに変更されている環境では失敗が静かに無視されうるため、`$pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION)`を明示しておくとよい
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
