---
name: git sparse-checkoutの基礎(必要なフォルダだけ展開)
category: IT知識
subcategory: バージョン管理
summary: 大きなリポジトリのうち必要なディレクトリだけを作業ツリーに展開する仕組み。履歴は共有したまま手元のファイル数を減らせる。
operationSteps:
  - label: 展開せずにcloneする
    note: --no-checkoutで取得だけして展開しない
  - label: coneモードで初期化する
    note: ディレクトリ単位で選ぶ方式にする
  - label: 必要なフォルダを指定する
    note: sparse-checkout setで対象を決める
  - label: checkoutして確認する
    note: 指定外のフォルダは展開されない
  - label: 対象を変える・戻す
    note: setの再実行やdisableで切り替える
visual:
  kind: tree
  mode: tree
  question: リポジトリ全体のうち、どのフォルダが手元に展開される?
  legend:
    - { key: included, label: 展開される, tone: green, mark: 有 }
    - { key: excluded, label: 展開されない, tone: gray, mark: 無 }
  valueLabel: 状態
  items:
    - { id: root, label: repo/(ルート), note: ルートのファイルは常に展開 }
    - { id: apps, label: apps/, parent: root }
    - { id: web, label: apps/web/, parent: apps }
    - { id: api, label: apps/api/, parent: apps }
    - { id: docs, label: docs/, parent: root }
  steps:
    - short: clone
      state: { root: excluded, apps: excluded, web: excluded, api: excluded, docs: excluded }
      values: { root: 取得済み・未展開, web: 未展開, api: 未展開, docs: 未展開 }
      focus: [root]
      verdict: --no-checkoutでcloneすると取得はするが、作業ツリーにはまだ展開されない
    - short: 初期化
      focus: [apps]
      verdict: sparse-checkout init --coneでディレクトリ単位の選択にする
    - short: 指定
      state: { root: included, apps: included, web: included, api: excluded, docs: excluded }
      values: { root: 直下は対象, apps: 直下は対象, web: 指定, api: 指定外, docs: 指定外 }
      focus: [web]
      verdict: sparse-checkout set apps/webで必要なフォルダだけ指定する
    - short: 展開
      enabled: { api: false, docs: false }
      values: { root: 展開済み, apps: 直下のみ展開, web: 展開済み, api: 手元に無い, docs: 手元に無い }
      focus: [web, root]
      verdict: ○ checkoutするとルート・apps直下・apps/webが展開され、apps/apiとdocsは展開されない
    - short: 戻す
      enabled: { api: true, docs: true }
      state: { api: included, docs: included }
      values: { apps: 展開済み, api: 展開済み, docs: 展開済み }
      verdict: sparse-checkout disableで全体の展開に戻せる
  summary: 履歴はそのまま、作業ツリーの展開範囲だけを絞るのがsparse-checkout。
tips:
  - coneモードではルートや親階層の直下のファイルも対象になる点に注意する
  - 指定中のフォルダはgit sparse-checkout listでいつでも確認できる
  - 展開されていないファイルも履歴にはある。setで対象を広げれば現れる
---

## 概要

`git sparse-checkout` は、リポジトリのうち指定したディレクトリだけを作業ツリーに展開する仕組みである。モノレポのように1つのリポジトリが大きく、自分が触る部分が一部だけの場合に、手元のファイル数やエディタの索引対象を減らせる。履歴そのものは通常どおり共有される。

## 仕組み

```bash
git clone --no-checkout <URL> repo   # 取得だけして、まだ展開しない(取得量自体は減らない)
cd repo
git sparse-checkout init --cone      # ディレクトリ単位で選ぶconeモード
git sparse-checkout set apps/web     # 展開するフォルダを指定
git checkout main                    # ルート・apps直下・apps/webが展開される(mainがある前提)
git sparse-checkout list             # 指定中のフォルダを確認
git sparse-checkout disable          # 全体を展開する通常状態に戻す
```

coneモードでは、指定したディレクトリ以下に加え、ルート直下と親階層の各ディレクトリ直下のファイルも展開対象になる(例: apps/web指定でもapps直下のファイルは展開される)。指定外のフォルダは作業ツリーに現れないが、削除されたわけではなく、対象を広げればいつでも展開できる。

## つまずきやすい点

- 展開されていないフォルダのファイルは、エディタの検索やビルドからも見えない。「ファイルが無い」と慌てる前に `git sparse-checkout list` を確認する
- 対象を変えるたびに作業ツリーが更新される。未コミットの変更がある状態での切り替えは、競合を避けるため慎重に行う
- clone時の取得量自体も減らしたい場合は、部分クローン(`--filter=blob:none` など)と組み合わせる。sparse-checkout単体は展開範囲の制御である

## よくある誤解

「sparse-checkoutはリポジトリを分割する」わけではない。履歴もブランチも1つのままで、各自の手元で見える範囲だけが違う。

## まとめ

大きなリポジトリでは、必要なフォルダだけを `set` して展開する。戻すときは `disable`、確認は `list` である。
