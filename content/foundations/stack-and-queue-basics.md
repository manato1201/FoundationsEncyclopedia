---
name: スタックとキューの基礎
category: IT知識
subcategory: データ構造・計算量
masteryBadge: done
summary: 「後入れ先出し」と「先入れ先出し」という2つの基本的なデータの出し入れ順序。
operationSteps:
  - label: スタックにpushする
    note: "LIFO(Last In First Out): 最後に入れたものが最初に出る"
  - label: スタックからpopする
    note: 最後にpushした要素が取り出される
  - label: キューにenqueueする
    note: "FIFO(First In First Out): 最初に入れたものが最初に出る"
  - label: キューからdequeueする
    note: 最初にenqueueした要素が取り出される
visual:
  columns:
    - id: stack
      label: スタック
      tag: LIFO 後入れ先出し
      tone: amber
      units:
        cols: 3
        count: 6
    - id: queue
      label: キュー
      tag: FIFO 先入れ先出し
      tone: blue
      units:
        cols: 3
        count: 6
  kind: compare
  question: 1、2、3を入れて1つ取り出すと、スタックとキューはどちらが出る?
  steps:
    - cells:
        queue:
          lit: 0
          text: まだ空
        stack:
          lit: 3
          text: 下から1、2、3と積む
      short: pushする
      verdict: スタックに1、2、3を積む。3が一番上
    - cells:
        queue:
          lit: 0
          text: まだ空
        stack:
          lit: 2
          mark: good
          text: 3が出て、残りは1、2
      short: popする
      verdict: popで出るのは最後に入れた3
    - cells:
        queue:
          lit: 3
          text: 先頭から1、2、3と並ぶ
        stack:
          lit: 2
          text: 残りは1、2のまま
      short: enqueueする
      verdict: キューに1、2、3を並べる。先頭は1
    - cells:
        queue:
          lit: 2
          mark: good
          text: 1が出て、残りは2、3
        stack:
          lit: 2
          text: 次に出るのは2
      short: dequeueする
      verdict: ○ dequeueで出るのは最初に入れた1。順序が正反対
  summary:
    columns:
      - スタック
      - キュー
    rows:
      - cells:
          - 後入れ先出し
          - 先入れ先出し
        label: 取り出す順
      - cells:
          - Undo、深さ優先
          - 先着順、幅優先
        label: 向く用途
tips:
  - 直前の状態に戻る処理はスタック、先着順に処理するものはキュー、と対応で覚えるとよい
  - キューをリストの先頭削除で実装するとO(n)になるため、dequeなど両端対応の構造を使うとよい
  - 優先度付きキューは名前が似ていてもヒープ実装なので、計算量を混同しないよう注意するとよい
---

## 概要

スタックとキューは、どちらも要素の追加・取り出しの操作だけを持つシンプルなデータ構造だが、取り出す順序が正反対。スタックは後入れ先出し(LIFO: Last In First Out)、キューは先入れ先出し(FIFO: First In First Out)という規則に従う。

## 基礎文法

```python
# スタック(LIFO): 最後に入れたものが最初に出てくる
stack = []
stack.append(1)  # push
stack.append(2)
stack.append(3)
stack.pop()  # 3が返る(最後に入れたもの)

# キュー(FIFO): 最初に入れたものが最初に出てくる
from collections import deque
queue = deque()
queue.append(1)  # enqueue
queue.append(2)
queue.append(3)
queue.popleft()  # 1が返る(最初に入れたもの)
```

## つまずきやすい点

- スタックは関数呼び出しの管理(コールスタック)、Undo機能、深さ優先探索(DFS)など「直前の状態に戻る」性質を持つ処理と相性がよい。キューは印刷待ちの管理、幅優先探索(BFS)など「先着順に処理する」性質を持つ処理と相性がよい。この対応関係を理解していると、アルゴリズムの選択が直感的になる
- Pythonのリストの末尾への追加・削除(`append`/`pop`)はO(1)だが、先頭への追加・削除(`insert(0, x)`/`pop(0)`)は他の要素をずらす必要がありO(n)になる。キューを実装する際に素朴なリストを使うと、この非効率に気づかずパフォーマンス問題を作り込むことがある(`collections.deque`は両端の操作がO(1))
- 優先度付きキュー(要素に優先度があり、優先度の高いものから取り出す)は、通常のキューとは異なるデータ構造(ヒープ)で実装されることが多い。「キュー」という名前が付いているが、内部の実装や計算量特性は素朴なキューと大きく異なる

## 実装例(コード)

```python
# スタックを使った括弧の対応チェック(よくある応用例)
def is_balanced(s: str) -> bool:
    stack = []
    pairs = {')': '(', ']': '[', '}': '{'}
    for ch in s:
        if ch in '([{':
            stack.append(ch)
        elif ch in ')]}':
            if not stack or stack.pop() != pairs[ch]:
                return False
    return not stack
```
