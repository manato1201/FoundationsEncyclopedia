---
name: git rebase -iの基礎(squash・reword・並べ替え)
category: IT知識
subcategory: バージョン管理
summary: 対話的rebaseで直近のコミット列を編集する操作。細かいwipコミットを1つにまとめたり、メッセージを直したりできる。
operationSteps:
  - label: まとめたい範囲を確認する
    note: git logでwipコミットの並びを見る
  - label: rebase -iでtodoリストを開く
    note: HEAD~3のように範囲を指定する
  - label: pickをsquashなどに書き換える
    note: 2行目以降をsquashにすると直前へ吸収される
  - label: 保存して実行する
    note: コミットが作り直され、ハッシュが変わる
  - label: 履歴を確認して共有する
    note: push済みならforce-with-leaseが要る
visual:
  kind: graph
  question: wipが3つ並んだ履歴は、squashでどう1つになる?
  directed: true
  legend:
    - { key: wip, label: 作業用コミット, tone: amber, mark: w }
    - { key: squashed, label: まとめ直したコミット, tone: green, mark: S }
    - { key: old, label: 置き換えられた旧コミット, tone: gray, mark: 旧 }
  nodes:
    - { id: base, label: base, x: 8, y: 55 }
    - { id: w1, label: wip1, x: 32, y: 55 }
    - { id: w2, label: wip2, x: 56, y: 55 }
    - { id: w3, label: wip3, x: 80, y: 55 }
    - { id: s1, label: 機能A, x: 56, y: 16, hidden: true }
  edges:
    - { from: base, to: w1 }
    - { from: w1, to: w2 }
    - { from: w2, to: w3 }
    - { from: base, to: s1, hidden: true }
  steps:
    - short: 確認
      nodes: { w1: wip, w2: wip, w3: wip }
      notes: { w1: "途中保存", w2: "typo修正", w3: "テスト追加" }
      focus: [w1, w2, w3]
      verdict: 作業用の細かいコミットが3つ並んでいる
    - short: todoを開く
      notes: { w1: pick, w2: squash, w3: squash }
      focus: [w2, w3]
      verdict: git rebase -i HEAD~3で各行の命令を書き換える
    - short: 命令を決める
      notes: { w1: "pick 機能A", w2: "squash", w3: "squash" }
      verdict: squashは「直前のコミットへ吸収せよ」という指定である
    - short: 実行
      nodes: { s1: squashed, w1: old, w2: old, w3: old }
      edges: { "base>s1": squashed }
      notes: { s1: "変更は全部入り", w1: "", w2: "", w3: "" }
      focus: [s1]
      verdict: ○ 3つの変更を含む新しいコミットが1つ作られ、ハッシュは変わる
    - short: 共有
      notes: { s1: "feature→ここ" }
      focus: [s1]
      verdict: △ push済みの履歴を書き換えたら--force-with-leaseで上書きする
  summary: rebase -iはコミット列の編集。共有済みの履歴では全員の合意が前提になる。
tips:
  - squashは直前への吸収、fixupはメッセージも捨てる吸収、rewordは文面だけの修正
  - 行を入れ替えると適用順が変わる。依存する変更同士ではコンフリクトしやすい
  - 実行中(コンフリクト時など)に迷ったらgit rebase --abortで開始前の状態へ戻せる
---

## 概要

`git rebase -i`(対話的rebase)は、直近のコミット列を一覧(todoリスト)として開き、1行ずつ「どう扱うか」を編集してから履歴を作り直す操作である。作業途中の細かいコミット(wip)を提出前に1つへまとめる用途が代表的である。[rebaseとmergeの違い](/foundations/git-rebase-vs-merge)がブランチ同士の統合の話であるのに対し、こちらは自分のコミット列の整形である。

## 仕組み

```bash
git log --oneline -3        # まとめたい範囲を確認
git rebase -i HEAD~3        # 直近3コミットのtodoリストが開く(親コミットがある前提。先頭まで含めるなら git rebase -i --root)
```

開いたリストの行頭の命令を書き換えて保存する。

```text
pick a1b2c3 機能Aを追加
squash d4e5f6 typo修正
squash 7890ab テスト追加
```

- `pick`: そのまま使う
- `squash`: 直前のコミットへ吸収し、メッセージを編集する
- `fixup`: 直前へ吸収し、自分のメッセージは捨てる
- `reword`: 変更はそのままでメッセージだけ直す
- `drop`: そのコミットを捨てる
- 行の並べ替えで適用順も変えられる

実行すると、変更内容を含む新しいコミットが作り直されるため、ハッシュは変わる。途中でコンフリクトしたら解消して `git rebase --continue`、やめたくなったら `git rebase --abort` で開始前に戻る。

## つまずきやすい点

- すでにpushして他の人が取り込んだ履歴を書き換えると、相手の履歴と食い違う。共有ブランチでは原則行わない
- push済みの自分のブランチを書き換えた場合は `git push --force-with-lease` が必要になる。素の `--force` より、他人の更新を上書きしにくい
- squashでまとめたコミットのメッセージは、編集画面で書き直さないと元の文面が全部並んだものになる

## よくある誤解

「squashすると変更が消える」わけではない。変更は吸収先のコミットに全部入り、消えるのは中間のコミットという区切りだけである。

## まとめ

rebase -iは提出前の履歴整形のための道具。範囲を確認し、命令を書き換え、共有済みかどうかでpush方法を使い分ける。
