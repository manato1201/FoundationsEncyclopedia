---
name: コンテナイメージのレイヤー構造
category: IT知識
subcategory: コンテナ・仮想化
summary: Dockerfileの各命令が「差分レイヤー」として積み重なる仕組み。ビルドキャッシュの効率に直結する。
operationSteps:
  - label: 命令ごとにレイヤーが積み重なる
    note: Dockerfileの各命令の結果が差分レイヤーとして保存される
  - label: 変わっていないレイヤーはキャッシュを使う
    note: 命令とその前の全レイヤーが同じ場合にだけヒットする
  - label: コード変更では後半だけ再実行される
    note: COPY . . を最後に置けば、npm installのレイヤーは再利用できる
  - label: 削除しても前のレイヤーに残る
    note: 一時ファイルは作った同じRUNの中で削除しないとサイズに残る
  - label: ベースイメージで土台のサイズが決まる
    note: node:20-alpineのような軽量版は転送が速いがライブラリが少ない
visual:
  items:
    - hidden: true
      id: l5
      label: レイヤー5 COPY . .
    - hidden: true
      id: l4
      label: レイヤー4 RUN npm install
    - hidden: true
      id: l3
      label: レイヤー3 COPY package.json
    - hidden: true
      id: l2
      label: レイヤー2 WORKDIR /app
    - hidden: true
      id: l1
      label: レイヤー1 FROM node:20-alpine
    - hidden: true
      id: zip
      label: large-file.zip(一時ファイル)
  kind: tree
  legend:
    - key: base
      label: ベースイメージ
      mark: 土
      tone: violet
    - key: hit
      label: キャッシュ再利用
      mark: ○
      tone: green
    - key: miss
      label: 再実行
      mark: ↻
      tone: amber
    - key: left
      label: 削除後も残る
      mark: ×
      tone: pink
  mode: stack
  question: コードを1行直したとき、npm installは再実行される?
  steps:
    - result: イメージ = ベース+命令ごとの差分の積み重ね
      reveal:
        - l1
        - l2
        - l3
        - l4
        - l5
      short: 積み重なる
      state:
        l1: base
      values:
        l1: Node.js入りOS
        l3: 依存の定義
        l4: node_modules
        l5: アプリのコード
      verdict: 1つの巨大ファイルではなく、ベースイメージのレイヤーの上に、命令ごとの差分が積み重なってイメージになる
    - focus:
        - l4
      short: キャッシュ
      state:
        l2: hit
        l3: hit
        l4: hit
        l5: hit
      verdict: ○ 何も変えずに再ビルドすると全レイヤーがキャッシュにヒットし、npm installも実行されない
    - focus:
        - l5
      short: コード変更
      state:
        l5: miss
      verdict: ○ コードだけ変えた場合はCOPY . .のレイヤーだけ再実行。重いnpm installはキャッシュのまま
    - focus:
        - zip
      order:
        - zip
        - l5
        - l4
        - l3
        - l2
        - l1
      reveal:
        - zip
      short: 削除の落とし穴
      state:
        zip: left
      verdict: × 別RUNで消したlarge-file.zipは前のレイヤーに残り続ける。作る・展開・削除は同じRUNにまとめる
    - enabled:
        zip: false
      focus:
        - l1
      result: 土台の軽さ = 転送の速さ(起動はアプリ側の初期化にもよる)
      short: ベース選択
      state:
        l1: base
      verdict: △ node:20-alpineは土台が軽く転送が速いが、含まれるライブラリが少なくネイティブモジュールで困ることがある
  summary:
    columns:
      - 置き方
      - コード変更時の再実行
      - 結果
    note: 同じベースを使うイメージ同士ではレイヤーを共有でき、容量と転送量を節約できる。
    rows:
      - cells:
          - package.json→install→コード
          - 最後のレイヤーだけ
          - ○ ビルドが速い
        label: COPY . . を最後
      - cells:
          - コード→install
          - COPY以降(install含む)
          - × installまで毎回再実行
        label: COPY . . を最初
      - cells:
          - 取得と削除が別レイヤー
          - 消したはずのファイルが残る
          - × サイズが膨らむ
        label: 削除を別RUN
  valueLabel: 中身
tips:
  - 変わりにくいもの(package.json)を先に、変わりやすいコードを最後に置く順序でDockerfileを書くとよい
  - イメージが想定より大きいときは、削除したはずの一時ファイルが別レイヤーに残っていないか確かめる
  - alpine版でビルドが失敗したら、まず不足しているシステムライブラリを疑って通常版と比べるとよい
---

## 概要

コンテナイメージは、単一の巨大なファイルではなく、[Dockerfile](/foundations/dockerfile-basics)の各命令ごとに生成される「レイヤー」(差分)を積み重ねた構造を持つ。同じベースイメージを使う複数のイメージ間でレイヤーを共有できるため、ディスク容量や転送量を節約できる。

## 基礎文法

```dockerfile
FROM node:20-alpine   # レイヤー1: ベースイメージ
WORKDIR /app           # レイヤー2: 作業ディレクトリの変更
COPY package.json ./   # レイヤー3: ファイルの追加
RUN npm install         # レイヤー4: 依存関係のインストール(この結果もレイヤーとして保存される)
COPY . .                # レイヤー5: 残りのファイルの追加
```

各命令の結果はキャッシュされ、Dockerfileのある行より前が変わっていなければ、その行以降だけが再実行される。

## つまずきやすい点

- レイヤーのキャッシュは「その命令とその前の全レイヤーが完全に同じ場合」にのみヒットする。`COPY . .`のようにアプリケーションコード全体をコピーする命令を早い段階に置いてしまうと、コードの些細な変更のたびにそれ以降の全レイヤー(依存関係のインストール含む)が再実行され、ビルド時間が大きく伸びてしまう
- 各レイヤーは削除しても完全にはイメージサイズから消えない(以前のレイヤーとして残り続ける)。「一時ファイルを作って、同じレイヤー内で削除する」ように`RUN`をまとめて書かないと、実際には存在しないはずのファイルがイメージのサイズに残り続けることがある
- ベースイメージの選択(`node:20`のフルサイズ版か`node:20-alpine`のような軽量版か)は、レイヤーの土台部分のサイズに直結する。軽量版は転送が速い代わりに、含まれるシステムライブラリが少なく、一部のネイティブモジュールのビルドで問題が起きることがある

## 実装例(コード)

```dockerfile
# 悪い例: 一時ファイルが別レイヤーに残ってしまう
RUN wget https://example.com/large-file.zip
RUN unzip large-file.zip && rm large-file.zip

# 良い例: 同じRUN内でダウンロード・展開・削除を完結させる
RUN wget https://example.com/large-file.zip \
    && unzip large-file.zip \
    && rm large-file.zip
```
