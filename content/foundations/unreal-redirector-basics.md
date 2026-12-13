---
name: リダイレクタの基礎
category: ツール別
subcategory: UnrealEngine
summary: アセットを移動・名前変更したときに残る「転送先を指す」小さなアセット。参照切れを防ぐ代わりに、放置すると問題になる。
operationSteps:
- label: アセットを移動する
  note: コンテンツブラウザでアセットを別の場所へ移す
- label: リダイレクタが残る
  note: 元の場所に、転送先を指すリダイレクタが作られる
- label: 参照は転送される
  note: 古いパスを参照する側は、リダイレクタ経由で新しい場所へ届く
- label: 参照を書き換える
  note: Fix Up Redirectorsで参照を新しいパスへ直接書き換える
- label: リダイレクタを消す
  note: 参照が書き換われば、リダイレクタは不要になり消える
visual:
  kind: zones
  question: "アセットを移動しても、参照が切れないのはなぜ?"
  legend:
    - { key: ref, label: "参照する側", tone: blue, mark: "参" }
    - { key: redir, label: "転送", tone: amber, mark: "転" }
    - { key: real, label: "実体", tone: green, mark: "実" }
  zones:
    - { id: refzone, label: "参照する側", note: "レベルやBP" }
    - { id: old, label: "元の場所", note: "古いパス /Old" }
    - { id: new, label: "新しい場所", note: "移動先 /New" }
  items:
    - { id: refold, label: "レベルの参照: /Old/Mesh" }
    - { id: refold2, label: "BPの参照: /Old/Mesh" }
    - { id: redir, label: "リダイレクタ → /New/Mesh" }
    - { id: mesh, label: "Mesh(実体)" }
    - { id: refnew, label: "レベルの参照: /New/Mesh" }
    - { id: refnew2, label: "BPの参照: /New/Mesh" }
  steps:
    - short: "移動する"
      place: { refold: refzone, refold2: refzone, redir: null, mesh: new, refnew: null, refnew2: null }
      state: { refold: ref, refold2: ref, redir: redir, mesh: real }
      highlight: [mesh]
      verdict: "アセットを/Oldから/Newへ移動すると、元の場所にリダイレクタが残る"
    - short: "転送が残る"
      place: { redir: old }
      highlight: [redir]
      zoneFocus: [old]
      verdict: "リダイレクタは転送先のパスだけを持つ、小さなアセット"
    - short: "参照は届く"
      highlight: [refold, refold2, redir, mesh]
      verdict: "古いパスへの参照は、リダイレクタを経由して新しい場所の実体へ届く"
    - short: "書き換える"
      place: { refold: null, refold2: null, refnew: refzone, refnew2: refzone }
      state: { refnew: ref, refnew2: ref }
      highlight: [refnew, refnew2, mesh]
      verdict: "Fix Up Redirectorsで、参照を新しいパスへ直接書き換える"
    - short: "消す"
      place: { redir: null }
      highlight: [refnew, mesh]
      verdict: "○ 参照が書き換わればリダイレクタは消える。先に消すと参照が切れる"
  summary: "移動で残るリダイレクタが参照を転送する。Fix Upで参照を書き換えてから消すのが正しい順序。"
tips:
- アセットを移動したら、フォルダに対してFix Up Redirectorsを実行して後片付けまで済ませるとよい
- リダイレクタを手で消す前に、古いパスを参照するものが残っていないか確かめる
- バージョン管理でリダイレクタだけが残っていないか、移動したファイルと合わせて確認するとよい
---

## 概要

コンテンツブラウザでアセットを移動したり名前を変更したりすると、元の場所にリダイレクタと呼ばれる小さなアセットが残る。リダイレクタは転送先のパスを持ち、古いパスを参照しているレベルやBlueprintが、転送経由で新しい場所の実体へ届くようにする。参照切れを防ぐための仕組み。

## 仕組み

- 移動・名前変更のたびに、元のパスへリダイレクタが作られる
- 参照する側は古いパスのままでも、リダイレクタ経由で実体を読み込める
- フォルダに対してFix Up Redirectorsを実行すると、参照が新しいパスへ直接書き換わり、リダイレクタが消える(参照側を保存できることが前提)
- リダイレクタが残ったままでも動作はするが、整理されていない状態として残り続ける

## つまずきやすい点

- リダイレクタを先に手で消すと、古いパスを参照する側が参照切れになる。順序は「書き換えてから消す」
- エクスプローラーなどエディタ外でファイルを移動すると、リダイレクタが作られず参照が切れる
- バージョン管理でリダイレクタの追加だけをコミットし忘れると、他の人の環境で参照が切れる

## 操作例

1. コンテンツブラウザでアセットを移動する
2. 元の場所にリダイレクタが残ることを確認する
3. フォルダを右クリックしてFix Up Redirectorsを実行する
4. リダイレクタが消え、参照が新しいパスになっていることを確認する
