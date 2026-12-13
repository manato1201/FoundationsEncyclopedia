---
name: "git worktreeの基礎"
category: "IT知識"
subcategory: "バージョン管理"
summary: "1つのリポジトリから複数の作業ディレクトリを同時に開く仕組み。ブランチを切り替えずに別ブランチの作業を並行できる。"
operationSteps:
  - label: "作業中のブランチを確認する"
    note: "今のディレクトリで作業を続けたままにする"
  - label: "worktreeを追加する"
    note: "別ディレクトリに別ブランチを展開する"
  - label: "両方で並行して作業する"
    note: "コミット履歴は共有される"
  - label: "同じブランチは二重に開けない"
    note: "1ブランチにつき作業ディレクトリは1つ"
  - label: "終わったらworktreeを削除する"
    note: "ブランチ自体は残る"
visual:
  kind: zones
  question: "2つの作業ディレクトリは、何を共有し何が別?"
  arrows: false
  legend:
    - { key: main, label: "mainの作業", tone: blue, mark: "主" }
    - { key: feat, label: "featureの作業", tone: green, mark: "新" }
    - { key: shared, label: "共有される履歴", tone: violet, mark: "共" }
    - { key: blocked, label: "開けない", tone: pink, mark: "×" }
  zones:
    - { id: dir1, label: "repo/(元の場所)", note: "mainを展開" }
    - { id: gitdir, label: ".git(共有)", note: "履歴・ブランチは1つ" }
    - { id: dir2, label: "repo-wt/(追加)", note: "feature/xを展開" }
  items:
    - { id: wip1, label: "src/app.ts(編集中)" }
    - { id: head1, label: "HEAD→main" }
    - { id: hist1, label: "コミット a1b2" }
    - { id: hist2, label: "コミット c3d4" }
    - { id: refmain, label: "ブランチ main" }
    - { id: reffeat, label: "ブランチ feature/x" }
    - { id: wip2, label: "src/fix.ts(編集中)" }
    - { id: head2, label: "HEAD→feature/x" }
    - { id: dup, label: "mainをもう1つ開く" }
  steps:
    - short: "確認"
      place: { wip1: dir1, head1: dir1, hist1: gitdir, hist2: gitdir, refmain: gitdir, reffeat: null, wip2: null, head2: null, dup: null }
      state: { wip1: main, head1: main, hist1: shared, hist2: shared, refmain: shared }
      zoneFocus: [dir1]
      verdict: "元の場所ではmainで作業中。変更を退避したくない"
    - short: "追加"
      place: { wip2: dir2, head2: dir2, reffeat: gitdir }
      state: { wip2: feat, head2: feat, reffeat: shared }
      zoneFocus: [dir2]
      verdict: "○ git worktree addで別ディレクトリに別ブランチを展開する"
    - short: "並行"
      highlight: [wip1, wip2, hist1, hist2]
      verdict: "両方のディレクトリで同時に編集でき、コミットは中央の共有履歴へ入る"
    - short: "制約"
      place: { dup: dir2 }
      state: { dup: blocked }
      highlight: [dup, head1]
      verdict: "× 同じブランチmainを2つのworktreeで同時に開くことはできない"
    - short: "削除"
      place: { wip2: null, head2: null, dup: null }
      highlight: [reffeat, hist2]
      zoneFocus: [gitdir]
      verdict: "worktree removeで作業場所だけ消え、ブランチと履歴は.gitに残る"
  summary: "履歴は1つを共有し、作業ディレクトリだけを増やすのがworktree。"
tips:
  - "緊急修正が来たらstashせずworktreeを足すと、今の作業をそのまま残せる"
  - "worktreeごとにnode_modules等は別になるので、依存の再取得が必要な場合がある"
  - "消し忘れたworktreeはgit worktree listで確認し、pruneで整理できる"
---

## 概要

`git worktree` は、1つのリポジトリから複数の作業ディレクトリ(ワーキングツリー)を同時に開く仕組み。通常はブランチを切り替えると作業中のファイルが入れ替わるが、worktreeでは別ディレクトリに別ブランチを展開するため、切り替えなしに並行作業できる。コミット履歴やオブジェクトは元の `.git` を共有する。

## 仕組み

```bash
# 別ディレクトリ ../repo-wt に feature/x ブランチを展開する
git worktree add ../repo-wt feature/x

# 新しいブランチを作りながら展開する
git worktree add ../repo-wt -b feature/y

git worktree list        # 一覧
git worktree remove ../repo-wt  # 作業場所だけ削除(ブランチは残る)
```

制約として、同じブランチを2つのworktreeで同時にチェックアウトすることはできない。開こうとすると `fatal: 'main' is already used by worktree at ...` のように止まる。

## つまずきやすい点

- 作業ディレクトリが別なので、`node_modules` のような生成物や未追跡ファイルは共有されない。worktreeごとに依存取得が要る場合がある
- ディレクトリを手で消すと管理情報が残る。`git worktree remove` で消すか、消した後は `git worktree prune` で整理する
- [git stash](/foundations/git-stash-basics) との使い分けは、退避して切り替えるか、場所を増やして並行するか。長時間の並行作業はworktreeが向く

## 操作例

mainで作業中に緊急修正が必要になった場合。

```bash
git worktree add ../repo-hotfix -b hotfix/login origin/main
cd ../repo-hotfix
# 修正してコミット・push
cd ../repo
git worktree remove ../repo-hotfix
```
