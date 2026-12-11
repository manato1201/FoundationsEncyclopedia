---
name: .gitignoreの基礎
category: IT知識
subcategory: バージョン管理
masteryBadge: done
summary: バージョン管理から除外したいファイル・ディレクトリを指定する設定ファイル。
operationSteps:
  - label: .gitignoreに除外パターンを記述する
    menuPath: "node_modules/ 、 *.log 、 .env"
  - label: git addで自動的に除外される
    note: 新規ファイルであれば、指定パターンに一致するものは追跡対象にならない
  - label: 既に追跡済みのファイルは別途除外する
    menuPath: "git rm --cached <ファイル>"
    note: .gitignoreへの追加だけでは、既に追跡中のファイルには効果がない
  - label: リポジトリが余計なファイルで汚れなくなる
visual:
  kind: zones
  arrows: false
  question: .envを.gitignoreに書くと、追跡はどうなる?
  legend:
    - key: tracked
      label: 追跡される
      tone: green
      mark: ✓
    - key: ignored
      label: 除外される
      tone: gray
      mark: ×
    - key: stuck
      label: 追跡が残る
      tone: pink
      mark: '!'
  zones:
    - id: work
      label: 作業ツリー
      note: ファイルが置かれた場所
    - id: track
      label: 追跡対象
      note: git addで入る
    - id: ignore
      label: 除外
      note: パターンに一致
  items:
    - id: nm
      label: node_modules/
    - id: log
      label: app.log
    - id: env
      label: .env(新規)
    - id: main
      label: src/main.ts
    - id: old
      label: .env(追跡済み)
  steps:
    - short: パターンを書く
      place:
        nm: work
        log: work
        env: work
        main: work
        old: track
      state:
        old: stuck
      zoneFocus:
        - work
      verdict: .gitignoreにnode_modules/、*.log、.envと書く。追跡済みの.envはまだ追跡対象にいる
    - short: addで除外
      place:
        nm: ignore
        log: ignore
        env: ignore
        main: track
      state:
        nm: ignored
        log: ignored
        env: ignored
        main: tracked
      highlight:
        - env
        - main
      verdict: git addしてもパターンに合う3つは入らず、src/main.tsだけが追跡される
    - short: 追跡済みを外す
      place:
        old: ignore
      state:
        old: ignored
      highlight:
        - old
      verdict: △ 追跡済みは.gitignoreだけでは効かない。git rm --cachedで追跡を解除する
    - short: 汚れない
      zoneFocus:
        - track
      verdict: ○ 追跡対象はsrc/main.tsだけ。余計なファイルでリポジトリが汚れない
  summary: .gitignoreは新規ファイルの追跡を防ぐ。追跡済みはgit rm --cached、履歴に入った秘密情報は失効と再発行が要る。
tips:
  - 秘密情報を誤ってコミットしたら、.gitignore追加で済ませずキーの失効と再発行まで行うとよい。
  - 個人のエディタ設定は.git/info/excludeに分け、チーム共通のルールだけ.gitignoreに書くとよい。
  - 除外しすぎたファイルは!important.logのように!で戻せることを、必要な場面で確かめるとよい。
---

## 概要

`.gitignore`は、Gitが追跡(トラッキング)しないファイルやディレクトリのパターンを指定する設定ファイル。`node_modules/`のような依存関係、`.env`のような秘密情報、`*.log`のようなビルド生成物など、リポジトリに含めるべきでないファイルを指定するために使う。

## 基礎文法

```
# コメント行
node_modules/       # ディレクトリごと除外
*.log                # 拡張子でパターンマッチ
.env
.env.*.local
!important.log       # !を先頭に付けると除外の除外(このファイルだけは追跡する)
```

## つまずきやすい点

- `.gitignore`に追加しても、既に`git add`でトラッキングされてしまっているファイルには効果がない。一度追跡されたファイルを除外対象にしたい場合は、`.gitignore`への追記に加えて`git rm --cached <ファイル>`で明示的に追跡を解除する必要がある
- APIキーやパスワードのような秘密情報を含むファイルを誤ってコミットしてしまった場合、後から`.gitignore`に追加しても、過去のコミット履歴には既にその情報が残ってしまっている。履歴からの完全な削除には`git filter-repo`のような別の手段と、漏洩したキー自体の失効・再発行が必要になる
- チーム内で共通の除外ルールは`.gitignore`に、個人のエディタ設定など各自の環境依存の除外ルールは`.git/info/exclude`(リポジトリにコミットされない)に分けて管理すると、余計な設定でリポジトリを汚さずに済む

## 実装例(コード)

```
### Node.js
node_modules/
.next
*.log

### 環境変数
.env
.env.local
```
