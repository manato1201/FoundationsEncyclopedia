---
name: "git bisectで原因のコミットを探す"
category: IT知識
subcategory: "バージョン管理"
summary: "「ここは正常、ここは異常」と指定すると、二分探索でバグが入ったコミットを見つけてくれる。"
claim: "git bisectは、半分ずつ絞り込んで、バグが入ったコミットを見つける。"
operationSteps:
  - label: "bisectを開始する"
    note: "`git bisect start` で、探索の記録を始める"
  - label: "異常なコミットを指定する"
    note: "いま異常が出ているコミット(通常は最新)を、badとして指定する"
  - label: "正常だったコミットを指定する"
    note: "過去に正常だった、確かなコミットを、goodとして指定する"
  - label: "真ん中のコミットを確認する"
    note: "gitが範囲の真ん中のコミットへ切り替える。動かして、正常か異常かを確かめる"
  - label: "good / bad を伝えて範囲を半分にする"
    note: "判定を伝えるたびに、候補が半分になる。これを繰り返す"
  - label: "原因のコミットが特定される"
    note: "最初に異常が出たコミットが示されたら、`git bisect reset` で元の状態に戻る"
quiz:
  - question: "git bisectが使う探索の方法はどれか"
    choices:
      - "二分探索"
      - "先頭から1つずつ確認する線形探索"
      - "ランダムに選ぶ"
    answer: 0
    explanation: "範囲を半分ずつに絞るので、少ない回数で見つかる。"
visual:
  kind: grid
  question: 100個のコミットから、バグが入った1個はどう見つかる?
  legend:
    - key: cand
      label: 候補
      tone: amber
      mark: '?'
    - key: good
      label: 正常(good)
      tone: green
      mark: ○
    - key: bad
      label: 異常(bad)
      tone: pink
      mark: ×
  rows:
    - コミット
  cols:
    - '1'
    - '2'
    - '3'
    - '4'
    - '5'
    - '6'
    - '7'
    - '8'
    - '9'
    - '10'
    - '11'
    - '12'
    - '13'
    - '14'
    - '15'
    - '16'
  colLabel: 古い → 新しい(16個の例)
  steps:
    - short: 開始
      cells:
        0,0: cand
        0,1: cand
        0,2: cand
        0,3: cand
        0,4: cand
        0,5: cand
        0,6: cand
        0,7: cand
        0,8: cand
        0,9: cand
        0,10: cand
        0,11: cand
        0,12: cand
        0,13: cand
        0,14: cand
        0,15: cand
      verdict: git bisect start。候補は16個、どこで壊れたかはまだ分からない
      callout:
        value: 16個
        label: 候補
    - short: bad指定
      cells:
        0,15: bad
      focus:
        - 0,15
      verdict: いまの最新16番目が異常だと伝える(git bisect bad)
    - short: good指定
      cells:
        0,0: good
      focus:
        - 0,0
      verdict: 1番目は正常だったと伝える。壊れたのは2〜16番目のどこか
      callout:
        value: 15個
        label: 候補
    - short: 真ん中を確認
      cells: {}
      focus:
        - 0,7
      verdict: gitが真ん中の8番目へ切り替える。動かして確かめると正常だった
    - short: 半分に絞る
      cells:
        0,1: good
        0,2: good
        0,3: good
        0,4: good
        0,5: good
        0,6: good
        0,7: good
      focus:
        - 0,11
      verdict: 8番目まで正常なので候補は9〜16番目。次は真ん中の12番目を確認する
      callout:
        value: 8個
        label: 候補
    - short: 特定
      cells:
        0,8: good
        0,9: good
        0,10: good
        0,11: good
        0,12: bad
        0,13: bad
        0,14: bad
      focus:
        - 0,12
      verdict: ○ 最初に異常が出たのは13番目。bisect resetで元のブランチに戻る
      callout:
        value: 13番目
        label: 原因
  summary: 半分ずつ絞るので、100個でも確認は7回前後(2の7乗=128)で済む。
tips:
  - 再現テストが書けるならgit bisect runで自動化し、手作業の判定ミスをなくすとよい。
  - 始める前に「何が出たら異常か」を1文で決めておくと、goodとbadを取り違えずに済む。
  - 途中のコミットがビルドできないときは無理に判定せず、git bisect skipで飛ばすとよい。
---

## 概要

**git bisect**は、「ここまでは正常」「ここからは異常」という2点を指定すると、その間のコミットを**二分探索**して、問題が最初に入ったコミットを見つける機能。コミットが100個あっても、確認は7回前後で済む(2の7乗が128のため)。

## 基礎文法

| コマンド | 意味 |
| --- | --- |
| git bisect start | 探索を始める |
| git bisect bad / good | 現在のコミットが異常 / 正常だと伝える |
| git bisect reset | 探索を終えて、元のブランチに戻る |

## つまずきやすい点

- 毎回の確認を手作業で行うと大変。再現できる自動テストがあれば、`git bisect run` で自動化できる
- goodとbadの指定が逆だと、結果がおかしくなる。何を「異常」と呼ぶかを、最初に決めておく
- 途中のコミットがビルドできないと、判定できない。その場合は `git bisect skip` で飛ばす

## 実装例(コード)

```bash
git bisect start
git bisect bad              # いまのコミットは異常
git bisect good v1.0        # v1.0 は正常だった
# 判定を伝えながら進める
git bisect reset
```
