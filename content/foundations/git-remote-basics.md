---
name: "リモートリポジトリの基礎(clone・fetch・pull・push)"
category: IT知識
subcategory: "バージョン管理"
summary: "GitHubなどにあるリポジトリ(リモート)と、手元のリポジトリの間で、履歴を受け取る・送る操作。"
claim: "fetch は受け取るだけ、pull は受け取って統合する、push は送る。"
operationSteps:
  - label: "cloneで手元に複製する"
    note: "`git clone URL` は、リモートの履歴をすべて受け取り、`origin` という名前で、接続先を記録する"
  - label: "手元でコミットを重ねる"
    note: "コミットは、まず手元のリポジトリにだけ増える。リモートには、まだ届いていない"
  - label: "fetchで更新を確認する"
    note: "`git fetch` は、リモートの新しいコミットを受け取るが、手元のブランチは動かさない"
  - label: "pullで取り込む"
    note: "`git pull` は、fetch に続けて、手元のブランチに統合する。統合方法(merge / rebase)は設定で決まり、未設定で分岐していると止まることがある"
  - label: "pushで手元の履歴を送る"
    note: "`git push` で、手元のコミットをリモートへ送る。リモートに新しい更新があると、拒否される"
quiz:
  - question: "git fetch の説明として正しいものはどれか"
    choices:
      - "リモートの更新を受け取り、自動で手元に統合する"
      - "手元のコミットをリモートに送る"
      - "リモートの更新を受け取るが、手元のブランチは変えない"
    answer: 2
    explanation: "統合まで行うのは pull。fetch は受け取るだけなので、内容を確認してから取り込める。"
visual:
  kind: zones
  arrows: false
  question: fetchとpullとpushで、コミットはどう動く?
  legend:
    - key: shared
      label: 共有済み
      tone: green
      mark: ✓
    - key: localonly
      label: 手元だけ
      tone: amber
      mark: L
    - key: remoteonly
      label: リモートだけ
      tone: violet
      mark: R
    - key: record
      label: 確認時点の記録
      tone: gray
      mark: 記
  zones:
    - id: remote
      label: リモート(origin)
      note: GitHubなどの共有用
    - id: record
      label: origin/mainの記録
      note: 最後に確認した状態
    - id: local
      label: 手元のmain
      note: 自分のリポジトリ
  items:
    - id: base
      label: 共通の履歴
    - id: mine
      label: 自分の新コミット
    - id: theirs
      label: 相手の新コミット
  steps:
    - short: clone
      place:
        base: local
        mine: null
        theirs: null
      state:
        base: shared
      zoneFocus:
        - remote
        - local
      verdict: cloneで履歴を複製して受け取る(リモートにも残る)。接続先がoriginとして記録される
    - short: 手元で積む
      place:
        mine: local
      state:
        mine: localonly
      highlight:
        - mine
      verdict: コミットはまず手元だけに増える。リモートにはまだ届いていない
    - short: fetch
      place:
        theirs: record
      state:
        theirs: record
      highlight:
        - theirs
      zoneFocus:
        - record
      verdict: fetchは相手の更新を受け取るが、手元のmainは動かない。記録だけが進む
    - short: pull
      place:
        theirs: local
      state:
        theirs: shared
      highlight:
        - theirs
      zoneFocus:
        - local
      verdict: pullはfetchに続けて統合するので、相手のコミットが手元のmainにも入る(origin/mainの記録も残る)
    - short: push
      place:
        mine: remote
      state:
        mine: shared
      highlight:
        - mine
      zoneFocus:
        - remote
      verdict: ○ pushで自分のコミットがリモートへ複製され、共有される(手元にも残る)
  summary: fetchは受け取るだけ、pullは受け取って統合、pushは送る。コミットは移動ではなく複製され、元の場所にも残る。図は注目している場所を示す。
tips:
  - pushがrejectedになったら、先にfetchしてmain..origin/mainで相手の更新を確かめてから統合するとよい。
  - force pushが必要な場面では--force-with-leaseを選び、他人の更新を消さないようにするとよい。
  - pullの統合方法は設定で変わるので、git config pull.rebaseで自分の設定を確かめておくとよい。
---

## 概要

Gitは、各自の手元に履歴の完全なコピーを持つ分散型のしくみ。チームで共有するときは、GitHubなどに置いた共有用のリポジトリを**リモート**と呼び、手元のリポジトリとの間で履歴をやり取りする。リモートの標準的な名前は`origin`。

## 基礎文法

| コマンド | 向き | 手元のブランチへの影響 |
| --- | --- | --- |
| git clone URL | リモート → 手元 | 新しいリポジトリを作る |
| git fetch | リモート → 手元 | 変えない(`origin/main`などの記録だけ更新) |
| git pull | リモート → 手元 | 取り込んで進める |
| git push | 手元 → リモート | 変えない(リモートが進む) |

- `git remote -v`で、登録されているリモートとURLを確認できる
- `git push -u origin main`の`-u`は、手元の`main`の送り先(上流)を`origin/main`と記録する。次回から`git push`だけで済む
- 統合の方法は[rebaseとmergeの違い](/foundations/git-rebase-vs-merge)、衝突したときは[マージコンフリクトの解決](/foundations/git-conflict-resolution)を参照

## つまずきやすい点

- `push`が「rejected」で断られるのは、リモートに自分の知らないコミットがあるため。先に`fetch`か`pull`で取り込んで、統合してから送り直す
- `git push --force`は、リモートの履歴を上書きする。共有しているブランチに使うと、ほかの人の作業を消すことがある。使うなら`--force-with-lease`を選ぶ
- `origin/main`は、「最後に確認したときのリモートの状態」で、リアルタイムではない。最新を見るには`fetch`が必要
- `pull`の動作(merge か rebase か)は設定で変わる。意図しない統合を避けるため、設定を確認しておく

## 実装例(コード)

```bash
git remote add origin https://github.com/example/demo.git
git remote -v                  # origin の URL を確認
git push -u origin main        # 初回: 送り先を記録して送る

git fetch                      # 更新を受け取る(手元のブランチは動かない)
git log --oneline main..origin/main   # リモートにだけあるコミットを見る
git pull                       # 取り込んで統合する
```
