---
name: 仮想環境(venv)の基礎
category: プログラミング言語
subcategory: Python
masteryBadge: done
summary: プロジェクトごとに独立したパッケージ環境を作り、依存関係の衝突を防ぐ仕組み。
operationSteps:
  - label: "仮想環境を作る"
    note: "python -m venv .venv で、専用のフォルダを作る"
  - label: "有効化する"
    note: "activate で、その環境のPythonを、使う状態にする"
  - label: "パッケージをインストールする"
    note: "pip install は、その環境の中にだけ入る"
  - label: "依存を記録する"
    note: "pip freeze > requirements.txt で、一覧を保存する"
  - label: "環境を分けて衝突を防ぐ"
    note: "プロジェクトごとに、別の版を使える"
visual:
  arrows: false
  items:
    - id: py
      label: Python本体
    - id: venvA
      label: .venv (A用)
    - id: reqA
      label: requests 2系
    - id: reqB
      label: requests 3系
    - id: reqtxt
      label: requirements.txt
  kind: zones
  legend:
    - key: sys
      label: システム全体
      mark: 全
      tone: gray
    - key: env
      label: プロジェクト専用
      mark: 専
      tone: blue
    - key: pkg
      label: インストール済み
      mark: 入
      tone: green
    - key: rec
      label: 記録ファイル
      mark: 録
      tone: amber
  question: pip install した requests は、どこに入る?
  steps:
    - place:
        py: system
        venvA: projA
      short: 環境を作る
      state:
        py: sys
        venvA: env
      verdict: python -m venv .venv で、プロジェクトA専用の入れ場所ができる
      zoneFocus:
        - projA
    - highlight:
        - venvA
      short: 有効化
      verdict: activate すると、その環境のPythonとpipを使う状態になる
      zoneFocus:
        - projA
    - highlight:
        - reqA
      place:
        reqA: projA
      short: インストール
      state:
        reqA: pkg
      verdict: pip install requests はAの .venv の中だけに入り、システムは汚れない
      zoneFocus:
        - projA
    - highlight:
        - reqtxt
      place:
        reqtxt: projA
      short: 依存を記録
      state:
        reqtxt: rec
      verdict: pip freeze > requirements.txt で一覧を保存し、他の環境で再現できる
    - highlight:
        - reqA
        - reqB
      place:
        reqB: projB
      short: 衝突回避
      state:
        reqB: pkg
      verdict: ○ Bには requests 3系を別に入れられる。版の違いが衝突しない
  summary: 仮想環境はプロジェクトごとの独立したインストール先。有効化してから入れ、requirements.txt だけを共有する。
  zones:
    - id: system
      label: システムのPython
      note: 全プロジェクト共通
    - id: projA
      label: プロジェクトA (.venv)
      note: requests 2系が要る
    - id: projB
      label: プロジェクトB (.venv)
      note: requests 3系が要る
tips:
  - pip installの前にactivateしたか、プロンプトの(.venv)表示で確かめる。
  - .venv自体はコミットせず.gitignoreに入れ、requirements.txtだけを共有する。
  - 環境を作り直すときはrequirements.txtから入れ直し、動く状態を再現できるか確かめる。
---

## 概要

仮想環境(virtual environment)は、システム全体にインストールされたPythonとは別に、プロジェクト専用のパッケージインストール先を作る仕組み。プロジェクトAとBで同じライブラリの異なるバージョンが必要な場合でも、それぞれ独立した仮想環境を使えば衝突しない。

## 基礎文法

```bash
python -m venv .venv        # .venvディレクトリに仮想環境を作成
source .venv/bin/activate   # 有効化(Windowsは .venv\Scripts\activate)
pip install requests        # この仮想環境の中だけにインストールされる
pip freeze > requirements.txt  # インストール済みパッケージ一覧を書き出す
deactivate                  # 仮想環境を抜ける
```

- `requirements.txt`をリポジトリにコミットしておくと、他の開発者が`pip install -r requirements.txt`で同じ依存関係を再現できる

## つまずきやすい点

- 仮想環境を有効化(activate)し忘れたままpip installすると、システム全体のPython環境にインストールされてしまい、プロジェクト間の依存関係が汚染される
- `.venv`ディレクトリ自体をGitにコミットしてしまうと、OSやアーキテクチャに依存したバイナリが含まれるため他の環境で動かない。`.gitignore`で除外し、`requirements.txt`だけを共有するのが定石
- `uv`や`poetry`のような比較的新しいツールは、仮想環境の作成・依存解決・ロックファイル管理をまとめて行う。`venv`+`pip`の素朴な組み合わせより高速・再現性が高いことが多い

## 実装例(コード)

```bash
# uvを使う場合の同等の操作例
uv venv
uv pip install requests
uv pip freeze > requirements.txt
```
