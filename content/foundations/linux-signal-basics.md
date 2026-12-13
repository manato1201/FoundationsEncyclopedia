---
name: "Linuxシグナルの基礎"
category: IT知識
subcategory: "Linux・シェル操作"
summary: "プロセスへ非同期に通知を送る仕組み。SIGTERMは終了の依頼で後始末の機会があり、SIGKILLは捕捉できず即座に強制終了する。"
operationSteps:
  - label: "終了を依頼する"
    menuPath: "kill -TERM <PID>"
  - label: "プロセスが後始末をして終了する"
    note: "ハンドラで後始末をしてから終わる"
  - label: "反応がない別ケースでは強制終了する"
    menuPath: "kill -KILL <PID>"
  - label: "プロセスが即座に終了する"
    note: "捕捉できず、後始末の機会はない"
visual:
  kind: sequence
  question: "SIGTERMとSIGKILLでは、プロセスの終わり方がどう違う?"
  legend:
    - { key: term, label: "終了の依頼", tone: amber }
    - { key: kill, label: "強制終了", tone: pink }
    - { key: done, label: "終了した", tone: gray }
  actors:
    - { id: user, label: "利用者" }
    - { id: kernel, label: "カーネル" }
    - { id: proc, label: "プロセス" }
  messages:
    - { id: m1, from: user, to: kernel, label: "kill -TERM", key: term }
    - { id: m2, from: kernel, to: proc, label: "SIGTERM", key: term }
    - { id: m3, from: proc, to: proc, label: "後始末して終了", key: term }
    - { id: m4, from: user, to: kernel, label: "kill -KILL", key: kill }
    - { id: m5, from: kernel, to: proc, label: "SIGKILL", key: kill }
  steps:
    - send: [m1, m2]
      verdict: "SIGTERMは終了の依頼。プロセスは受け取り方を決められる"
    - send: [m3]
      state: { proc: done }
      verdict: "○ ハンドラで後始末をしてから終了できる"
    - send: [m4]
      state: { proc: kill }
      verdict: "別ケースとして、反応がないプロセスには最後の手段でSIGKILLを送る"
    - send: [m5]
      state: { proc: done }
      verdict: "× SIGKILLは捕捉できず、後始末なしで即座に終了する"
  summary: "まずSIGTERMで依頼し、効かない場合だけSIGKILL。順序が大切。" 
tips:
  - "killコマンドは終了専用ではなく、シグナル送信全般の道具"
  - "Ctrl+CはSIGINT、Ctrl+ZはSIGTSTPを送っている"
  - "SIGKILLで止めたプロセスは、一時ファイル等を残すことがある"
---

## 概要

シグナルは、プロセスへ非同期に出来事を通知する仕組み。終了依頼のSIGTERM、キーボード割り込みのSIGINT(Ctrl+C)、一時停止のSIGTSTP(Ctrl+Z)など、種類ごとに意味が決まっている。送信には `kill` コマンドを使うが、名前と違い終了専用ではない。

## 基礎文法

```bash
kill -TERM <PID>   # 終了を依頼する(kill <PID> の既定もSIGTERM)
kill -INT <PID>    # 割り込み(Ctrl+C相当)
kill -KILL <PID>   # 強制終了。捕捉も無視もできない
kill -l            # シグナル一覧の表示
```

## つまずきやすい点

- SIGTERMは依頼であり、プロセスはハンドラで後始末をしたり、無視したりできる。反応がないからといってすぐSIGKILLを使うと、書き込み途中のファイルが壊れるなどの副作用が出る
- SIGKILLとSIGSTOPは捕捉も無視もできない。プロセス側の都合に関係なく効くため、最後の手段として使う
- PIDを取り違えると無関係のプロセスを止めてしまう。`ps` 等で対象を確認してから送る

## 操作例

```bash
sleep 100 &
pid=$!
kill -TERM "$pid"   # sleepはSIGTERMで終了する
wait "$pid" 2>/dev/null
echo "exit status: $?"   # シグナル終了を示す値になる
```

シェルスクリプトでは `trap` でSIGTERMやSIGINTを受け取り、一時ファイルの削除などの後始末をしてから終了する形がよく使われる。
