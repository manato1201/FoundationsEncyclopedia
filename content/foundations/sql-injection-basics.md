---
name: SQLインジェクションの基礎
category: IT知識
subcategory: セキュリティ
masteryBadge: review
summary: ユーザー入力をSQL文に直接連結することで、意図しないSQLを実行させてしまう脆弱性。
operationSteps:
  - label: 攻撃者が特殊な入力を送る
    menuPath: "1 OR 1=1"
  - label: ユーザー入力を直接SQL文に連結する(脆弱な例)
    menuPath: "\"SELECT * FROM users WHERE id = \" + id"
  - label: 意図しないSQLとして解釈されてしまう
    note: 全ユーザーの情報が取得される等の被害につながる
  - label: プリペアドステートメントで対策する
    note: 値をプレースホルダ経由でバインドし、SQLとして解釈されないようにする
visual:
  kind: sequence
  question: "入力の文字列が、なぜ SQL の命令として実行されてしまう?"
  legend:
    - { key: "code", label: "アプリの処理", tone: "gray", mark: "・" }
    - { key: "attack", label: "攻撃者の入力", tone: "pink", mark: "!" }
    - { key: "dmg", label: "意図しない結果", tone: "amber", mark: "漏" }
    - { key: "safe", label: "値として扱う", tone: "green", mark: "✓" }
    - { key: "sql", label: "SQL の実行", tone: "blue", mark: "SQL" }
  actors:
    - { id: "attacker", label: "攻撃者" }
    - { id: "app", label: "アプリ" }
    - { id: "db", label: "データベース" }
  messages:
    - { id: "attack", from: "attacker", to: "app", label: "id = 1 OR 1=1", note: "数字ではなく、SQL の一部になる文字列を送る", key: "attack" }
    - { id: "concat", from: "app", to: "app", label: "SQL 文に id を連結", note: "受け取った入力を文字列としてつなげ、SQL を組み立てている(脆弱な例)", key: "code" }
    - { id: "query", from: "app", to: "db", label: "WHERE id = 1 OR 1=1", note: "OR 1=1 は常に真。条件が、すべての行に当てはまる", key: "sql" }
    - { id: "leak", from: "db", to: "app", label: "全ユーザーの行", note: "全員の情報が取得される", key: "dmg" }
    - { id: "prep", from: "app", to: "db", label: "プレースホルダで文面を決める", note: "値の場所は、プレースホルダ(id = :id)にしておく", key: "sql" }
    - { id: "bind", from: "app", to: "db", label: "値は値として渡す(バインド)", note: "値とSQLを分けて扱う(送信方法はドライバによる)。1 OR 1=1 も、ただの値として扱われる", key: "safe" }
    - { id: "safe", from: "db", to: "db", label: "値として扱う", note: "SQL の一部としては解釈されない", key: "safe" }
  steps:
    - short: "特殊な入力"
      send: ["attack"]
      verdict: "攻撃者は、SQL の一部になる文字列を送る"
    - short: "連結する"
      send: ["concat"]
      verdict: "× 受け取った入力値を、そのまま SQL 文に連結している"
    - short: "SQL になる"
      send: ["query", "leak"]
      verdict: "× 意図しない SQL として解釈され、全ユーザーの情報が取れてしまう"
    - short: "バインド"
      send: ["prep", "bind", "safe"]
      verdict: "○ プリペアドステートメントなら、値は SQL として解釈されない"
  summary: "根本的な対策は、値をバインドして渡すこと。入力の検査だけに頼らない。ORM の生の SQL を組み立てる機能にも注意する。"
tips:
  - 数字だけを許可する検査があっても、値の受け渡しはプレースホルダへのバインドにするとよい
  - ORMでも生のSQLを組み立てる箇所は、文字列連結になっていないかで確かめる
  - 管理画面や社内向けの画面でも、入力を連結せずバインドで渡すとよい
---

## 概要

SQLインジェクションは、ユーザーが入力した値をそのままSQL文の一部として文字列連結してしまうことで、攻撃者が意図しないSQLコマンドを紛れ込ませられる脆弱性。データの窃取・改ざん・削除に直結しうる、Webアプリケーションにおける最も古典的かつ危険な脆弱性の1つ。

## 基礎文法

脆弱なコードの例:

```php
// ユーザー入力を直接文字列連結している(危険)
$id = $_GET['id'];
$query = "SELECT * FROM users WHERE id = " . $id;
// $id に "1 OR 1=1" が渡されると、全ユーザーの情報が取得されてしまう
```

安全な書き方([PDOによるDB接続の基礎](/foundations/php-pdo-basics)参照):

```php
$stmt = $pdo->prepare("SELECT * FROM users WHERE id = :id");
$stmt->execute(["id" => $id]); // 値としてバインドされ、SQLとして解釈されない
```

## つまずきやすい点

- 「入力値のバリデーション(数字だけを許可する等)をしているから安全」という思い込みは危険な場合がある。バリデーションをすり抜けるパターンは常に存在しうるため、根本的な対策はプリペアドステートメント(バインド機構)を使うことにある
- ORM(データベース操作を抽象化するライブラリ)を使っていても、生のSQL文字列を組み立てる機能(raw query的なAPI)を安易に使うと、同じ脆弱性を作り込んでしまうことがある
- 管理画面や社内向けツールのように「外部に公開していないから安全」という考えも危険。内部ネットワークへの侵入を許した攻撃者にとって、内部向けツールの脆弱性は次の攻撃の足がかりになりうる

## 実装例(コード)

```python
# Pythonでのプリペアドステートメントの例
cursor.execute("SELECT * FROM users WHERE id = %s", (user_id,))
```
