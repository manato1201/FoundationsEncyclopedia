---
name: detached HEADの基礎
category: IT知識
subcategory: バージョン管理
summary: HEADがブランチではなくコミットを直接指している状態。過去の確認には便利だが、そのまま積んだコミットはブランチが無いと辿りにくくなる。
operationSteps:
  - label: mainで作業している
    note: HEADはmainを経由して最新コミットを指す
  - label: 過去のコミットをcheckoutする
    note: HEADがコミットを直接指す状態になる
  - label: その場でコミットする
    note: 新しいコミットは作れるが、指すブランチが無い
  - label: mainへ戻る
    note: ブランチの無いコミットは通常の履歴から見えなくなる
  - label: ブランチを作って救出する
    note: switch -cやreflogでコミットへ名前を付ける
visual:
  kind: graph
  question: ブランチを経由しないHEADで積んだコミットは、どこへ行く?
  directed: true
  legend:
    - { key: branch, label: ブランチから辿れる, tone: green, mark: 枝 }
    - { key: current, label: HEADが直接指す, tone: blue, mark: H }
    - { key: orphan, label: ブランチが無い, tone: pink, mark: × }
  nodes:
    - { id: c1, label: c1, x: 10, y: 55 }
    - { id: c2, label: c2, x: 38, y: 55 }
    - { id: c3, label: c3, x: 68, y: 55 }
    - { id: d1, label: d1, x: 68, y: 18, hidden: true }
  edges:
    - { from: c1, to: c2 }
    - { from: c2, to: c3 }
    - { from: c2, to: d1, hidden: true }
  steps:
    - short: main
      nodes: { c1: branch, c2: branch, c3: branch }
      notes: { c3: "HEAD→main" }
      focus: [c3]
      verdict: HEADはmainを経由してc3を指している
    - short: 過去へ
      nodes: { c2: current }
      notes: { c2: "HEAD直接", c3: main }
      focus: [c2]
      verdict: △ git checkout HEAD~1でHEADがc2を直接指す(detached)
    - short: コミット
      nodes: { d1: current, c2: branch }
      edges: { "c2>d1": current }
      notes: { d1: "HEAD直接", c2: "" }
      focus: [d1]
      verdict: コミットd1は作れるが、d1を指すブランチは無い
    - short: mainへ戻る
      nodes: { d1: orphan, c3: branch }
      notes: { d1: "名前なし", c3: "HEAD→main" }
      focus: [c3, d1]
      verdict: × mainへ戻るとd1は通常のlogから辿れなくなる
    - short: 救出
      nodes: { d1: branch }
      edges: { "c2>d1": branch }
      notes: { d1: "rescue" }
      focus: [d1]
      verdict: ○ reflogで見つけてブランチrescueを付けると辿れるようになる
  summary: detached HEADは「見るだけ」なら安全。作業を続けるなら先にブランチを作る。
tips:
  - 過去を見るだけならdetached HEADでよい。修正を始める前にブランチを切ると安全
  - 戻ってしまったコミットはgit reflogでハッシュを探し、ブランチを付けて救出できる
  - git statusにHEAD detachedと出たら、ブランチを経由していない合図である
---

## 概要

通常、HEADはブランチ名を経由してコミットを指す(`HEAD → main → c3`)。`git checkout <コミット>` やタグのcheckoutのように、ブランチでないものを指定すると、HEADがコミットを直接指す **detached HEAD** 状態になる。過去の状態を確認したり、古い版でビルドを試したりする用途には便利である。

## 仕組み

```bash
git checkout HEAD~1        # 1つ前のコミットを直接指す(detached)
git status                 # HEAD detached at ... と表示される
# ここでコミットもできるが、指すブランチが無い
git switch -c rescue       # 今のコミットにブランチを作って作業を続ける
```

detached HEADでもコミットは通常どおり作れる。問題は、そのコミットを指す名前(ブランチやタグ)が無いことである。別のブランチへ移動すると、新しいコミットは `git log` の通常の履歴から辿れなくなる。ただし即座に消えるわけではなく、`git reflog` に移動の記録が残る間はハッシュから見つけて救出できる。

```bash
git reflog                 # HEADの移動履歴からコミットのハッシュを探す
git branch rescue <ハッシュ>  # そのコミットに名前を付ける
```

## つまずきやすい点

- detached HEADで作業してからmainへ戻ると、コミットが見えなくなって「消えた」と感じやすい。reflogで救出できるうちにブランチを付ける
- サブモジュールやCIのcheckoutでもdetached HEADになることがある。その場でコミットして通常のpushをしようとして失敗する典型例である(宛先ブランチを明示すればpush自体はできる)
- [git reflog](/foundations/git-reflog-basics)の記録は無期限ではない。長く残したい作業はブランチ名で保持する

## よくある誤解

「detached HEADは壊れた状態」ではない。過去を安全に見るための通常の状態であり、危険なのは名前の無いまま新しいコミットを積んで移動することだけである。

## まとめ

見るだけならdetached HEAD、続けるなら先に `git switch -c` でブランチを作る。戻ってしまった場合はreflogから救出する。
