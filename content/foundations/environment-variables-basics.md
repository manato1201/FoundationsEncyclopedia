---
name: 環境変数の基礎
category: IT知識
subcategory: Linux・シェル操作
masteryBadge: done
summary: OSやシェルがプロセスに渡す、キーと値のペアの集合。設定やAPIキーの受け渡しに広く使われる。
operationSteps:
  - label: .envファイルに値を定義する
    menuPath: "API_KEY=secret123"
  - label: 読み込む仕組みで環境変数にする
    note: .envは自動では読まれない。フレームワークの読み込みやexportで環境変数にし、exportされた変数は子プロセスにも引き継がれる
  - label: コードから参照する
    menuPath: "process.env.API_KEY"
  - label: 環境ごとに異なる値を切り替える
    note: 開発用と本番用でファイルを分けて管理する
visual:
  items:
    - id: apikey
      label: API_KEY
    - id: localvar
      label: LOCAL=値(exportなし)
    - id: dburl
      label: DATABASE_URL
    - id: prodkey
      label: API_KEY(本番用)
  kind: zones
  legend:
    - key: secret
      label: 秘密情報
      mark: 鍵
      tone: pink
    - key: exported
      label: export済み(子へ伝わる)
      mark: ○
      tone: green
    - key: local
      label: シェル内だけ
      mark: △
      tone: amber
    - key: read
      label: コードが参照
      mark: 読
      tone: blue
  question: export した値と、していない値は、子プロセスへどう伝わる?
  steps:
    - place:
        apikey: envfile
        dburl: envfile
      short: .envに定義
      state:
        apikey: secret
        dburl: secret
      verdict: API_KEY と DATABASE_URL を .env に書く。コミット対象から外す
      zoneFocus:
        - envfile
    - highlight:
        - apikey
        - localvar
      place:
        apikey: shell
        localvar: shell
      short: 起動時に読込
      state:
        apikey: exported
        localvar: local
      verdict: .envの値は読み込みの仕組みを通して環境変数になる。exportなしのLOCALはシェル内だけ
      zoneFocus:
        - shell
    - highlight:
        - apikey
      place:
        apikey: child
      short: コードから参照
      state:
        apikey: read
      verdict: ○ 子プロセスへ引き継がれ、process.env.API_KEY で読める。LOCAL は届かない
      zoneFocus:
        - child
    - highlight:
        - prodkey
      place:
        prodkey: prod
      short: 環境で切替
      state:
        prodkey: secret
      verdict: ○ 同じ名前でも .env.production では別の値。切り替え忘れが事故のもと
      zoneFocus:
        - prod
  summary: 環境変数はキーと値のペアをプロセスへ渡す仕組み。export したものだけが子プロセスへ伝わり、環境ごとに値を切り替えられる。
  zones:
    - id: envfile
      label: .envファイル
      note: gitignoreで除外する
    - id: shell
      label: シェル
      note: export で環境変数になる
    - id: child
      label: 子プロセス
      note: npmスクリプト等
    - id: prod
      label: 本番環境
      note: .env.production
tips:
  - .env を作ったら、まず .gitignore に入っているか確かめてから値を書くとよい
  - 値が届かないときは、export の有無と、起動し直したかを先に疑うとよい
  - 開発用と本番用でファイル名を分け、どちらを読んでいるか表示して確かめるとよい
---

## 概要

環境変数は、OSやシェルが実行中のプロセスに渡す、キーと値のペアの集合。プログラムのコード自体を変更せずに、動作環境(開発/本番の切り替え、APIキーの受け渡し等)を外部から設定できるようにする仕組みとして広く使われている。

## 基礎文法

```bash
export API_KEY="secret123"   # 環境変数を設定する(このシェルセッション以降で有効)
echo $API_KEY                 # 環境変数の値を参照する

API_KEY=secret123 npm start   # そのコマンド実行時だけ有効な一時的な環境変数
```

```javascript
// Node.jsから環境変数を読み取る例
const apiKey = process.env.API_KEY;
```

## つまずきやすい点

- APIキーやパスワードのような秘密情報を環境変数で管理する運用は一般的だが、`.env`ファイル自体を[バージョン管理から除外](/foundations/gitignore-basics)し忘れると、秘密情報がリポジトリに残ってしまう
- `export`せずに変数を設定した場合(`API_KEY=secret123`のみ)、そのシェル自身では参照できても、そこから起動した子プロセス(npmスクリプト等)には引き継がれない。環境変数として子プロセスにも渡したい場合は`export`が必要
- 開発環境と本番環境で同じ名前の環境変数に異なる値を設定するのはよくある運用だが、設定を切り替え忘れると、開発用のAPIキーのまま本番環境で動かしてしまうといった事故につながる。環境ごとに設定ファイル(`.env.development`、`.env.production`等)を分けて管理するのが安全

## 実装例(コード)

```bash
# .env ファイルの例(直接コミットせず、.gitignoreで除外する)
DATABASE_URL=postgresql://localhost/mydb
API_KEY=secret123
```
