---
name: Raft合意アルゴリズムの基礎
category: IT知識
subcategory: データベース
summary: リーダーを選挙で選び、操作ログを過半数へ複製してから確定することで、障害があっても全員の記録をそろえる。
operationSteps:
  - label: 候補者が投票を求める
    note: リーダーからの連絡が途絶えたサーバーが候補者になり、投票を依頼する
  - label: 過半数の票でリーダーになる
    note: 3台なら2票で当選。任期ごとにリーダーは最大1人
  - label: ログを複製する
    note: リーダーが受けた書き込みを、操作ログとしてフォロワーへ送る
  - label: 過半数の保存で確定する
    note: リーダーを含む過半数が保存したら、その操作は確定としてよい
  - label: 全員へ適用する
    note: 確定情報が伝わったサーバーから順に実行し、状態をそろえる
visual:
  kind: sequence
  question: 1台落ちても記録が食い違わないのは、なぜ?
  legend:
    - { key: elect, label: 選挙, tone: amber }
    - { key: replicate, label: ログ複製, tone: blue }
    - { key: commit, label: 確定・適用, tone: green }
  actors:
    - { id: s1, label: サーバー1 }
    - { id: s2, label: サーバー2 }
    - { id: s3, label: サーバー3 }
  messages:
    - { id: voteReq2, from: s1, to: s2, label: "投票してほしい", key: elect }
    - { id: voteReq3, from: s1, to: s3, label: "投票してほしい", key: elect }
    - { id: vote2, from: s2, to: s1, label: "投票する", key: elect }
    - { id: append2, from: s1, to: s2, label: "ログ: 在庫=9", key: replicate }
    - { id: append3, from: s1, to: s3, label: "ログ: 在庫=9", key: replicate }
    - { id: ack2, from: s2, to: s1, label: "保存した", key: replicate }
    - { id: apply, from: s1, to: s1, label: "確定して適用", note: "過半数が保存済み", key: commit }
  steps:
    - short: 投票を求める
      send: [voteReq2, voteReq3]
      state: { s1: elect }
      verdict: リーダーがいないと気づいたサーバーが候補者になる
    - short: リーダー当選
      send: [vote2]
      state: { s1: elect, s2: elect }
      callout: { value: "2票/3台", label: 過半数 }
      verdict: 自分の票と合わせて過半数。サーバー1がリーダーになる
    - short: ログ複製
      send: [append2, append3]
      state: { s1: replicate, s2: replicate, s3: replicate }
      verdict: 書き込みは操作ログとして全フォロワーへ送られる
    - short: 過半数で確定
      send: [ack2]
      callout: { value: "2台が保存", label: 過半数に到達 }
      verdict: リーダーとサーバー2で過半数。3台目を待たず確定できる
    - short: 適用
      send: [apply]
      state: { s1: commit }
      verdict: ○ リーダーがまず適用し、確定情報は次の複製やハートビートでフォロワーへ伝わって各自が適用する。確定済み操作は次に誰がリーダーになっても失われない
  summary: 選挙でリーダーを1人に絞り、ログを過半数へ複製してから確定する。
tips:
  - 過半数が必要なため、3台なら1台、5台なら2台までの障害に耐えられる
  - 偶数台にしても耐障害数は増えにくい。台数は奇数が基本と覚えるとよい
  - ネットワーク分断時は少数派側が書き込めなくなる。一貫性優先の設計だと理解する
---

## 概要

Raftは、複数サーバーで同じ操作ログを保持し、障害があっても記録を食い違わせないための合意アルゴリズム。分散DBや設定管理システムの内部で広く使われる。

## 仕組み

- サーバーはリーダー、フォロワー、候補者のいずれかの役割を持つ。書き込みはリーダーだけが受ける
- リーダーからの連絡が途絶えると選挙が始まり、過半数の票を得た候補者が新しいリーダーになる
- リーダーは操作をログとしてフォロワーへ複製し、過半数が保存した時点で確定(コミット)する
- 確定した操作は、確定情報が伝わったサーバーから同じ順序で適用するため、最終的に全員の状態がそろう

```python
nodes = 3
saved = 2  # リーダーとフォロワー1台が保存済み
print(saved > nodes // 2)  # True: 過半数なので確定できる
```

## つまずきやすい点

- 「全員が保存したら確定」ではない。過半数で十分だからこそ、1台落ちても進める
- 過半数同士は必ず重なるため、確定済みログを持つサーバーが次の選挙にも必ず含まれる。これが安全性の要
- 分断された少数派はリーダーを選べず書き込めない。可用性より一貫性を優先する性質

## まとめ

Raftは「リーダーは1人」「確定は過半数」という2つの規則で、障害時もログの一貫性を守る。分散システムの合意の入門として押さえたい形。
