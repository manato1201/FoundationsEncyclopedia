---
name: git configのスコープの基礎(system・global・local)
category: IT知識
subcategory: バージョン管理
summary: Gitの設定が置かれる3つの場所と優先順位。狭い範囲の設定ほど強く、-cによる一時指定が最優先になる。
operationSteps:
  - label: globalに名前を設定する
    note: 自分の全リポジトリに効く既定値
  - label: localで上書きする
    note: そのリポジトリだけ別の名前になる
  - label: -cで一時的に指定する
    note: そのコマンド実行時だけ最優先になる
  - label: 由来を確認する
    note: --show-originでどのファイルか分かる
  - label: 範囲を使い分ける
    note: 個人設定はglobal、案件固有はlocal
visual:
  kind: tiers
  question: 同じuser.nameが複数あるとき、どれが使われる?
  legend:
    - { key: winner, label: 採用される値, tone: green, mark: 採 }
    - { key: overridden, label: 上書きされる値, tone: gray, mark: × }
    - { key: absent, label: この実行では未指定, tone: blue, mark: − }
  scale: { label: 優先度, ticks: [低い, 中, 高い, 最優先] }
  columns: { value: user.nameの値, extra: 置き場所 }
  tiers:
    - { id: cmd, label: コマンド行(-c), bar: 100, value: CmdName, extra: その実行だけ }
    - { id: local, label: local, bar: 75, value: LocalName, extra: .git/config }
    - { id: global, label: global, bar: 50, value: GlobalName, extra: ~/.gitconfig }
    - { id: system, label: system, bar: 25, value: "(未設定)", extra: システム全体 }
  steps:
    - short: global
      reveal: [global, system]
      focus: [global]
      state: { global: winner }
      verdict: git config --global user.nameで全リポジトリ共通の既定になる
    - short: local
      reveal: [local]
      focus: [local]
      state: { local: winner, global: overridden }
      verdict: ○ リポジトリ内の設定LocalNameがglobalを上書きする
    - short: 一時指定
      reveal: [cmd]
      focus: [cmd]
      state: { cmd: winner, local: overridden }
      verdict: git -c user.name=CmdNameはその実行時だけ最優先になる
    - short: 由来確認
      focus: [local, global]
      state: { cmd: absent, local: winner, global: overridden }
      verdict: --show-originで、採用値がどのファイル由来か確認できる
    - short: 使い分け
      focus: [global, local]
      verdict: 個人の既定はglobal、案件ごとの違いはlocalに置く
  summary: 狭い範囲ほど優先される。困ったら--show-originで由来を見る。
tips:
  - 会社用と個人用でメールを分けたいときは、リポジトリごとにlocalで上書きする
  - git config --list --show-originで全設定と由来を一覧できる
  - --globalを付け忘れるとlocalに書かれる。意図した範囲か確認してから実行する
---

## 概要

`git config` の設定は、置く場所によって効く範囲が違う。システム全体(system)、自分の全リポジトリ(global)、そのリポジトリだけ(local)の3層があり、**狭い範囲の設定ほど優先**される。さらに `git -c key=value` の一時指定は、その実行時だけ最優先になる。

## 仕組み

```bash
git config --global user.name GlobalName   # ~/.gitconfig に書かれる
git config user.name LocalName             # .git/config に書かれる(local)
git config user.name                       # LocalName が返る
git -c user.name=CmdName config user.name  # CmdName が返る(その実行だけ)
git config --show-origin --get user.name   # file:.git/config  LocalName
```

優先順位は `コマンド行(-c) > local > global > system` である。同じキーが複数層にある場合、狭い層の値が採用され、広い層の値は残ったまま上書きされる。localの値を消せば、再びglobalの値が効くようになる。

## つまずきやすい点

- `--global` を付け忘れて実行するとlocalに書かれ、他のリポジトリでは効かない。「設定したはずなのに効かない」の典型である
- 会社用リポジトリで個人のメールアドレスのままコミットしてしまう事故は、localで `user.email` を上書きしておくと防げる
- 設定ファイルはテキストなので直接編集もできるが、書式を壊すと設定を読むコマンドがエラーになる。`git config` コマンド経由が安全である

## よくある誤解

「globalとlocalの両方に書くと競合してエラーになる」わけではない。層ごとに値を持ち、単一値のキーでは読み取り時に優先順位で1つが選ばれるだけである(複数値を持つキーでは層をまたいで値が積み重なる)。

## まとめ

既定はglobal、案件固有の違いはlocal、一回限りは `-c`。採用値の由来は `--show-origin` で確認する。
