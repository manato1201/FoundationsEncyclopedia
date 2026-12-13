---
name: "Git LFSの基礎"
category: "IT知識"
subcategory: "バージョン管理"
summary: "大きなバイナリファイルをGit本体の履歴に入れず、ポインタファイルだけを置いて実体を別ストレージで管理する拡張。"
operationSteps:
  - label: "大きなファイルの問題を確認する"
    note: "履歴に残り続け、cloneが重くなる"
  - label: "LFSの対象パターンを決める"
    note: "拡張子単位で.gitattributesに書く"
  - label: "コミットするとポインタが入る"
    note: "リポジトリには小さな参照だけ残る"
  - label: "実体はLFSストレージへ送られる"
    note: "push時に別経路で転送される"
  - label: "取得時は実体が展開される"
    note: "手元では通常のファイルとして見える"
visual:
  kind: zones
  question: "48MBの画像ファイルは、どこに何が保存される?"
  approx: "サイズは例"
  legend:
    - { key: real, label: "実体(大)", tone: pink, mark: "実" }
    - { key: pointer, label: "ポインタ(小)", tone: blue, mark: "指" }
    - { key: done, label: "展開済み", tone: green, mark: "○" }
    - { key: rule, label: "対象の指定", tone: amber, mark: "規" }
  zones:
    - { id: work, label: "作業ツリー", note: "手元のファイル" }
    - { id: repo, label: "Gitリポジトリ", note: "履歴に入るもの" }
    - { id: lfs, label: "LFSストレージ", note: "実体の置き場" }
  items:
    - { id: tex, label: "texture.png 実体 48MB" }
    - { id: ptr, label: "ポインタ 数行(oid=…)" }
    - { id: attr, label: "*.png→LFS の指定" }
    - { id: code, label: "main.py 2KB" }
  steps:
    - short: "問題"
      place: { tex: work, code: work, ptr: null, attr: null }
      state: { tex: real, ptr: pointer, attr: rule }
      zoneFocus: [work]
      callout: { value: "48MB", label: "履歴に残り続ける" }
      verdict: "大きなバイナリをそのまま履歴に入れると、消しても履歴に残り続ける"
    - short: "対象を決める"
      place: { attr: work }
      highlight: [tex, attr]
      verdict: "*.pngなどをLFS対象として.gitattributesに記録する"
    - short: "コミット"
      place: { ptr: repo, attr: repo, code: repo }
      zoneFocus: [repo]
      callout: { value: "数行だけ", label: "履歴に入るのはポインタ" }
      verdict: "履歴には48MBの実体でなく数行のポインタが入る。実体は手元に残り、pushでLFS側へ送られる"
    - short: "push"
      place: { tex: lfs }
      highlight: [ptr, tex]
      verdict: "○ pushでポインタは通常の経路、実体はLFSストレージへ別経路で転送される"
    - short: "取得"
      place: { tex: work }
      state: { tex: done }
      zoneFocus: [work]
      verdict: "cloneやcheckout時にポインタを辿って実体が展開され、通常のファイルとして見える"
  summary: "履歴にはポインタ、実体は別ストレージ。大きなファイルで履歴を太らせない。"
tips:
  - "既に履歴へ入った大きなファイルは、LFS導入だけでは軽くならない。履歴の書き換えが要る"
  - "対象パターンは最初のコミット前に決めると、後からの移行作業を避けられる"
  - "ホスティング側のLFS容量・転送量の上限を、導入前に確認しておくとよい"
---

## 概要

Git LFS(Large File Storage)は、大きなバイナリファイルをGitの履歴そのものに入れずに管理する拡張。リポジトリには実体の代わりに小さなポインタファイルが入り、実体は専用のストレージに保存される。画像・音声・3Dモデルなどの大きな素材を扱うプロジェクトで、cloneや履歴の肥大化を防ぐために使われる。

## 仕組み

```bash
git lfs install            # 初回だけ。フック等を設定する
git lfs track "*.png"      # 対象パターンを .gitattributes に記録
git add .gitattributes texture.png
git commit -m "add texture"
git push                   # ポインタと実体がそれぞれ送られる
```

ポインタファイルには、実体のハッシュとサイズがテキストで書かれている。checkout時にはLFSが実体を取得して作業ツリーに展開するため、手元では通常のファイルとして扱える。

## つまずきやすい点

- 導入前に既に履歴へ入った大きなファイルは、LFSを有効化しても履歴から消えない。軽くするには履歴の書き換え(移行)が必要になる
- LFSが入っていない環境でcloneすると、実体ではなくポインタファイルの中身(テキスト)が見える
- ホスティングサービスごとにLFSの容量・転送量の上限や料金が異なる。素材の総量を見積もってから導入する

## 操作例

```bash
git lfs track "*.psd" "*.wav"
git lfs ls-files        # LFS管理下のファイル一覧
git lfs status          # 転送待ちの確認
```
