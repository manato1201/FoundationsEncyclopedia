---
name: "トライ木(接頭辞木)の基礎"
category: IT知識
subcategory: "データ構造・計算量"
summary: "文字列の共通の先頭部分を共有して、1文字ずつ枝を分けて持つ木。入力補完などに使う。"
claim: "トライ木は、文字列の共通の先頭を共有して、1文字ずつ枝分かれする。"
operationSteps:
  - label: "根から始める"
    note: "何も入っていない根のノードから始める"
  - label: "1文字ずつ枝をたどる"
    note: "文字列の先頭から1文字ずつ、対応する子のノードへ進む"
  - label: "なければ新しい枝を作る"
    note: "該当する子がなければ、追加して進む(挿入のとき)"
  - label: "最後に終点の印を付ける"
    note: "単語の終わりのノードに、「ここで1語」の印を付ける"
  - label: "接頭辞で候補を取り出す"
    note: "入力した接頭辞までたどり、その下にある単語を集めると、入力補完ができる"
quiz:
  - question: "トライ木が特に得意なものはどれか"
    choices:
      - "接頭辞で始まる文字列を探すこと"
      - "数値の足し算"
      - "画像の圧縮"
    answer: 0
    explanation: "共通の先頭を共有する構造なので、入力補完のような用途に向く。"
visual:
  items:
    - id: root
      label: 根
    - id: a
      label: a
      parent: root
    - id: p1
      label: p
      parent: a
    - id: p2
      label: p
      parent: p1
    - hidden: true
      id: l
      label: l
      parent: p2
    - hidden: true
      id: e
      label: e
      parent: l
    - hidden: true
      id: 'y'
      label: 'y'
      parent: l
  kind: tree
  legend:
    - key: cur
      label: たどり中
      mark: ▶
      tone: pink
    - key: word
      label: 単語の終わり
      mark: ✓
      tone: green
  mode: tree
  question: app・apple・applyを入れると、共通の先頭はどう共有される?
  steps:
    - focus:
        - root
      short: 根から始める
      state:
        root: cur
      verdict: 何も入っていない根から始める
    - focus:
        - p2
      short: 1文字ずつたどる
      state:
        a: cur
        p1: cur
        p2: cur
        root: cur
      verdict: appはa→p→pの枝をたどる
    - focus:
        - l
      reveal:
        - l
        - e
        - 'y'
      short: 枝を作る
      verdict: appleとapplyはapplまで共有し、lの先のeとyで枝分かれする
    - focus:
        - p2
        - e
        - 'y'
      short: 終点の印
      state:
        e: word
        p2: word
        'y': word
      verdict: p、e、yに単語の終わりの印が付く
    - focus:
        - p2
      short: 接頭辞で集める
      state:
        a: cur
        p1: cur
        p2: word
      verdict: ○ appまでたどれば候補3語がその下に集まる
  summary: 共通の先頭を共有するので、接頭辞検索と入力補完が速い。完全一致だけならハッシュテーブルの方が簡単。
tips:
  - 完全一致だけが目的ならハッシュテーブルを選び、接頭辞検索が要るときにトライを使うとよい
  - ノードごとに子の入れ物を持つため、単語数が多い場合はメモリ使用量を先に見積もるとよい
  - 単語の終わりの印を付け忘れると、appとappleの区別が付かなくなる点に注意するとよい
---

## 概要

**トライ木**(Trie)は、文字列の集合を、**先頭から1文字ずつ**枝分かれする木で表すデータ構造。「app」「apple」「apply」のように先頭が共通する単語は、共通の枝を共有する。接頭辞で始まる単語を探すのが速い。

## 基礎文法

| 操作 | 計算量 |
| --- | --- |
| 挿入・検索 | O(L)(Lは文字列の長さ) |
| 接頭辞で探す | O(L) + 結果の数 |

## つまずきやすい点

- 単語の数ではなく、文字列の長さに比例して時間がかかる。単語が増えても、検索の速さが変わりにくい
- ノードごとに子の入れ物を持つので、メモリを多く使う。文字の種類が多いと、さらに大きくなる
- 完全一致だけが目的なら、ハッシュテーブルのほうが簡単で速い。接頭辞検索が必要なときに、トライ木の利点が出る

## 実装例(コード)

```python
class Trie:
    def __init__(self):
        self.children = {}
        self.is_word = False

    def insert(self, word):
        node = self
        for ch in word:
            node = node.children.setdefault(ch, Trie())
        node.is_word = True
```
