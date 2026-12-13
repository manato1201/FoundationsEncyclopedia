---
name: "CREATE TABLEと列の型の基礎"
category: プログラミング言語
subcategory: SQL
summary: "表を作るときに列名・型・主キー・既定値を決める。型の名前と厳密さは製品ごとに違う。"
operationSteps:
  - label: "表名と列を決める"
    note: "users に id、name、status、created_at を持たせる"
  - label: "列ごとに型を選ぶ"
    note: "id は整数、name と status は文字列"
  - label: "主キーとNOT NULLを付ける"
    note: "id が行を一意に決め、name は空を許さない"
  - label: "既定値を決める"
    note: "status を省略したら 'active' が入る"
  - label: "1行入れて確認する"
    note: "省略した列に何が入ったかを見る"
visual:
  kind: tree
  mode: tree
  question: "CREATE TABLEで決めるのは、表の何?"
  legend:
    - { key: key, label: "主キー", tone: amber, mark: "鍵" }
    - { key: filled, label: "値が入った列", tone: green, mark: "○" }
  valueLabel: 型と約束
  items:
    - { id: users, label: "users", tag: "表" }
    - { id: id, label: "id", parent: users }
    - { id: name, label: "name", parent: users }
    - { id: status, label: "status", parent: users }
    - { id: created, label: "created_at", parent: users }
  steps:
    - short: 列を決める
      values: { users: "4列" }
      verdict: "users は id、name、status、created_at の4列"
    - short: 型を選ぶ
      values: { id: "INTEGER", name: "TEXT", status: "TEXT", created: "TEXT" }
      verdict: "整数の列と文字列の列を分ける。型名は製品ごとに違う"
    - short: 主キーと必須
      values: { id: "INTEGER PRIMARY KEY", name: "TEXT NOT NULL" }
      state: { id: key }
      verdict: "id が主キーで重複を許さず、name は NULL を許さない"
    - short: 既定値
      values: { status: "TEXT NOT NULL DEFAULT 'active'" }
      focus: [status]
      verdict: "status を省略して入れると 'active' が入る"
    - short: 1行入れて確認
      values: { users: "1行", id: "1", name: "Aki", status: "active", created: "NULL" }
      state: { id: filled, name: filled, status: filled }
      verdict: "○ INSERT (id, name) だけで、status は active、created_at は NULL"
  summary: "列名・型・主キー・NOT NULL・DEFAULTを先に決める。省略した列には既定値かNULLが入る。"
tips:
  - "金額は浮動小数点でなく整数かDECIMAL系の型にする。二進小数では十進の金額を正確に表せない"
  - "文字列型の長さ上限は製品で意味が違う。移行時はVARCHAR(n)の扱いを確かめる"
  - "作成日時などはDEFAULTで自動設定できるが、関数名やタイムゾーンの扱いは製品ごとに違う"
---

## 概要

`CREATE TABLE`は表の形(スキーマ)を決める命令。列名と型に加え、主キー、NULLを許すかどうか、省略時の既定値を宣言する。ここで決めた約束は、以後の全ての`INSERT`と`UPDATE`に効く。

## 基礎文法

```sql
CREATE TABLE users (
  id         INTEGER PRIMARY KEY,
  name       TEXT NOT NULL,
  status     TEXT NOT NULL DEFAULT 'active',
  created_at TEXT
);
```

- 型: 整数は`INTEGER`、文字列は`TEXT`や`VARCHAR(n)`、真偽値は`BOOLEAN`など。使える型名と厳密さは製品ごとに違う(SQLiteは型の親和性が緩く、PostgreSQLやMySQLはより厳しい)
- `PRIMARY KEY`: 行を一意に決める列。重複を許さず、NULLも許さないのが原則(SQLiteのINTEGER PRIMARY KEYはNULL指定で自動採番になるなど、例外もある)
- `NOT NULL`: その列にNULL(値なし)を入れさせない
- `DEFAULT 値`: `INSERT`で列を省略したときに入る値。既定値がなければ通常NULLが入る(自動採番列などを除く)

## つまずきやすい点

- 型は「入れられる値の範囲」でもある。金額に浮動小数点型を使うと、0.1のような十進小数を正確に表せず誤差が残る。金額は最小単位の整数か、十進を正確に扱う型にする
- 日付・時刻の型と関数、自動採番の書き方(`AUTOINCREMENT`、`SERIAL`、`IDENTITY`など)は製品ごとに違う。移植時はここを書き換える
- 後から列の型を変えるのは重い作業になりがち。最初に「この列に入る値は何か」を決めてから型を選ぶ

## 実装例(コード)

```sql
CREATE TABLE users (
  id         INTEGER PRIMARY KEY,
  name       TEXT NOT NULL,
  status     TEXT NOT NULL DEFAULT 'active',
  created_at TEXT
);

INSERT INTO users (id, name) VALUES (1, 'Aki');
SELECT id, name, status, created_at FROM users;
-- 1|Aki|active|   (created_at は NULL)
```
