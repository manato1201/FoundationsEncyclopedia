---
name: "tmuxの基礎"
category: IT知識
subcategory: "Linux・シェル操作"
summary: "1つの端末の中に、複数の画面を持ち、接続が切れても作業を続けられる仕組み。"
claim: "tmuxは、接続が切れても、作業の画面を残しておく。"
operationSteps:
  - label: "tmuxのセッションを始める"
    note: "`tmux new -s 名前` で、名前付きのセッションを作る"
  - label: "コマンドを実行する"
    note: "長い処理や、複数のコマンドを、セッションの中で実行する"
  - label: "画面を分割する"
    note: "1つの画面を、縦や横に分けて、複数の作業を並べる"
  - label: "デタッチして離れる"
    note: "セッションから離れても(デタッチ)、中の処理は動き続ける"
  - label: "あとから戻る(アタッチ)"
    note: "`tmux attach -t 名前` で、同じセッションに戻り、続きを見る"
quiz:
  - question: "tmuxのセッションから離れても、中の処理を動かし続ける操作はどれか"
    choices:
      - "デタッチ"
      - "kill"
      - "ログアウトしてセッションを消す"
    answer: 0
    explanation: "デタッチしても、セッションは残り、処理は続く。"
visual:
  items:
    - id: shell1
      label: 'ペイン1: 長い処理'
    - id: shell2
      label: 'ペイン2: ログ監視'
    - id: me
      label: 自分
  kind: zones
  legend:
    - key: running
      label: 実行中
      mark: ○
      tone: green
    - key: detached
      label: 離れている間も継続
      mark: 続
      tone: cyan
    - key: back
      label: 戻って続きが見える
      mark: 戻
      tone: blue
  question: デタッチして接続を切っても、処理はどうなる?
  steps:
    - place:
        me: terminal
        shell1: session
      short: セッション開始
      state:
        shell1: running
      verdict: tmux new -s work で名前付きセッションを作る
      zoneFocus:
        - session
    - highlight:
        - shell1
      short: コマンド実行
      verdict: 長い処理をセッションの中で実行する。画面はtmuxサーバープロセス側にある
      zoneFocus:
        - session
    - highlight:
        - shell1
        - shell2
      place:
        shell2: session
      short: 画面分割
      state:
        shell2: running
      verdict: 1つの画面を分けて、処理とログ監視を並べて見られる
      zoneFocus:
        - session
    - place:
        me: away
      short: デタッチ
      state:
        shell1: detached
        shell2: detached
      verdict: ○ Ctrl+b のあと d で離れても、セッション内の処理は動き続ける
      zoneFocus:
        - away
        - session
    - highlight:
        - shell1
        - shell2
      place:
        me: terminal
      short: アタッチ
      state:
        shell1: back
        shell2: back
      verdict: ○ tmux attach -t work で同じ画面に戻り、続きが見える
      zoneFocus:
        - session
  summary: tmux はセッションをtmuxサーバープロセス側(SSH先ならそのマシン)に残すので、デタッチしても処理が続く。閉じると処理も止まり、そのマシンの再起動でセッションは消える。
  zones:
    - id: terminal
      label: 手元の端末
      note: SSH接続
    - id: session
      label: tmuxセッション work
      note: tmuxサーバー側に残る
    - id: away
      label: 離席中
      note: 接続なし
tips:
  - セッションには作業名を付けると、tmux ls でどれに戻るか迷わずに済む
  - 離れるときは閉じずに Ctrl+b のあと d でデタッチする癖を付けるとよい
  - キーが効かないときは、プレフィックス Ctrl+b を先に押したか確かめるとよい
---

## 概要

**tmux**は、端末を**多重化**するツール。1つの端末の中に複数の画面を持てて、SSHの接続が切れても、セッションの中の処理は動き続ける。サーバーでの長い作業に便利。

## 基礎文法

| 操作 | キー・コマンド |
| --- | --- |
| 新しいセッション | `tmux new -s 名前` |
| デタッチ | `Ctrl+b` を押してから `d` |
| アタッチ | `tmux attach -t 名前` |
| 一覧 | `tmux ls` |

## つまずきやすい点

- 操作の始まりは、プレフィックスキー(既定は `Ctrl+b`)。押してから、続けて次のキーを押す
- セッションを閉じる(終了する)と、中の処理も止まる。離れるときは、デタッチを使う
- サーバーを再起動すると、セッションは消える

## 実装例(コード)

```bash
tmux new -s work     # 作業用のセッションを作る
# 作業して、Ctrl+b → d で離れる
tmux attach -t work  # あとで戻る
```
