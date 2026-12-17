---
name: 2フェーズコミットの基礎
category: IT知識
subcategory: データベース
summary: 複数のDBにまたがる更新を全員確定か全員取消しにそろえるため、準備の投票と決定の通知に分ける手順。
operationSteps:
  - label: 調整役が準備を求める
    note: 参加者AとBへ「確定できる状態にして待て」と依頼する
  - label: 参加者が投票する
    note: 準備できた参加者はYesを返し、確定も取消しもできる状態で待つ
  - label: 調整役が決定する
    note: 全員Yesなら確定、1人でもNoなら取消しと決める
  - label: 決定を全員へ伝える
    note: 参加者は決定どおりに確定または取消しを実行する
  - label: 完了を確認する
    note: 全員の応答がそろって、取引全体が終わる(確認応答の扱いは実装による)
visual:
  kind: sequence
  question: 2つのDBの更新を、どうやって「両方か、どちらもなし」にそろえる?
  legend:
    - { key: prepare, label: 準備フェーズ, tone: amber }
    - { key: decide, label: 決定フェーズ, tone: blue }
    - { key: done, label: 完了, tone: green }
  actors:
    - { id: coord, label: 調整役 }
    - { id: pa, label: 参加者A }
    - { id: pb, label: 参加者B }
  messages:
    - { id: prepA, from: coord, to: pa, label: "準備せよ", key: prepare }
    - { id: prepB, from: coord, to: pb, label: "準備せよ", key: prepare }
    - { id: voteA, from: pa, to: coord, label: "Yes(準備完了)", key: prepare }
    - { id: voteB, from: pb, to: coord, label: "Yes(準備完了)", key: prepare }
    - { id: commitA, from: coord, to: pa, label: "確定せよ", key: decide }
    - { id: commitB, from: coord, to: pb, label: "確定せよ", key: decide }
    - { id: ackA, from: pa, to: coord, label: "確定済み", key: done }
    - { id: ackB, from: pb, to: coord, label: "確定済み", key: done }
  steps:
    - short: 準備を求める
      send: [prepA, prepB]
      state: { coord: prepare }
      verdict: まず全員に「いつでも確定できる状態」を作らせる
    - short: 投票
      send: [voteA, voteB]
      state: { pa: prepare, pb: prepare }
      verdict: Yesと答えた参加者は、決定が来るまでその状態で待つ
    - short: 決定
      state: { coord: decide }
      callout: { value: 全員Yes, label: だから確定 }
      verdict: 1人でもNoや無応答なら取消し。全員Yesのときだけ確定
    - short: 決定を伝える
      send: [commitA, commitB]
      state: { pa: decide, pb: decide }
      verdict: 決定は全員に同じ内容で伝えられる。片方だけ確定、を防ぐ
    - short: 完了確認
      send: [ackA, ackB]
      state: { coord: done, pa: done, pb: done }
      verdict: ○ 決定が届けば両方確定か両方取消しにそろう。ただし調整役の障害時は、決定を知らない参加者が待ち状態になりうる
  summary: 準備の投票で全員の可否を集め、同じ決定を全員へ伝えることで原子性をそろえる。
tips:
  - 調整役が決定直後に落ちると参加者は待ち続ける。復旧手順まで含めて設計する
  - 準備中はロックを保持するため、長引くと他の処理を止める。適用範囲は絞る
  - 強い一貫性が不要なら、補償処理で戻すSagaのような方式も選択肢になる
---

## 概要

2フェーズコミット(2PC)は、複数のデータベースやサービスにまたがる更新を「全部確定」か「全部取消し」にそろえるための手順。調整役(コーディネーター)が参加者全員を取りまとめる。

## 仕組み

- 第1フェーズ(準備): 調整役が全員へ準備を依頼し、参加者は確定も取消しもできる状態にしてYes/Noを投票する
- 第2フェーズ(決定): 全員Yesなら確定、そうでなければ取消しと決め、全員へ同じ決定を伝える
- Yesと答えた参加者は、決定が届くまで勝手に確定も取消しもできない

```python
votes = {"A": True, "B": True}  # 参加者の投票
decision = "commit" if all(votes.values()) else "abort"
print(decision)  # commit
```

## つまずきやすい点

- 調整役が決定を伝える前に落ちると、参加者はロックを持ったまま待ち続ける(ブロッキング問題)
- 準備中は資源を押さえるため、参加者が多いほど遅くなり、障害の影響も広がる
- 分散システム全般の万能解ではない。可用性を優先する場面では、後から補償で戻す方式が選ばれることもある

## まとめ

2PCは「投票してから決定を伝える」という形で原子性を守る代わりに、待ちとロックのコストを払う。使う範囲を見極めることが大切。
