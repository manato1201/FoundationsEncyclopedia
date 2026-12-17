---
name: collectionsのCounter・defaultdict・deque
category: プログラミング言語
subcategory: Python
summary: "数える・分類する・両端から出し入れする、を標準ライブラリcollectionsの専用型で短く書く。"
operationSteps:
  - label: "Counterで出現回数を数える"
    note: "要素をキー、回数を値にした辞書のような型"
  - label: "無いキーは0を返す"
    note: "CounterではKeyErrorにならず、キーも増えない"
  - label: "defaultdictで分類する"
    note: "無いキーに触ると初期値が自動で作られる"
  - label: "dequeに上限を付けて積む"
    note: "maxlenを超えると古い方から捨てられる"
  - label: "左端から取り出す"
    note: "popleftで先頭を効率よく取り出せる"
visual:
  kind: trace
  question: "数える・分類する・古いものを捨てる、はどの型が担う?"
  language: python
  code: |
    from collections import Counter, defaultdict, deque

    words = ["red", "blue", "red", "green", "blue", "red"]
    counts = Counter(words)
    print(counts["red"], counts["yellow"])
    groups = defaultdict(list)
    for w in words:
        groups[len(w)].append(w)
    q = deque(maxlen=3)
    for n in [1, 2, 3, 4]:
        q.append(n)
    print(list(q), q.popleft())
  vars:
    - { id: counts, label: "counts" }
    - { id: groups, label: "groups" }
    - { id: q, label: "q" }
  panes: [vars, output]
  steps:
    - short: "数える"
      line: 4
      set: { counts: "{red: 3, blue: 2, green: 1}" }
      verdict: "Counterが要素ごとの出現回数を数える"
    - short: "無いキー"
      line: 5
      output: "3 0"
      verdict: "無いキーは0を返し、countsにyellowは追加されない"
    - short: "分類"
      line: 8
      set: { groups: "{3: [red×3], 4: [blue×2], 5: [green]}" }
      verdict: "defaultdict(list)は無いキーに空リストを作るので、初期化の分岐が要らない"
    - short: "上限付き"
      line: 11
      set: { q: "[2, 3, 4]" }
      verdict: "maxlen=3のdequeは、4を入れると最古の1を捨てる"
    - short: "左から取る"
      line: 12
      set: { q: "[3, 4]" }
      output: "[2, 3, 4] 2"
      verdict: "○ popleftで先頭の2を取り出し、残りは[3, 4]になる"
  summary: "Counterは数える、defaultdictは分類の初期化、dequeは両端の出し入れと上限管理を担う。"
tips:
  - "defaultdictは読むだけのつもりのアクセスでもキーを作るので、参照だけならgetやinで確かめる。"
  - "直近N件だけ保持したい履歴にはdeque(maxlen=N)を使い、捨てる処理を自分で書かない。"
  - "頻度上位だけ要るときはCounter.most_common(n)で、並べ替えを全部書かずに済ませる。"
---

## 概要

`collections`は、辞書やリストで書くと分岐が増える定番処理を専用の型にした標準ライブラリ。出現回数を数える`Counter`、無いキーの初期値を自動で作る`defaultdict`、両端から出し入れできる`deque`が代表例で、どれも通常の辞書・リストの感覚で使える。

## 基礎文法

```python
from collections import Counter, defaultdict, deque

words = ["red", "blue", "red", "green", "blue", "red"]
counts = Counter(words)
print(counts["red"], counts["yellow"])  # 3 0(無いキーは0で、追加もされない)
print(counts.most_common(2))            # [('red', 3), ('blue', 2)]

groups = defaultdict(list)
for w in words:
    groups[len(w)].append(w)  # 無いキーには空リストが自動で入る
```

- `defaultdict(int)`なら、無いキーに触れた時点で0が入るので加算の初期化が要らない
- `deque`は`append`/`pop`に加えて`appendleft`/`popleft`を持ち、両端の操作に向く
- `deque(maxlen=N)`は上限を超えると反対側の古い要素を自動で捨てる

## 実装例(コード)

```python
from collections import deque

q = deque(maxlen=3)
for n in [1, 2, 3, 4]:
    q.append(n)
print(list(q))      # [2, 3, 4](最古の1が捨てられた)
print(q.popleft())  # 2
print(list(q))      # [3, 4]
```

## よくある誤解

- `defaultdict`は「読むだけ」のアクセスでもキーを作ってしまう。存在確認だけのつもりで`d[key]`と書くと、辞書が静かに育つ。参照だけなら`in`や`get`を使う
- `Counter`の無いキーは0を返すが、これは`Counter`固有の挙動で、通常の辞書は`KeyError`になる
- `deque`は両端操作に強い反面、途中の要素へのアクセスはリストより遅く、スライスは使えない。索引で頻繁に触るならリストが向く

## まとめ

数えるなら`Counter`、分類するなら`defaultdict`、両端の出し入れや直近N件の保持なら`deque`。手書きの分岐を型に任せることで、意図が読み取りやすくなる。
