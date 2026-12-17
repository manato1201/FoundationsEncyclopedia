---
name: mmap(メモリマップドファイル)の基礎
category: IT知識
subcategory: OS・アーキテクチャ
summary: ファイルの内容をプロセスの仮想アドレス空間へ対応付け、メモリ参照の形で読み書きする仕組み。実体の読み込みは触れたページから遅れて行われる。
operationSteps:
  - label: ファイルを仮想空間へ対応付ける
    note: 通常はこの時点ではまだ中身は読み込まれていない
  - label: 先頭ページに触れて読み込まれる
    note: ページフォールトを経てページキャッシュへ入る
  - label: 次のページも触れた分だけ読み込まれる
    note: 触れていない部分はディスクに残ったまま
  - label: メモリへ書くとページが汚れる
    note: 書き戻し待ちの状態になる
  - label: msyncで書き戻しを促す
    note: 同期指定なら完了まで待つ
visual:
  kind: zones
  question: ファイルをマップした直後、中身はどこにある?
  legend:
    - { key: mapped, label: 対応付けだけ, tone: blue, mark: 対 }
    - { key: resident, label: 読み込み済み, tone: green, mark: 読 }
    - { key: dirty, label: 書き戻し待ち, tone: amber, mark: 汚 }
  zones:
    - { id: file, label: ディスク上のファイル, note: 実体の置き場 }
    - { id: cache, label: ページキャッシュ, note: カーネルが保持する読み込み済みページ }
    - { id: vas, label: プロセスの仮想空間, note: ポインタとして見える範囲 }
  items:
    - { id: p1, label: ページ1 }
    - { id: p2, label: ページ2 }
    - { id: p3, label: ページ3 }
  steps:
    - place: { p1: file, p2: file, p3: file }
      state: { p1: mapped, p2: mapped, p3: mapped }
      zoneFocus: [vas]
      verdict: 通常は対応付けただけでは読み込みは起きない。仮想空間に見えるだけ
    - place: { p1: cache }
      state: { p1: resident }
      highlight: [p1]
      zoneFocus: [cache]
      verdict: 先頭に触れるとページフォールトが起き、そのページだけ読み込まれる
    - place: { p1: vas, p2: cache }
      state: { p2: resident }
      highlight: [p1, p2]
      verdict: 読み込まれたページはポインタ経由でそのまま読める。ページ3は未読のまま
    - state: { p1: dirty }
      highlight: [p1]
      zoneFocus: [vas]
      verdict: メモリへの書き込みはページを汚すだけで、即座にディスクへは行かない
    - place: { p1: cache }
      state: { p1: resident }
      highlight: [p1]
      zoneFocus: [cache, file]
      verdict: ○ msyncで書き戻しを促せる。同期指定なら完了まで待つ
  summary: mmapは読み込みを「触れたページ」まで遅らせ、ファイル操作をメモリ参照に変える。
tips:
  - 巨大ファイルでも、触れた範囲だけがメモリに載る点が利点になる
  - 書き込みの永続化はmsyncやfsyncの指定なしには保証されない
  - ファイルが切り詰められると、触れた時点でSIGBUSになることがある
---

## 概要

mmapは、ファイルの内容をプロセスの仮想アドレス空間へ対応付け、通常のメモリ参照と同じ形で読み書きできるようにする仕組み。対応付けた直後は通常は中身を読み込まず(先読みを指定する使い方を除く)、実際に触れたページがページフォールトを経てページキャッシュへ読み込まれる。図でページがゾーン間を移るのは注目先の表現で、実際は仮想空間への対応付けとページキャッシュ上の実体は同時に存在する。

実行ファイルや共有ライブラリの読み込みにもこの仕組みが使われており、複数プロセスが同じファイルをマップすれば、物理ページを共有できる。

## 仕組み

- **読み取り**: `read` のようにバッファへコピーする手間がなく、ページキャッシュ上のページを直接参照できる。ランダムアクセスの多い大きなファイルで有効
- **書き込み**: 共有マッピングへの書き込みはページを汚し、カーネルが後でファイルへ書き戻す。いつディスクへ届くかは通常保証されず、確実にしたい場合は `msync` で同期する
- **プライベートマッピング**: 書き込みが自分だけに見える方式。書き込んだページだけがコピーされる(Copy-on-Write)
- **匿名マッピング**: ファイルなしでメモリ領域だけを確保する使い方もあり、大きな確保やプロセス間共有メモリの土台になる

## つまずきやすい点

- マップした範囲の外や、切り詰められたファイルの範囲に触れると、読み書きのエラーではなくSIGBUSシグナルで落ちる。ファイルサイズが変わりうる場面では注意が要る
- 「メモリに書いたから保存された」は誤り。電源断への耐性が必要なら、同期の指定と順序の設計が要る
- 小さなファイルの逐次読みでは、通常の `read` の方が単純で速いことも多い。mmapが効くのは大きなファイルやランダムアクセス、共有の場面

## 実装例(コード)

```python
import mmap, tempfile

with tempfile.TemporaryFile() as f:
    f.write(b"hello mmap")
    f.flush()
    with mmap.mmap(f.fileno(), 0) as mm:
        print(mm[:5])    # b'hello'
        print(mm[6:10])  # b'mmap'
```

スライスで読んでいる部分が、対応付けられたページへのメモリ参照にあたる。

## まとめ

mmapはファイルと仮想メモリを結びつけ、読み込みを必要なページまで遅らせる仕組み。大きなファイルの参照や共有に強い一方、永続化の保証とサイズ変化への注意が必要になる。
