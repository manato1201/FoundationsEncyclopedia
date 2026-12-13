---
name: "コピーオンライトの基礎"
category: IT知識
subcategory: "OS・アーキテクチャ"
summary: "共有しているメモリページを、実際に書き換えられる瞬間までコピーせずに共有し続ける仕組み。プロセスの複製(fork)を安くする代表的な工夫。"
operationSteps:
  - label: "fork直後は親子でページを共有する"
    note: "コピーはまだ行われていない"
  - label: "読み取りだけなら共有のまま"
  - label: "子が書き込み、そのページだけコピーが作られる"
  - label: "親は元のまま、書かないページは共有が続く" 
visual:
  kind: zones
  question: "forkした直後、メモリのコピーはいつ作られる?"
  arrows: false
  legend:
    - { key: shared, label: "共有中(実体は1つ)", tone: amber, mark: "共" }
    - { key: original, label: "元のページ", tone: blue, mark: "元" }
    - { key: copied, label: "コピー済み", tone: green, mark: "複" }
  zones:
    - { id: parent, label: "親プロセス", note: "ページへの参照" }
    - { id: sharedzone, label: "共有ページ", note: "実体は1つだけ" }
    - { id: child, label: "子プロセス", note: "ページへの参照" }
  items:
    - { id: pa, label: "親→ページA" }
    - { id: pb, label: "親→ページB" }
    - { id: pc, label: "親→ページC" }
    - { id: ea, label: "ページAの実体" }
    - { id: eb, label: "ページBの実体" }
    - { id: ec, label: "ページCの実体" }
    - { id: ca, label: "子→ページA" }
    - { id: cb, label: "子→ページBへ書く" }
    - { id: cc, label: "子→ページC" }
    - { id: ebcopy, label: "ページBのコピー" }
  steps:
    - place: { pa: parent, pb: parent, pc: parent, ea: sharedzone, eb: sharedzone, ec: sharedzone, ca: child, cb: child, cc: child, ebcopy: null }
      state: { ea: shared, eb: shared, ec: shared }
      verdict: "fork直後はコピーせず、A・B・Cの実体を親子で共有する"
    - highlight: [ea, eb, ec]
      verdict: "読むだけなら内容は変わらないので、3ページとも共有のままでよい"
    - place: { eb: parent, ebcopy: child }
      state: { eb: original, ebcopy: copied }
      highlight: [cb, ebcopy]
      verdict: "子がページBへ書いた瞬間に、Bだけコピーが作られる(A・Cは共有のまま)"
    - highlight: [eb, ebcopy, ea, ec]
      verdict: "○ 親は元のBを見続け、子の変更は親に影響しない。書かないページは共有が続く"
  summary: "コピーは書き込みが起きたページだけ。書き換えないページは最後まで共有される。"
tips:
  - "fork直後にexecする使い方では、ほぼコピーなしで済むため高速"
  - "大きなプロセスのforkは、ページテーブルの複製だけでも無視できないことがある"
  - "共有が解けるのはページ単位で、1バイトの書き込みでもそのページは複製される"
---

## 概要

コピーオンライト(Copy-on-Write)は、複数の主体が共有するデータを、実際に書き換えられるまでコピーせず、書き込みの瞬間に初めて複製を作る仕組み。Linuxの `fork` でプロセスを複製するとき、メモリ全体を即座にコピーせず、親子で同じページを共有する形で使われる。

## 仕組み

- fork直後、子のページテーブルは親と同じ物理ページを指し、ページは読み取り専用として印を付けられる
- どちらかがそのページへ書き込もうとすると例外が発生し、カーネルがそのページだけを複製して書き込み側に渡す
- 読み取りだけのページや、fork直後に `exec` で別プログラムへ置き換わる場合は、複製がほぼ起きない
- 同じ考え方は、文字列や配列を共有しつつ変更時に複製するライブラリの実装でも使われる

## つまずきやすい点

- 「forkはメモリを全部コピーするから遅い」は古い理解。実体のコピーは書き込みが起きたページだけに限られる
- ただしページテーブル自体の複製はfork時に行われるため、メモリ使用量の大きいプロセスではfork自体が重くなることがある
- 複製の単位はページ(多くは4KB)で、1バイト書き換えてもそのページ全体が複製される

## 実装例(コード)

```python
import os

data = bytearray(b"hello")
pid = os.fork()
if pid == 0:
    data[0] = ord("H")  # 子の書き込みで、このページが複製される
    print("child:", bytes(data), flush=True)
    os._exit(0)
os.waitpid(pid, 0)
print("parent:", bytes(data))  # 親は元のまま hello
```

子が書き換えても親の `data` は変わらない。共有されていたページが、書き込みの時点で複製されるため。
