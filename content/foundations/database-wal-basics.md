---
name: "WAL(先行書き込みログ)の基礎"
category: IT知識
subcategory: データベース
summary: "データ本体より先に変更記録をログへ書くことで、障害後も確定済みの変更を復旧できる仕組み。"
operationSteps:
  - label: "変更をメモリ上で行う"
    note: "在庫を10から9に変える。まだディスクの本体は古い"
  - label: "先にログへ書く"
    note: "変更記録を追記し、永続化してから確定を返す"
  - label: "確定を返す"
    note: "ログが残っていれば、障害が起きても復旧できる"
  - label: "本体へ反映する"
    note: "データファイルへの書き込みは後からまとめて行う"
  - label: "障害時に再生する"
    note: "ログを読み直し、確定済みの変更を本体へ当て直す"
visual:
  kind: timeline
  question: "確定を返した直後に落ちても、変更はなぜ残る?"
  duration: 5
  tick: 1
  tracks:
    - { id: memory, label: "メモリ", tone: amber }
    - { id: wal, label: "WAL(ログ)", tone: green }
    - { id: file, label: "データ本体", tone: blue }
  spans:
    - { id: mem9, from: 0, to: 5, label: "在庫9(未永続)", track: memory, tone: amber, hidden: true }
    - { id: logrec, from: 1, to: 5, label: "記録: 在庫10→9", track: wal, tone: green, hidden: true }
    - { id: file10, from: 0, to: 3, label: "本体: 在庫10", track: file, tone: gray }
    - { id: file9, from: 3, to: 5, label: "本体: 在庫9", track: file, tone: blue, hidden: true }
    - { id: replay, from: 4, to: 5, label: "再生して9へ", track: wal, tone: violet, hidden: true }
  events:
    - { id: ack, t: 2, label: "確定を返す", track: memory, hidden: true }
    - { id: crash, t: 4, label: "障害(仮)", track: file, hidden: true }
  steps:
    - short: メモリで変更
      playhead: 0.5
      reveal: [mem9]
      focus: [mem9, file10]
      verdict: "在庫を9に変えたが、データ本体はまだ10。メモリだけでは消える"
    - short: 先にログへ
      playhead: 1.5
      reveal: [logrec]
      focus: [logrec]
      verdict: "本体より先に、変更記録をWALへ追記して永続化する"
    - short: 確定を返す
      playhead: 2
      reveal: [ack]
      focus: [ack, logrec]
      callout: { value: "確定OK", label: "ログが残っている" }
      verdict: "記録がログに残ったので、本体が10のままでも確定を返してよい"
    - short: 本体へ反映
      playhead: 3.5
      reveal: [file9]
      focus: [file9]
      verdict: "データ本体への反映は後からまとめて行い、古いログは捨てられる"
    - short: 障害時に再生
      playhead: 4.5
      reveal: [crash, replay]
      focus: [replay]
      verdict: "○ 仮に本体への反映前に落ちても、再起動時にログを再生して9に戻せる(図の障害は仮定)"
  summary: "本体より先にログへ書いて永続化する。障害時はログを再生して確定済みの変更を復旧する。"
tips:
  - "ログの永続化を弱める設定は速度と引き換えに、障害時の確定済みデータ喪失を許すことになる"
  - "ログが溜まり続けるとディスクを圧迫する。反映と切り捨てが進んでいるか監視する"
  - "ログの保管と転送はレプリケーションや時点復旧の土台にもなる。保持期間を設計する"
---

## 概要

WAL(Write-Ahead Logging)は、「データ本体を書き換える前に、変更の記録をログファイルへ先に書く」という約束。確定(COMMIT)を返す時点では本体が古いままでも、ログさえ永続化されていれば障害後に復旧できる。

## 仕組み

- ログは追記専用で、変更を順番に記録する。本体への反映は、後から効率のよいタイミングでまとめて行う(チェックポイントなど)
- 再起動時はログを読み直し、確定済みだが本体へ未反映の変更を当て直す。確定していない変更は取り消す方向に処理される
- ログへの書き込みと永続化(ディスクへの同期)が、確定の待ち時間の主な要素になる
- ログを別サーバーへ送ればレプリケーションに、保管しておけば過去の時点への復旧に使える

## つまずきやすい点

- 「確定を返したのに障害で消えた」が起きるのは、永続化を弱める設定にしたとき。速度との交換条件を理解して選ぶ
- 本体への反映が遅れるとログが伸び続け、ディスク容量と復旧時間を圧迫する
- ログと本体を別々にコピーすると整合しない。バックアップは製品の手順で取る([バックアップと復旧](/foundations/backup-recovery-basics))

## 操作例

```text
1. 在庫を10から9へ変更する(メモリ上)
2. 「在庫を9にした」という記録をログへ追記し、永続化する
3. COMMITを返す
4. 後からデータ本体へ9を反映する
5. 4の前に障害が起きたら、再起動時にログを再生して9にする
```
