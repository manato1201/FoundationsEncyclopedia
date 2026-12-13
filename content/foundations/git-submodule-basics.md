---
name: "git submoduleの基礎"
category: "IT知識"
subcategory: "バージョン管理"
summary: "別のリポジトリを、特定のコミットに固定したまま自分のリポジトリの中に取り込む仕組み。取り込み先の更新は明示的に進める。"
operationSteps:
  - label: "サブモジュールを追加する"
    note: ".gitmodulesにURLとパスが記録される"
  - label: "固定されたコミットを確認する"
    note: "親はコミットIDだけを記録する"
  - label: "clone時に初期化する"
    note: "既定では中身が空のままになる"
  - label: "更新はコミットを進めて記録する"
    note: "親側で新しいIDをコミットする"
  - label: "中での変更は別にpushする"
    note: "親と子のpushは独立している"
visual:
  kind: graph
  directed: true
  question: "親リポジトリは、子リポジトリの何を記録する?"
  legend:
    - { key: pinned, label: "固定されたコミット", tone: blue, mark: "固" }
    - { key: moved, label: "更新後", tone: green, mark: "新" }
    - { key: push, label: "別々のpush", tone: violet, mark: "送" }
  nodes:
    - { id: parent, label: "親 app", x: 18, y: 24 }
    - { id: sub, label: "子 vendor/lib", x: 18, y: 78 }
    - { id: premote, label: "親のリモート", x: 82, y: 24, hidden: true }
    - { id: sremote, label: "子のリモート", x: 82, y: 78, hidden: true }
  edges:
    - { from: parent, to: sub, label: "IDを記録" }
    - { id: ppush, from: parent, to: premote, label: "push", hidden: true }
    - { id: spush, from: sub, to: sremote, label: "push", hidden: true }
  steps:
    - short: "追加"
      notes: { sub: ".gitmodulesにURLとパス" }
      focus: [parent, sub]
      verdict: "git submodule addで子リポジトリを取り込む"
    - short: "固定"
      nodes: { sub: pinned }
      edges: { "parent>sub": pinned }
      notes: { sub: "コミット abc1234" }
      focus: [sub]
      verdict: "○ 親が記録するのは子のコミットID。ブランチ名ではない"
    - short: "clone"
      notes: { sub: "初期化前は中身が空" }
      focus: [sub]
      verdict: "△ clone直後は中身が空。--recurse-submodulesか初期化が要る"
    - short: "更新"
      nodes: { sub: moved }
      edges: { "parent>sub": moved }
      notes: { sub: "コミット def5678" }
      focus: [sub]
      verdict: "子を進めたら、親側で新しいコミットIDを記録してコミットする"
    - short: "push"
      nodes: { premote: push, sremote: push }
      edges: { ppush: push, spush: push }
      notes: { parent: "親をpush", sub: "子も別にpush" }
      focus: [parent, sub, premote, sremote]
      verdict: "× 子の中でコミットしても親のpushには含まれない。矢印は2本別々"
  summary: "親は子のコミットIDだけを固定して記録し、更新は明示的に進める。"
tips:
  - "clone手順には--recurse-submodulesを明記すると、空ディレクトリでの混乱を防げる"
  - "子の中で作業したら、先に子をpushしてから親の記録を更新する順序を守る"
  - "単にライブラリを使いたいだけなら、パッケージマネージャの方が扱いやすい場合が多い"
---

## 概要

`git submodule` は、別のGitリポジトリを自分のリポジトリの中のディレクトリとして取り込む仕組み。親リポジトリが記録するのは、子のファイルそのものではなく「子のどのコミットを使うか」というコミットIDと、`.gitmodules` に書かれたURL・パスである。

## 仕組み

```bash
git submodule add https://example.com/lib.git vendor/lib
git status
# .gitmodules と vendor/lib が追加される

git clone --recurse-submodules <親リポジトリ>   # 子も一緒に取得
git submodule update --init                     # clone後に初期化する場合
```

親のツリーでは、サブモジュールのパスはモード `160000` の特殊なエントリ(gitlink)として、子のコミットIDを指す形で記録される。

## つまずきやすい点

- 通常の `git clone` ではサブモジュールの中身は空のままになる。初期化手順をREADMEなどに明記する
- 子の中でコミットしても、親の記録は自動で進まない。親側で新しいコミットIDをコミットして初めて更新が共有される
- 子のコミットをpushせずに親だけpushすると、他の人がそのコミットを取得できなくなる。子→親の順にpushする
- 依存ライブラリの取得だけが目的なら、パッケージマネージャの方が版管理や更新が扱いやすいことが多い

## 操作例

子を追跡先ブランチの最新に進める例(サブモジュール内は通常detached HEADのため、pullではなく親側から進める)。

```bash
git submodule update --remote vendor/lib
git add vendor/lib
git commit -m "chore: update lib submodule"
```
