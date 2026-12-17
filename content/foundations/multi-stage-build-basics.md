---
name: マルチステージビルドの基礎
category: IT知識
subcategory: コンテナ・仮想化
summary: ビルド用と実行用のステージを分け、成果物だけを実行用ステージへ移す。最終イメージが小さく安全になる。
operationSteps:
  - label: ビルド用ステージで成果物を作る
    note: コンパイラや開発用ツールを含む環境でビルドする
  - label: 実行用ステージを用意する
    note: 軽量なベースイメージから始める
  - label: 成果物だけをコピーする
    note: COPY --fromで必要なファイルだけを移す
  - label: 小さな実行イメージを配る
    note: ツール類を含まない分、転送も起動も軽い
visual:
  kind: zones
  question: ビルド用ツールは、最終イメージに入る?
  legend:
    - { key: tool, label: ビルド用ツール, tone: amber, mark: 具 }
    - { key: artifact, label: 成果物, tone: green, mark: ○ }
    - { key: dropped, label: 捨てられる, tone: gray, mark: × }
  zones:
    - { id: builder, label: ビルド用ステージ, note: ツール一式入り }
    - { id: runtime, label: 実行用ステージ, note: 最終イメージ }
  items:
    - { id: compiler, label: コンパイラと開発ツール }
    - { id: source, label: ソースコード }
    - { id: binary, label: ビルド成果物 }
  steps:
    - place: { compiler: builder, source: builder, binary: builder }
      state: { compiler: tool, source: tool }
      verdict: ビルド用ステージにはツールもソースも全部入れてよい
    - zoneFocus: [runtime]
      verdict: 実行用ステージは軽量なベースから別に始める。まだ何も入っていない
    - place: { binary: runtime }
      state: { binary: artifact }
      highlight: [binary]
      verdict: ○ COPY --fromで成果物だけを移す。ツールとソースは移らない
    - state: { compiler: dropped, source: dropped }
      verdict: ○ 最終イメージには成果物と最小の実行基盤だけが残り、小さく攻撃面も狭くなる
  summary: 作る環境と動かす環境を分け、成果物を実行イメージへ渡す。
tips:
  - 実行に必要なライブラリまで落としていないか、起動確認で確かめる。
  - ステージに名前を付けると、コピー元を読み違えにくくなる。
  - ビルド用ステージはキャッシュに残る。秘密情報を置かない。
---

## 概要

マルチステージビルドは、1つのDockerfileの中で複数のステージ(段階)を定義し、ビルドに必要な道具と、実行に必要なものとを分ける手法である。最終イメージには成果物と実行に必要な最小限だけが入るため、サイズが小さくなり、不要なツールが攻撃の足場になるリスクも減る。

## 仕組み

```dockerfile
# ビルド用ステージ
FROM golang:1.22 AS builder
WORKDIR /src
COPY . .
RUN CGO_ENABLED=0 go build -o /app/server .

# 実行用ステージ
FROM alpine:3.20
COPY --from=builder /app/server /usr/local/bin/server
CMD ["server"]
```

- `AS builder`でステージに名前を付ける
- `COPY --from=builder`で、そのステージからファイルだけを移す
- 既定では、最終イメージになるのは最後のステージである(`--target`で別のステージも指定できる)

## つまずきやすい点

- よくある誤解: 「ステージを分ければ自動で小さくなる」。実行用ステージに大きなベースイメージや不要なパッケージを入れれば、効果は薄れる。
- 実行時に必要な共有ライブラリや証明書などを落としすぎると、起動時にエラーになる。ビルド成功と起動成功は別に確認する。
- ビルド用ステージに秘密情報を置くと、キャッシュや中間イメージに残ることがある。秘密はビルド時にも最小限にする。

## 実装例(コード)

```bash
# ビルドして、最終イメージのサイズを確認する
docker build -t myapp .
docker images myapp
docker run --rm myapp
```

## まとめ

マルチステージビルドは「作る環境」と「動かす環境」を分ける基本形である。成果物だけを渡すことで、小さく安全な実行イメージが得られる。
