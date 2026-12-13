---
name: "リングバッファの基礎"
category: IT知識
subcategory: "データ構造・計算量"
summary: "固定サイズの配列を円環状に使い、先頭と末尾の位置をずらしながら要素を出し入れする構造。末尾が配列の終わりに達したら先頭へ回り込む。"
operationSteps:
  - label: "容量6の配列を用意する"
    note: "先頭位置と要素数で状態を管理する"
  - label: "A・B・Cを末尾へ入れる"
    note: "添字0・1・2に順に入る"
  - label: "先頭からA・Bを取り出す"
    note: "要素は動かさず、先頭位置だけが進む"
  - label: "D・E・F・Gを入れ、末尾が先頭へ回り込む"
    note: "Gは添字5の次として添字0に入る"
visual:
  kind: grid
  question: "リングバッファでは、末尾は配列の終わりでどうなる?"
  legend:
    - { key: filled, label: "要素が入っている", tone: green }
    - { key: empty, label: "空き", tone: gray }
  rows: ["配列"]
  cols: ["0", "1", "2", "3", "4", "5"]
  colLabel: "添字"
  initial: [["", "", "", "", "", ""]]
  steps:
    - short: "用意する"
      verdict: "容量6の固定配列。先頭位置と要素数で状態を管理する"
    - short: "入れる"
      cells: { "0,0": filled, "0,1": filled, "0,2": filled }
      values: { "0,0": "A", "0,1": "B", "0,2": "C" }
      verdict: "A・B・Cが添字0・1・2に入る"
    - short: "取り出す"
      cells: { "0,0": empty, "0,1": empty }
      values: { "0,0": "", "0,1": "" }
      focus: ["0,2"]
      verdict: "A・Bを取り出すと先頭位置が添字2のCへ進む。要素は動かさない"
    - short: "回り込む"
      cells: { "0,3": filled, "0,4": filled, "0,5": filled, "0,0": filled }
      values: { "0,3": "D", "0,4": "E", "0,5": "F", "0,0": "G" }
      focus: ["0,0"]
      verdict: "○ Gは添字5の次として添字0へ回り込む。並びはC・D・E・F・G"
  summary: "要素をずらさず位置だけを回すため、出し入れが常にO(1)で済む。"
tips:
  - "満杯と空の区別には、要素数を別に数える方法が分かりやすい"
  - "古いデータを上書きする用途では、満杯時に最古を捨てる設計も選べる"
  - "音声や通信のバッファのように、流れるデータの受け渡しでよく使われる"
---

## 概要

リングバッファ(循環バッファ)は、固定サイズの配列を円環状にみなして使うキュー。要素の出し入れで配列内の要素をずらすのではなく、先頭と末尾の位置を進めることで、常時O(1)の出し入れを実現する。音声処理や通信のように、データが流れ続ける場面でよく使われる。

## 仕組み

- 先頭位置(head)と要素数を管理し、末尾位置は「先頭 + 要素数」を容量で割った余りで求める
- 末尾が配列の終わりに達したら、余りの計算により先頭側へ回り込む。図ではGが添字0に入る
- 取り出しは先頭位置を1つ進めるだけであり、残りの要素は動かさない
- 容量が固定のため、満杯のときにどうするか(待つ、捨てる、上書きする)は用途ごとに決める

## つまずきやすい点

- 先頭と末尾の位置だけでは「満杯」と「空」が同じ状態に見える問題がある。要素数を別に数えるか、1マスを常に空けておく方法で区別する
- 論理的な並び順と配列上の並び順は一致しない。図の最終状態では、配列上はG・空・C・D・E・Fだが、論理順はC・D・E・F・Gになる
- 容量を超えるデータを保持できないため、最大量の見積もりが前提になる。無制限に溜めたい場合は通常のキューやリストを使う

## 実装例(コード)

```python
class RingBuffer:
    def __init__(self, capacity):
        if capacity <= 0:
            raise ValueError("容量は1以上")
        self.buf = [None] * capacity
        self.head = 0
        self.size = 0

    def push(self, value):
        if self.size == len(self.buf):
            raise OverflowError("満杯")
        tail = (self.head + self.size) % len(self.buf)
        self.buf[tail] = value
        self.size += 1

    def pop(self):
        if self.size == 0:
            raise IndexError("空")
        value = self.buf[self.head]
        self.buf[self.head] = None  # 参照を残さない
        self.head = (self.head + 1) % len(self.buf)
        self.size -= 1
        return value

rb = RingBuffer(6)
for v in "ABC":
    rb.push(v)
print(rb.pop(), rb.pop())  # A B
for v in "DEFG":
    rb.push(v)
print(rb.buf)  # ['G', None, 'C', 'D', 'E', 'F']。論理順はC・D・E・F・G
```

取り出した跡のマスはNoneに戻し、古い要素への参照を残さない。要素数の管理により、空きの判定は位置ではなく個数で行う。
