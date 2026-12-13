---
name: "INSERT・UPDATE・DELETEの基礎"
category: プログラミング言語
subcategory: SQL
summary: "行を足すINSERT、書き換えるUPDATE、消すDELETE。WHEREを付け忘れると全行が対象になる。"
operationSteps:
  - label: "INSERTで行を足す"
    note: "列名と値を対応させて、新しい行を入れる"
  - label: "UPDATEの対象をWHEREで絞る"
    note: "price < 1000 の行だけが対象になる"
  - label: "SETで値を書き換える"
    note: "対象の2行だけ price が100増える"
  - label: "DELETEの対象をWHEREで絞る"
    note: "price >= 3000 の行だけを消す"
  - label: "影響行数と結果を確認する"
    note: "更新2行・削除1行だったか、SELECTで確かめる"
visual:
  kind: grid
  question: "UPDATEとDELETEは、どの行に効く?"
  legend:
    - { key: changed, label: "書き換えた行", tone: amber, mark: "変" }
    - { key: deleted, label: "消えた行", tone: gray, mark: "×" }
  rows: ["id=1", "id=2", "id=3"]
  cols: ["name", "price"]
  rowLabel: products
  colLabel: 列
  steps:
    - short: INSERT
      values: { "0,0": "pen", "0,1": "100", "1,0": "book", "1,1": "800", "2,0": "bag", "2,1": "3000" }
      verdict: "INSERTで3行入った。pen 100、book 800、bag 3000"
    - short: WHEREで絞る
      focus: ["0,1", "1,1"]
      verdict: "WHERE price < 1000 に合うのは pen と book の2行"
    - short: SETで書き換え
      values: { "0,1": "200", "1,1": "900" }
      cells: { "0,0": changed, "0,1": changed, "1,0": changed, "1,1": changed }
      callout: { value: "2行", label: "更新された行数" }
      verdict: "SET price = price + 100 で、pen 200、book 900。bag は変わらない"
    - short: DELETE
      values: { "2,0": "", "2,1": "" }
      cells: { "2,0": deleted, "2,1": deleted }
      callout: { value: "1行", label: "削除された行数" }
      verdict: "DELETE ... WHERE price >= 3000 で bag の1行だけ消える"
    - short: 結果を確認
      focus: ["0,0", "1,0"]
      verdict: "○ 残るのは pen 200 と book 900。影響行数が想定どおりか確かめる"
  summary: "INSERTは足す、UPDATEはWHEREで絞ってSETで書き換える、DELETEはWHEREで絞って消す。"
tips:
  - "UPDATEやDELETEの前に同じWHEREでSELECTし、対象行数を先に確かめると事故を防げる"
  - "INSERTでは列名を明示する。列の追加や並び替えで値がずれる事故を避けられる"
  - "大量の更新は一度にやらず主キー範囲で分ける。長いロックと巨大なトランザクションを避ける"
---

## 概要

`SELECT`が読み取りなら、書き込みは3つに分かれる。行を足す`INSERT`、既存の行を書き換える`UPDATE`、行を消す`DELETE`。`UPDATE`と`DELETE`は`WHERE`で対象を絞るのが原則で、`WHERE`がなければ全行が対象になる。

## 基礎文法

```sql
INSERT INTO products (id, name, price) VALUES (1, 'pen', 100);
UPDATE products SET price = price + 100 WHERE price < 1000;
DELETE FROM products WHERE price >= 3000;
```

- `INSERT INTO 表 (列...) VALUES (値...)`: 列名と値の順序を対応させる。複数行は`VALUES (...), (...)`と続けられる
- `UPDATE 表 SET 列 = 値 WHERE 条件`: `SET`には`price + 100`のように現在の値を参照する式も書ける
- `DELETE FROM 表 WHERE 条件`: 行ごと消える。列の値だけ消したい場合は`UPDATE ... SET 列 = NULL`

実行すると影響行数が返ることが多い(UPDATEでは一致行数か変更行数かは製品・設定による)。想定と違う行数なら、条件の書き間違いを疑う。

## つまずきやすい点

- `WHERE`の付け忘れは全行更新・全行削除になる。実行前に同じ`WHERE`で`SELECT`して対象を確かめる
- `DELETE`で消した行は、未コミットのトランザクションをロールバックする等の手段がなければ元に戻せない。表ごと空にする`TRUNCATE`は別の命令で、扱いは製品ごとに違う
- 主キーの重複や制約違反があると`INSERT`は失敗する。複数行を一度に入れる場合、失敗時の扱い(全体が取り消されるか)は製品と設定による

## 実装例(コード)

```sql
CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, price INTEGER);
INSERT INTO products (id, name, price) VALUES
  (1, 'pen', 100), (2, 'book', 800), (3, 'bag', 3000);

UPDATE products SET price = price + 100 WHERE price < 1000;  -- 2行
DELETE FROM products WHERE price >= 3000;                    -- 1行

SELECT id, name, price FROM products ORDER BY id;
-- 1|pen|200
-- 2|book|900
```
