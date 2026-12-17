---
name: ALTER TABLEの基礎
category: プログラミング言語
subcategory: SQL
summary: 既存テーブルの列を追加・改名・削除するDDL。既存データへの影響と製品ごとの可否を確認してから使う。
operationSteps:
  - label: 列を追加する
    note: ADD COLUMNで新しい列を足す
  - label: 既存行の値を確認する
    note: 追加直後はNULLか、指定した既定値が入る
  - label: 列名を変える
    note: RENAME COLUMNで名前だけを変える
  - label: 列を削除する
    note: DROP COLUMNで列とその値を消す
  - label: 結果の定義を確認する
    note: テーブル定義と中身の両方を見る
visual:
  kind: grid
  question: itemsテーブルへ列を足して名前を変え、消すと、定義はどう変わる?
  legend:
    - { key: keep, label: "残る列", tone: blue, mark: "残" }
    - { key: added, label: "追加した列", tone: green, mark: "+" }
    - { key: dropped, label: "削除する列", tone: amber, mark: "消" }
  rows: ["id=1", "id=2"]
  cols: ["id", "name → title", "price"]
  rowLabel: items
  colLabel: 列
  steps:
    - short: 列を追加
      cells: { "0,0": keep, "1,0": keep, "0,1": keep, "1,1": keep, "0,2": added, "1,2": added }
      values: { "0,0": "1", "1,0": "2", "0,1": "pen", "1,1": "cup", "0,2": "0", "1,2": "0" }
      verdict: ADD COLUMN price INTEGER DEFAULT 0 で列が増える
    - short: 既存行を確認
      focus: ["0,2", "1,2"]
      verdict: 既存2行のpriceには既定値0が入っている
    - short: 列名を変える
      focus: ["0,1", "1,1"]
      verdict: RENAME COLUMN name TO title で名前だけ変わり、値はそのまま
    - short: 列を削除
      cells: { "0,2": dropped, "1,2": dropped }
      verdict: DROP COLUMN price で列と値が消える。戻すには再追加しかない
    - short: 定義を確認
      cells: { "0,0": keep, "0,1": keep }
      verdict: "○ 最終形は id と title の2列で、penとcupの行は残っている"
  summary: ADD・RENAME・DROPで列構成を変える。削除は不可逆なので影響範囲を先に確認する。
tips:
  - 列を消す前に、その列を読むクエリやアプリが残っていないか検索する。
  - 大きなテーブルへの変更は時間がかかる製品もあるので、実施時間帯を決める。
  - 変更前後でテーブル定義を記録しておくと、切り戻しの判断がしやすい。
---

## 概要

`ALTER TABLE`は、作り直しをせずに既存テーブルの列構成を変える命令。列の追加・改名・削除が基本で、データが入ったままのテーブルへ適用できる点が`CREATE TABLE`との違い。

## 基礎文法

```sql
CREATE TABLE items (id INTEGER PRIMARY KEY, name TEXT);
INSERT INTO items VALUES (1, 'pen'), (2, 'cup');

ALTER TABLE items ADD COLUMN price INTEGER DEFAULT 0;
SELECT * FROM items;
-- 1|pen|0
-- 2|cup|0

ALTER TABLE items RENAME COLUMN name TO title;
ALTER TABLE items DROP COLUMN price;
SELECT * FROM items;
-- 1|pen
-- 2|cup
```

- `ADD COLUMN`: 既存行にはNULL、または`DEFAULT`で指定した値が入る
- `RENAME COLUMN`: 名前だけが変わり、値と型はそのまま
- `DROP COLUMN`: 列とその値が消える。元に戻すには列を再追加するしかなく、値は戻らない

## つまずきやすい点

- 対応する操作の範囲は製品とバージョンで違う。古いSQLiteには`DROP COLUMN`や`RENAME COLUMN`が無いなど、実行環境の確認が要る
- 列名を変えると、その列を参照するクエリやアプリ側のコードも合わせて変える必要がある
- 本番の大きなテーブルでは、変更に時間がかかったりロックがかかったりする製品もある

## 実装例(コード)

```sql
-- 変更後の定義を確認する(SQLiteの場合)
SELECT sql FROM sqlite_master WHERE name = 'items';
-- CREATE TABLE items (id INTEGER PRIMARY KEY, title TEXT)
```

## まとめ

列の追加は比較的安全、改名は参照側への影響、削除は不可逆。変更の前に定義と参照範囲を確認し、変更後に定義を見直す。
