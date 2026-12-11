---
name: "git reflogで失った作業を取り戻す"
category: IT知識
subcategory: "バージョン管理"
summary: "HEADがどこを指してきたかの履歴(reflog)を見れば、resetなどで消えたコミットを探して戻せる。"
claim: "reflogは、HEADの移動の記録。消えたように見えるコミットを探せる。"
operationSteps:
  - label: "コミットが見えなくなる"
    note: "reset --hard やブランチの削除などで、コミットが履歴から消えたように見える"
  - label: "reflogを表示する"
    note: "`git reflog` で、HEADがこれまでに指した場所の履歴を見る"
  - label: "戻りたい時点を探す"
    note: "各行のコミットIDと操作の内容から、戻りたい時点を見つける"
  - label: "そのコミットへ戻る"
    note: "`git reset --hard ID` や、`git switch -c 新ブランチ ID` で、その状態を取り戻す"
  - label: "早めに行う"
    note: "reflogの記録は、一定期間が過ぎると整理される。気づいたら、早めに戻す"
quiz:
  - question: "reflogに記録されるものはどれか"
    choices:
      - "HEADが指してきた場所の履歴"
      - "リモートのすべてのブランチ"
      - "コミットしていない変更"
    answer: 0
    explanation: "コミットしていない変更は、reflogには残らない。"
visual:
  kind: graph
  directed: true
  question: resetで消えたコミットは、どこから探す?
  legend:
    - key: alive
      label: 履歴にある
      tone: blue
      mark: C
    - key: lost
      label: 見えなくなった
      tone: pink
      mark: '?'
    - key: recovered
      label: 取り戻した
      tone: green
      mark: ✓
  nodes:
    - id: c1
      label: 初期
      x: 14
      'y': 50
    - id: c2
      label: 土台
      x: 40
      'y': 50
    - id: c3
      label: 機能A
      x: 66
      'y': 50
    - id: c4
      label: 機能B
      x: 90
      'y': 50
      hidden: true
  edges:
    - from: c1
      to: c2
    - from: c2
      to: c3
    - from: c3
      to: c4
      hidden: true
  steps:
    - short: 消える
      nodes:
        c1: alive
        c2: alive
        c3: lost
      notes:
        c2: HEADはここ(reset後)
        c3: a1b2c3d
      focus:
        - c3
      verdict: reset --hardでHEADが「土台」に戻り、「機能A」が履歴から見えなくなる
    - short: reflog表示
      notes:
        c3: 'HEAD@{2}: commit: 機能Aを追加'
      focus:
        - c2
        - c3
      verdict: git reflogに、HEADが「機能A」を指していた記録が残っている
    - short: 探す
      focus:
        - c3
      verdict: 各行のIDと操作内容から、戻りたいa1b2c3dを見つける
    - short: 戻る
      nodes:
        c3: recovered
        c4: recovered
      edges:
        c3>c4: recovered
      notes:
        c3: recoveredブランチ
        c4: 作業を再開
      focus:
        - c3
      verdict: ○ git switch -c recovered a1b2c3dで、その状態から作業を取り戻せる
    - short: 早めに
      focus:
        - c3
      verdict: △ reflogは一定期間で整理される。気づいたら早めに戻す
  summary: reflogはHEADの移動記録。コミット済みなら消えたように見えても探せるが、未コミットの変更は残らない。
tips:
  - 戻す前にgit switch -cで別ブランチを作ると、いまの状態を壊さずに中身を確かめられる。
  - reflogは自分のローカルだけの記録なので、他人の環境やクローン直後には無いことを覚えておくとよい。
  - 未コミットの変更はreflogにも残らないため、区切りごとに小さくコミットしておくとよい。
---

## 概要

gitは、ブランチを巻き戻したあとも、コミットのデータをしばらく残している。そこへたどり着くための手がかりが**reflog**で、HEADが指した場所の履歴を、ローカルに記録している。操作を誤って消してしまったコミットを、取り戻すのに使う。

## 基礎文法

| コマンド | 意味 |
| --- | --- |
| git reflog | HEADの移動の履歴を表示する |
| git reset --hard ID | 指定したコミットへ戻す(作業ツリーも変わる) |
| git switch -c 名前 ID | そのコミットから、新しいブランチを作る |

## つまずきやすい点

- reflogは、自分のローカルのリポジトリだけの記録。他人のリポジトリや、クローン直後の状態にはない
- 記録は永久ではない。長い時間が経つと、整理されて、戻せなくなる
- コミットしていない変更は、reflogにも残らない。こまめにコミットしておく

## 実装例(コード)

```bash
git reflog
# 例: a1b2c3d HEAD@{2}: commit: 機能Aを追加
git switch -c recovered a1b2c3d
```
