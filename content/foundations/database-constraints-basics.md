---
name: "制約(NOT NULL・UNIQUE・CHECK・外部キー)の基礎"
category: IT知識
subcategory: データベース
summary: "入れてはいけないデータを、アプリではなくデータベース側で弾く約束。種類ごとに弾く条件が違う。"
operationSteps:
  - label: "UNIQUEで重複を弾く"
    note: "同じ isbn の2冊目は入らない。NULL同士は重複とみなされない"
  - label: "CHECKで範囲を守る"
    note: "price が負の行は弾かれる"
  - label: "外部キーで参照先を守る"
    note: "存在しない著者を指す本は入らない"
  - label: "削除時の動きを決める"
    note: "ON DELETE CASCADE なら著者削除で本も消える"
  - label: "弾かれた行を確認する"
    note: "エラーになった挿入が入っていないことを見る"
visual:
  kind: grid
  question: "どの挿入が、どの制約で弾かれる?"
  legend:
    - { key: ok, label: "入る", tone: green, mark: "○" }
    - { key: ng, label: "弾かれる", tone: pink, mark: "×" }
  rows: ["本1", "本2", "本3", "試行A", "試行B", "試行C"]
  cols: ["isbn", "price", "author_id"]
  rowLabel: books
  colLabel: 列
  steps:
    - short: UNIQUE
      values:
        "0,0": "978-1"
        "0,1": "100"
        "0,2": "1"
        "1,0": "NULL"
        "1,1": "200"
        "1,2": "1"
        "2,0": "NULL"
        "2,1": "300"
        "2,2": "1"
        "3,0": "978-1"
        "3,1": "100"
        "3,2": "1"
      cells: { "0,0": ok, "1,0": ok, "2,0": ok, "3,0": ng }
      verdict: "isbn の重複は弾かれる。NULLの本2と本3は重複とみなされず入る"
    - short: CHECK
      values: { "4,0": "978-2", "4,1": "-1", "4,2": "1" }
      cells: { "4,1": ng }
      verdict: "CHECK (price >= 0) により、price -1 の行は弾かれる"
    - short: 外部キー
      values: { "5,0": "978-3", "5,1": "100", "5,2": "99" }
      cells: { "5,2": ng }
      verdict: "author_id 99 の著者はいないため、外部キー違反で弾かれる"
    - short: 削除時の動き
      focus: ["0,2", "1,2", "2,2"]
      verdict: "ON DELETE CASCADE なら、著者1を消すと本1〜3も一緒に消える"
    - short: 確認する
      cells: { "3,0": ng, "4,1": ng, "5,2": ng }
      callout: { value: "3件", label: "弾かれた挿入" }
      verdict: "○ 試行A・B・Cはどれも入っていない。約束はデータベース側で守られる"
  summary: "UNIQUEは重複、CHECKは範囲、外部キーは参照先、NOT NULLは値なしを弾く。"
tips:
  - "アプリ側の検証と制約は両方置く。制約は最後の砦で、同時実行時の競合もここでしか防げない"
  - "SQLiteは外部キーが既定で無効な接続がある。PRAGMA foreign_keys = ONを確かめる"
  - "制約名を明示しておくと、エラー時にどの約束に触れたか追いやすい"
---

## 概要

制約は、表に入れてよいデータの約束をデータベース自身に守らせる仕組み。アプリ側の入力チェックだけでは、別経路の書き込みや同時実行の競合で破れる。制約があれば、どの経路から書いても違反は弾かれる。

## 仕組み

```sql
CREATE TABLE authors (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE books (
  id        INTEGER PRIMARY KEY,
  isbn      TEXT UNIQUE,
  price     INTEGER CHECK (price >= 0),
  author_id INTEGER REFERENCES authors (id) ON DELETE CASCADE
);
```

- `NOT NULL`: 値なしを許さない(上の `authors.name` が例。NULL を入れると弾かれる)
- `UNIQUE`: 同じ値の重複を許さない。NULL同士は重複とみなされないのが多くの製品の既定
- `CHECK (条件)`: 条件を満たさない行を弾く。条件が不明(NULLが混ざる)場合は通る製品が多い
- 外部キー(`REFERENCES`): 参照先の行が存在しない値を弾く。参照先を消すときの動きは`ON DELETE CASCADE`(一緒に消す)、`SET NULL`(NULLにする)、`RESTRICT`や`NO ACTION`(消させない)から選ぶ
- 主キーは「重複なし+NULLなし」を兼ねる制約でもある

## つまずきやすい点

- UNIQUE列にNULLが複数入るのは仕様通りのことが多い。重複もNULLも許したくないなら`NOT NULL`を併記する
- SQLiteでは接続ごとに`PRAGMA foreign_keys = ON`が必要で、既定では外部キーが効かない場合がある
- 後から制約を足すと、既存の違反データがある場合は失敗する。先にデータを掃除する

## 実装例(コード)

```sql
PRAGMA foreign_keys = ON;
CREATE TABLE authors (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE books (
  id INTEGER PRIMARY KEY, isbn TEXT UNIQUE,
  price INTEGER CHECK (price >= 0),
  author_id INTEGER REFERENCES authors (id) ON DELETE CASCADE
);
INSERT INTO authors VALUES (1, 'A');
INSERT INTO books VALUES (1, '978-1', 100, 1), (2, NULL, 200, 1), (3, NULL, 300, 1);

-- 以下は全てエラーになる
-- INSERT INTO books VALUES (4, '978-1', 100, 1);  -- UNIQUE違反
-- INSERT INTO books VALUES (5, '978-2', -1, 1);   -- CHECK違反
-- INSERT INTO books VALUES (6, '978-3', 100, 99); -- 外部キー違反

DELETE FROM authors WHERE id = 1;
SELECT COUNT(*) FROM books;  -- 0(CASCADEで一緒に消えた)
```
