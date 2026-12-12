---
name: git cherry-pickの基礎
category: IT知識
subcategory: バージョン管理
summary: 別のブランチにある特定のコミットだけを、いまのブランチにコピーして取り込む。
claim: "cherry-pickは、必要なコミットだけを、別のブランチへ持ってくる。"
operationSteps:
  - label: 取り込みたいコミットを探す
    note: "git log で、別のブランチにあるコミットのIDを調べる"
  - label: 取り込み先のブランチに移る
    note: "git switch でブランチを切り替える"
  - label: cherry-pick を実行する
    note: "git cherry-pick コミットID で、そのコミットの変更を、新しいコミットとして追加する"
  - label: 競合を解決する
    note: 変更が重なっていると競合する。解決して、続行する(git cherry-pick --continue)
  - label: 結果を確認する
    note: 内容は同じでも、コミットIDは別物になる。履歴で確認する
quiz:
  - question: "cherry-pickしたコミットのIDについて正しいものはどれか"
    choices:
      - "元のコミットと同じIDになる"
      - "内容は同じでも、新しいコミットIDになる"
      - "IDは作られない"
    answer: 1
    explanation: "変更をコピーして新しいコミットを作るため、IDは元と別になる。"
visual:
  kind: graph
  directed: true
  question: 修正コミットだけを、releaseブランチへどう持っていく?
  legend:
    - key: feature
      label: feature側
      tone: amber
      mark: F
    - key: release
      label: release側
      tone: blue
      mark: R
    - key: copied
      label: コピーされた修正
      tone: green
      mark: ✓
    - key: conflict
      label: 競合中
      tone: pink
      mark: '!'
  nodes:
    - id: base
      label: 共通
      x: 10
      'y': 50
    - id: fa
      label: 機能A
      x: 38
      'y': 24
    - id: fix
      label: 修正
      x: 64
      'y': 24
    - id: fb
      label: 機能B
      x: 88
      'y': 24
    - id: r1
      label: v1.0
      x: 38
      'y': 76
    - id: r2
      label: 保守
      x: 64
      'y': 76
    - id: copy
      label: 修正'
      x: 88
      'y': 76
      hidden: true
  edges:
    - from: base
      to: fa
    - from: fa
      to: fix
    - from: fix
      to: fb
    - from: base
      to: r1
    - from: r1
      to: r2
    - from: r2
      to: copy
      hidden: true
  steps:
    - short: 探す
      nodes:
        base: release
        fa: feature
        fix: feature
        fb: feature
        r1: release
        r2: release
      notes:
        fix: a1b2c3d
      focus:
        - fix
      verdict: git logで、feature側の「修正」コミットa1b2c3dを見つける。機能A・Bは要らない
    - short: 移る
      focus:
        - r2
      notes:
        r2: いまここ(release)
      verdict: git switch releaseで取り込み先へ移る
    - short: 実行
      focus:
        - fix
        - r2
      verdict: git cherry-pick a1b2c3dを実行する。変更が重なれば競合で止まり、コミットはまだ作られない
    - short: 競合解決
      nodes:
        r2: conflict
      focus:
        - r2
      verdict: △ 競合を直してgit cherry-pick --continueすると、その時点で新しいコミットが作られる
    - short: 確認
      nodes:
        r2: release
        copy: copied
      edges:
        r2>copy: copied
      notes:
        copy: 9f8e7d6(新ID)
      focus:
        - copy
        - fix
      verdict: ○ 修正だけがreleaseの先端に付いた。内容は同じでもIDはa1b2c3dと9f8e7d6で別物
  summary: mergeはブランチ全体、cherry-pickは選んだコミットだけをコピーする。多用すると追跡が難しくなる。
tips:
  - 取り込む前に、その修正が前のコミットに依存していないかgit showで確かめると競合を減らせる。
  - 後でmergeする予定のブランチ同士では、同じ変更が二重に見えるのでcherry-pickを控えるとよい。
  - 中止したくなったらgit cherry-pick --abortで、始める前の状態に戻れることを覚えておくとよい。
---

## 概要

**git cherry-pick**は、別のブランチにある特定のコミットの変更を、いまのブランチに新しいコミットとして取り込む。ブランチ全体を取り込む `merge` と違い、必要なコミットだけを選べる。たとえば、リリース用のブランチに、バグ修正のコミットだけを入れたいときに使う。

## 基礎文法

| コマンド | 意味 |
| --- | --- |
| `git cherry-pick ID` | 指定したコミットを取り込む |
| `git cherry-pick A..B` | 範囲を指定して、複数のコミットを取り込む |
| `git cherry-pick --continue` | 競合を解決したあとで続行する |
| `git cherry-pick --abort` | 取り込みを中止して、元に戻す |

## つまずきやすい点

- 内容は同じでも、コミットIDは別になる。のちにブランチを`merge`すると、同じ変更が二重に見える場合がある
- 前のコミットに依存する変更だけを取り込むと、競合したり、動かなかったりする。必要なコミットを揃える
- 多用すると、どのブランチに何が入っているか追いにくくなる。通常の統合は、merge や rebase を使う

## 実装例(コード)

```bash
git log feature --oneline          # 取り込みたいコミットのIDを調べる
git switch release
git cherry-pick a1b2c3d            # そのコミットの変更だけを取り込む
```
