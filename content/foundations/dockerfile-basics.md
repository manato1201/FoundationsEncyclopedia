---
name: Dockerfileの基礎
category: IT知識
subcategory: コンテナ・仮想化
summary: どのようにコンテナイメージを組み立てるかを記述する、テキストベースのビルド手順書。
operationSteps:
  - label: ベースイメージを指定する
    menuPath: "FROM node:20-alpine"
  - label: 依存関係だけ先にコピーしインストールする
    menuPath: "COPY package.json ./  RUN npm install"
    note: この順序によりコード変更時のキャッシュ再利用が効きやすくなる
  - label: 残りのアプリケーションコードをコピーする
    menuPath: "COPY . ."
  - label: 起動コマンドを指定する
    menuPath: "CMD [\"npm\", \"start\"]"
visual:
  items:
    - hidden: true
      id: cmd
      label: CMD ["npm", "start"]
    - hidden: true
      id: copyall
      label: COPY . .
    - hidden: true
      id: install
      label: RUN npm install
    - hidden: true
      id: copypkg
      label: COPY package*.json ./
    - hidden: true
      id: from
      label: FROM node:20-alpine
  kind: tree
  legend:
    - key: base
      label: ベースイメージ
      mark: 土
      tone: violet
    - key: cached
      label: キャッシュが効く層
      mark: ○
      tone: green
    - key: volatile
      label: 変わりやすい層
      mark: 変
      tone: amber
  mode: stack
  question: なぜpackage.jsonだけ、先にコピーする?
  steps:
    - result: 土台の上に積み上げる
      reveal:
        - from
      short: FROM
      state:
        from: base
      values:
        from: 軽量な土台
      verdict: FROM node:20-alpineで、軽量なAlpine上のNode.jsを土台にする
    - focus:
        - install
      reveal:
        - copypkg
        - install
      short: 依存を先に
      state:
        copypkg: cached
        install: cached
      values:
        copypkg: 依存の定義だけ
        install: 依存を入れる
      verdict: package*.jsonだけ先にコピーしてnpm install。依存が変わらない限り、この層はキャッシュで済む
    - focus:
        - copyall
      reveal:
        - copyall
      short: コードは後
      state:
        copyall: volatile
      values:
        copyall: アプリ全体
      verdict: ○ 変わりやすいCOPY . .を最後に置くので、コード1行の変更でnpm installをやり直さずに済む
    - focus:
        - cmd
      result: ビルド手順書の完成
      reveal:
        - cmd
      short: CMD
      values:
        cmd: 起動コマンド
      verdict: CMD ["npm", "start"]で起動コマンドを指定。EXPOSE 3000はポートの明示で、公開そのものではない
  summary:
    columns:
      - 順序
      - コード変更時
      - 結果
    note: RUNを細かく分けすぎるとレイヤーが増える。関連コマンドは&&でまとめるとよい。
    rows:
      - cells:
          - package.json、install、COPY . .
          - installはキャッシュ
          - ○ 速い
        label: 依存→コード
      - cells:
          - COPY . .、install
          - installも再実行
          - × 遅い
        label: コード→依存
      - cells:
          - テスト用ライブラリも同梱
          - サイズとリスク増
          - △ マルチステージで分離
        label: 開発物入り
  valueLabel: 役割
tips:
  - Dockerfileは変わりにくい順に並べ、COPY . .は依存インストールの後ろに置くとよい
  - 本番イメージに開発用ツールが混ざっていないか確かめ、マルチステージビルドで分けるとよい
  - RUNが細切れになっていたら、関連するコマンドを&&で1つにまとめてレイヤーを減らすとよい
---

## 概要

Dockerfileは、[Dockerの基礎](/foundations/docker-basics)で扱った「イメージ」をどう組み立てるかを記述する、テキストベースのビルド手順書。ベースとなるOS・ランタイムの選択から、依存関係のインストール、アプリケーションのコピー、起動コマンドまでを1つのファイルに記述する。

## 基礎文法

```dockerfile
FROM node:20-alpine       # ベースイメージ(軽量なAlpine Linux上のNode.js)
WORKDIR /app               # 以降のコマンドの作業ディレクトリ
COPY package*.json ./      # 依存関係の定義ファイルだけ先にコピー
RUN npm install             # 依存関係をインストール
COPY . .                    # 残りのアプリケーションコードをコピー
EXPOSE 3000                 # コンテナが使うポートを明示(ドキュメント的な意味合い)
CMD ["npm", "start"]        # コンテナ起動時に実行するコマンド
```

## つまずきやすい点

- `COPY package*.json ./`と`COPY . .`を分けて書いているのは、[コンテナイメージのレイヤー構造](/foundations/container-image-layers)を活かしたキャッシュ最適化のため。依存関係を先にインストールしておけば、アプリケーションコードだけを変更した際に`npm install`のレイヤーを再実行せずに済む。この順序を意識しないと、コードを1行変えるだけで毎回全ての依存関係を再インストールする羽目になる
- `RUN`命令を細かく分けすぎると、イメージのレイヤー数が増えてサイズが肥大化することがある。関連するコマンドは`&&`で1つの`RUN`にまとめるのが一般的なプラクティス
- 開発用の設定(デバッグツール、テスト用のライブラリ等)をそのまま本番用イメージに含めてしまうと、イメージサイズの肥大化やセキュリティリスクの増加につながる。マルチステージビルド(ビルド専用のステージと、実行専用の最小限のステージを分ける)で対処するのが定石

## 実装例(コード)

```dockerfile
# マルチステージビルドの例: ビルド専用ステージと実行専用ステージを分離する
FROM node:20 AS builder
WORKDIR /app
COPY . .
RUN npm install && npm run build

FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/dist ./dist
CMD ["node", "dist/index.js"]
```
