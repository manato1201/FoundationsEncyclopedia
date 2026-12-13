---
name: "LRUキャッシュの基礎"
category: IT知識
subcategory: "データ構造・計算量"
summary: "容量が満杯のとき、最も長い間使われていない項目を追い出すキャッシュ方式。最近使われたものはまた使われる、という局所性を前提にする。"
operationSteps:
  - label: "容量3のキャッシュにA・B・Cを入れる"
    note: "入れた順ではAが最も古い"
  - label: "Aを再び使う"
    note: "Aが最も新しい位置へ移る"
  - label: "新しいDを入れる"
    note: "満杯なので、まず1つ追い出す必要がある"
  - label: "最も古いBが追い出される"
    note: "Dが最も新しい位置に入る"
visual:
  kind: grid
  question: "容量3のLRUキャッシュで、次に追い出されるのはどれ?"
  legend:
    - { key: hit, label: "使われた", tone: green }
    - { key: evict, label: "追い出し対象", tone: pink }
  rows: ["キャッシュ"]
  cols: ["最も古い", "中間", "最も新しい"]
  initial: [["", "", ""]]
  steps:
    - cells: { "0,0": hit, "0,1": hit, "0,2": hit }
      values: { "0,0": "A", "0,1": "B", "0,2": "C" }
      verdict: "A・B・Cの順に入り、最も古いのはA"
    - values: { "0,0": "B", "0,1": "C", "0,2": "A" }
      cells: { "0,2": hit }
      focus: ["0,2"]
      verdict: "Aを使うとAが最も新しい側へ移り、最も古いのはBになる"
    - cells: { "0,0": evict }
      focus: ["0,0"]
      verdict: "容量3は満杯なので、Dを入れるには1つ追い出す必要がある"
    - values: { "0,0": "C", "0,1": "A", "0,2": "D" }
      cells: { "0,0": hit, "0,1": hit, "0,2": hit }
      verdict: "○ 最も長く使われていないBが追い出され、Dが入る"
  summary: "使うたびに新しさが更新される。追い出し対象は、最も長く使われていない項目。" 
tips:
  - "アクセス順序の記録には、ハッシュ表と双方向リストの組み合わせが定番"
  - "一度だけ大量に流れるデータでは、よく使う項目まで追い出されることがある"
  - "容量を増やす前に、ヒット率が容量に対してどう変わるか測るとよい"
---

## 概要

LRU(Least Recently Used)は、キャッシュが満杯のときに「最も長い間使われていない項目」を追い出す方式。最近使われたデータは近いうちにまた使われやすい、という時間的局所性を前提にしている。OSのページ置換やWebキャッシュなど、幅広く使われる考え方。

## 仕組み

- 項目を使う(ヒットする)たびに、その項目を「最も新しい」位置へ移す
- 新しい項目を入れる際に満杯なら、「最も古い」位置の項目を追い出す
- 図の例では、A・B・Cの後にAを再利用したことで、追い出し対象がAからBへ変わる
- 実装では、キーから項目を引くハッシュ表と、使用順序を保つ双方向リストを組み合わせ、参照・更新・追い出しをいずれもO(1)で行うのが定番

## つまずきやすい点

- 「最も古く入ったもの」を追い出すFIFOとは違う。LRUでは再利用された項目の新しさが更新され、生き残りやすくなる
- 一度だけ大量のデータを順に流すようなアクセスでは、よく使う項目まで追い出されてしまうことがある。アクセスパターンに合わない場合は他の方式を検討する
- 容量が作業集合(繰り返し使うデータの総量)より小さいと、ヒット率が急に落ちる。容量とヒット率の関係を測ることが重要

## 実装例(コード)

```python
from collections import OrderedDict

class LRUCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.data = OrderedDict()

    def get(self, key):
        if key not in self.data:
            return None
        self.data.move_to_end(key)  # 使った項目を最も新しい側へ
        return self.data[key]

    def put(self, key, value):
        if key in self.data:
            self.data.move_to_end(key)
        self.data[key] = value
        if len(self.data) > self.capacity:
            self.data.popitem(last=False)  # 最も古い項目を追い出す

cache = LRUCache(3)
for k in "ABC":
    cache.put(k, k)
cache.get("A")
cache.put("D", "D")
print(list(cache.data.keys()))  # ['C', 'A', 'D']。Bが追い出された
```
