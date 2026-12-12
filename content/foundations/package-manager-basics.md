---
name: "パッケージマネージャーの基礎(apt)"
category: IT知識
subcategory: "Linux・シェル操作"
summary: "ソフトウェアの入手・インストール・更新・削除を、まとめて管理する仕組み。"
claim: "パッケージマネージャーは、ソフトの入手から更新までを、依存関係ごと管理する。"
operationSteps:
  - label: "パッケージの一覧を更新する"
    note: "`sudo apt update` で、入手できるパッケージの最新の情報を取得する"
  - label: "パッケージを探す"
    note: "`apt search 名前` で、目的のパッケージを探す"
  - label: "インストールする"
    note: "`sudo apt install 名前` で、必要な依存パッケージもまとめて入れる"
  - label: "更新する"
    note: "`sudo apt upgrade` で、入っているパッケージを、新しい版へ上げる"
  - label: "不要になったら削除する"
    note: "`sudo apt remove 名前` で、削除する。使わなくなった依存は、`sudo apt autoremove` で整理する"
quiz:
  - question: "パッケージの最新情報を取得するaptのコマンドはどれか"
    choices:
      - "apt update"
      - "apt remove"
      - "apt autoremove"
    answer: 0
    explanation: "updateは一覧の更新、upgradeは入っているものの更新。"
visual:
  items:
    - id: catalog
      label: パッケージ一覧
    - id: git
      label: git
    - id: lib1
      label: 依存ライブラリA
    - id: lib2
      label: 依存ライブラリB
    - id: oldpkg
      label: 古い版のパッケージ
  kind: zones
  legend:
    - key: catalog
      label: 一覧の情報
      mark: 覧
      tone: gray
    - key: wanted
      label: 入れたいもの
      mark: 主
      tone: blue
    - key: dep
      label: 依存パッケージ
      mark: 依
      tone: cyan
    - key: installed
      label: インストール済み
      mark: ○
      tone: green
    - key: old
      label: 古い版・不要
      mark: △
      tone: amber
  question: apt install git のとき、git 以外に何が入ってくる?
  steps:
    - place:
        catalog: list
        git: repo
        lib1: repo
        lib2: repo
        oldpkg: system
      short: 一覧更新
      state:
        catalog: catalog
        git: wanted
        lib1: dep
        lib2: dep
        oldpkg: old
      verdict: apt update で入手できるものの最新情報を手元へ取り込む
      zoneFocus:
        - list
    - highlight:
        - git
      short: 探す
      verdict: apt search git で、目的のパッケージが一覧にあるか探す
      zoneFocus:
        - repo
    - highlight:
        - git
        - lib1
        - lib2
      place:
        git: system
        lib1: system
        lib2: system
      short: インストール
      state:
        git: installed
        lib1: installed
        lib2: installed
      verdict: ○ apt install git で、依存する2つもまとめて入る
      zoneFocus:
        - system
    - highlight:
        - oldpkg
      short: 更新
      state:
        oldpkg: installed
      verdict: apt upgrade で、入っているものを新しい版へ上げる
    - place:
        git: null
        lib1: null
        lib2: null
      short: 削除
      verdict: sudo apt remove git で対象を消し、使わなくなった依存(lib1・lib2)は sudo apt autoremove で整理する
  summary: パッケージマネージャーは入手・更新・削除を依存関係ごと管理する。update は一覧の更新、upgrade は入っているものの更新。
  zones:
    - id: repo
      label: リポジトリ
      note: パッケージの配布元(出所を確認する)
    - id: list
      label: 手元の一覧
      note: apt update で更新
    - id: system
      label: このマシン
      note: sudo が必要
tips:
  - install で見つからないときは、まず sudo apt update をして一覧を新しくするとよい
  - sudo を付ける前に、入れるパッケージ名と出所が信頼できるか確かめるとよい
  - 削除のあとは sudo apt autoremove を実行して、残った依存を整理するとよい
---

## 概要

**パッケージマネージャー**は、ソフトウェアの入手・インストール・更新・削除を、**依存関係も含めて**まとめて管理する仕組み。DebianやUbuntuでは**apt**、Red Hat系では**dnf**、macOSでは**Homebrew**などが使われる。

## 基礎文法

| 操作 | aptのコマンド |
| --- | --- |
| 情報の更新 | `sudo apt update` |
| インストール | `sudo apt install 名前` |
| 更新 | `sudo apt upgrade` |
| 削除 | `sudo apt remove 名前` |

## つまずきやすい点

- インストールの前に、`apt update` で一覧を更新する。古い情報のままだと、見つからない場合がある
- 管理者の権限(`sudo`)が必要。実行する内容を確認してから行う
- 公式のリポジトリ以外のパッケージは、出所を確認する。信頼できないものを入れない

## 実装例(コード)

```bash
sudo apt update
sudo apt install git
git --version
```
