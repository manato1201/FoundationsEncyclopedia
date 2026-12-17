---
name: epollの基礎
category: IT知識
subcategory: Linux・シェル操作
summary: 多数の接続を1つのスレッドで監視し、読み書きできるものだけをカーネルに教えてもらうLinuxの仕組み。大量接続を扱うサーバーの土台。
operationSteps:
  - label: 監視したい接続をepollへ登録する
    note: ソケットのfdを関心リストへ入れる
  - label: イベントが来るまで待つ
    note: スレッドは眠り、CPUを使わない
  - label: 接続2にデータが届く
    note: カーネルが準備完了リストへ入れる
  - label: 準備できた接続だけを受け取る
    note: 全接続を走査する必要がない
  - label: 読み切って次の待ちへ戻る
    note: エッジトリガでは読み切ることが前提
visual:
  kind: graph
  directed: true
  question: 接続が1万あっても、なぜ走査せずに済む?
  legend:
    - { key: registered, label: 登録済み, tone: blue }
    - { key: waiting, label: 待機中, tone: gray }
    - { key: ready, label: 読み書き可能, tone: green }
    - { key: active, label: 処理中, tone: violet }
  nodes:
    - { id: app, label: アプリ, x: 10, y: 50 }
    - { id: ep, label: epoll, x: 45, y: 50 }
    - { id: s1, label: 接続1, x: 85, y: 15 }
    - { id: s2, label: 接続2, x: 85, y: 50 }
    - { id: s3, label: 接続3, x: 85, y: 85 }
  edges:
    - { from: app, to: ep }
    - { from: ep, to: s1 }
    - { from: ep, to: s2 }
    - { from: ep, to: s3 }
  steps:
    - nodes: { s1: registered, s2: registered, s3: registered, ep: registered }
      edges: { "ep>s1": registered, "ep>s2": registered, "ep>s3": registered }
      verdict: 監視対象のfdを登録すれば毎回渡し直さずに済み、カーネルが状態を見続ける(変更・解除もできる)
    - nodes: { app: waiting }
      edges: { "app>ep": waiting }
      verdict: イベントがなければスレッドは眠り、CPUを消費しない
    - nodes: { s2: ready }
      edges: { "ep>s2": ready }
      verdict: データが届いた接続2だけが準備完了として通知される
    - nodes: { app: active, s2: active }
      edges: { "app>ep": active }
      verdict: ○ 受け取るのは準備できた分だけ。全接続の走査は不要
    - nodes: { app: waiting, s2: registered }
      edges: { "app>ep": waiting, "ep>s2": registered }
      verdict: 読み切って再び待つ。エッジトリガでは読み残しに注意する
  summary: epollは準備完了の通知だけを受け取る方式で、接続数に比例する走査をなくす。
tips:
  - 接続数が少ない場面では、単純な方式の方が扱いやすい
  - エッジトリガではノンブロッキングで読み切る設計が前提になる
  - epoll自体もfdであり、閉じ忘れの対象になる
---

## 概要

epollは、多数のファイルディスクリプタ(主にソケット)を監視し、読み書きできる状態になったものだけを通知してもらうLinux固有の仕組み。1つのスレッドで大量の接続を扱うイベント駆動サーバーの土台になっている。

旧来の `select` や `poll` は、監視対象の一覧を毎回渡し、カーネルとアプリの双方が全対象を走査する必要があった。接続数が増えるほど、実際に活動している接続が少なくても走査のコストが膨らむ。

## 仕組み

- `epoll_create` でepollインスタンスを作り、`epoll_ctl` で監視対象のfdを登録する。登録しておけば毎回渡し直す必要はなく、カーネル側に関心リストとして保持される(変更・解除もできる)
- `epoll_wait` は、準備ができたfdの一覧だけを返す。返る件数は活動している接続の数に比例し、総接続数には依存しない
- **レベルトリガ**(既定)は、読み取り可能なデータが残っている間ずっと通知される。**エッジトリガ**(`EPOLLET`)は状態が変化したときにだけ通知されるため、ノンブロッキングI/Oで「読めなくなるまで読み切る」設計が前提になる
- 通知を受けた後の読み書き自体は通常のシステムコールであり、処理が重い場合はワーカースレッドへ渡すなどの分担が要る

## つまずきやすい点

- エッジトリガで読み残すと、次のデータが届くまで通知が来ず、接続が止まったように見える。読み切るループとノンブロッキング設定はセットで考える
- epollはLinux固有で、他OSにはkqueueなど別の仕組みがある。移植性が要る場合は、抽象化ライブラリや言語の非同期ランタイムを介するのが一般的
- 接続数が少ない場面では、スレッドや単純なブロッキングI/Oの方が設計もデバッグも容易。epollの複雑さは、大量接続という条件があって初めて割に合う

## 実装例(コード)

```python
import os, select

r, w = os.pipe()
os.write(w, b"ping")

ep = select.epoll()
ep.register(r, select.EPOLLIN)
events = ep.poll(1)          # [(fd, EPOLLIN)] が返る
print(events, os.read(r, 4)) # b'ping'
```

パイプの読み取り端を登録し、データが届いたことで通知される様子を示している。

## まとめ

epollは、カーネルに監視を任せて準備完了の通知だけを受け取る方式。総接続数ではなく活動量に比例するコストで、大量接続を1スレッドで扱える。
