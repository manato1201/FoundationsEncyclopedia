---
name: ファイルディスクリプタの基礎
category: IT知識
subcategory: Linux・シェル操作
summary: プロセスが開いたファイルやパイプ、ソケットを指す小さな整数。0・1・2は標準入力・標準出力・標準エラー出力として最初から用意される。
operationSteps:
  - label: 起動時点で0・1・2が用意される
    note: 標準入力、標準出力、標準エラー出力
  - label: ファイルを開いてfd 3を得る
    note: 空いている最小の番号が割り当てられる
  - label: dup2で標準出力をファイルへ付け替える
    note: fd 1の指す先が端末からファイルに変わる
  - label: 元のfd 3を閉じる
    note: fd 1経由で書き続けられる
  - label: execしても付け替えは残る
    note: 別のプログラムになっても出力先はファイルのまま
visual:
  kind: graph
  directed: true
  question: リダイレクトで、標準出力の指す先はどう変わる?
  legend:
    - { key: std, label: 標準の接続, tone: blue }
    - { key: opened, label: 開いたファイル, tone: green }
    - { key: moved, label: 付け替え後, tone: amber }
    - { key: closed, label: 閉じた・外れた, tone: gray }
  nodes:
    - { id: fd0, label: fd 0, x: 10, y: 15 }
    - { id: fd1, label: fd 1, x: 10, y: 40 }
    - { id: fd2, label: fd 2, x: 10, y: 65 }
    - { id: fd3, label: fd 3, x: 10, y: 90 }
    - { id: term, label: 端末, x: 75, y: 40 }
    - { id: file, label: ファイル, x: 75, y: 85 }
  edges:
    - { from: fd0, to: term }
    - { from: fd1, to: term }
    - { from: fd2, to: term }
    - { from: fd3, to: file }
    - { from: fd1, to: file, hidden: true }
  steps:
    - nodes: { fd0: std, fd1: std, fd2: std }
      edges: { "fd0>term": std, "fd1>term": std, "fd2>term": std }
      verdict: 起動時点で0・1・2が端末などへ接続済み
    - nodes: { fd3: opened, file: opened }
      edges: { "fd3>file": opened }
      verdict: ファイルを開くと、空いている最小の番号3が割り当てられる
    - nodes: { fd1: moved }
      edges: { "fd1>term": closed, "fd1>file": moved }
      verdict: dup2でfd 1の指す先をファイルへ付け替える。これがリダイレクトの実体
    - nodes: { fd3: closed }
      edges: { "fd3>file": closed }
      verdict: 元のfd 3は閉じてよい。fd 1が同じ開いたファイルを指し続ける
    - nodes: { fd1: opened, file: opened }
      edges: { "fd1>file": opened }
      verdict: ○ execで別プログラムになっても、fdの接続は引き継がれる
  summary: fdは「開いたもの」への番号札。付け替えと引き継ぎがリダイレクトとパイプを支える。
tips:
  - fdの番号はプロセスごとに独立で、他プロセスの番号とは無関係
  - 閉じ忘れたfdは上限に達すると、ファイルが開けなくなる原因になる
  - 子プロセスへ渡したくないfdにはCLOEXECを指定する
---

## 概要

ファイルディスクリプタ(fd)は、プロセスが開いたファイル、パイプ、ソケット、デバイスなどを指す小さな非負整数。`read` や `write` といったシステムコールは、この番号で対象を指定する。

プロセスの起動時点で、0が標準入力、1が標準出力、2が標準エラー出力として用意されている。新たにファイルを開くと、空いている最小の番号が割り当てられるのが原則。

## 仕組み

- カーネル内では、プロセスごとのfd表が「開いたファイルの実体」(読み書き位置やフラグを持つ)への参照を保持する。`dup` や `fork` で複製されたfdは、同じ実体を指すため読み書き位置を共有する
- シェルのリダイレクトは、子プロセスで `dup2` を使ってfd 1などの指す先をファイルへ付け替えてから `exec` することで実現される。パイプも同様に、パイプの端をfdへ付け替える
- `exec` の後もfdは原則引き継がれる。引き継がせたくない場合は、開くときに `O_CLOEXEC` を指定する
- プロセスが同時に開けるfd数には上限があり、閉じ忘れが蓄積すると「開いているファイルが多すぎる」というエラーになる

## つまずきやすい点

- fdの番号そのものに意味はなく、プロセスごとに独立している。別プロセスのfd 3と同じファイルを指すとは限らない
- `dup` で複製したfd同士は読み書き位置を共有するが、同じファイルを別々に開いた場合は位置が独立する。ログ出力の上書き事故などはこの違いから生じる
- ファイルを削除しても、開いたままのfdからは読み書きを続けられる。名前(リンク)が無くなった実体が消えるのは、最後のfdが閉じられた時点

## 実装例(コード)

```python
import os

fd = os.open("/etc/os-release", os.O_RDONLY)
print("fd =", fd)                    # 通常は3
print(os.read(fd, 15).decode())      # 先頭15バイト
os.close(fd)
```

```bash
ls -l /proc/self/fd    # ls自身のfdと、その指す先の一覧(シェルのfdではない)
```

## まとめ

fdは開いた資源への番号札であり、付け替えと引き継ぎの仕組みがリダイレクト、パイプ、子プロセスへの受け渡しを支えている。閉じ忘れと引き継ぎ範囲の管理が実務上の要点になる。
