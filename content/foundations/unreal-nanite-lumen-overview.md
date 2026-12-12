---
name: NaniteとLumenの概要(Unreal Engine 5)
category: ツール別
subcategory: UnrealEngine
summary: Naniteは大量のポリゴンを効率よく描く仕組み、Lumenはリアルタイムで光の反射を扱う仕組み。
operationSteps:
  - label: 高密度なメッシュを用意する
    note: 映画のように細かいポリゴンのメッシュも、そのまま使えるようにする
  - label: Naniteを有効にする
    note: メッシュにNaniteを有効にすると、見えている細かさだけを、効率よく描画する
  - label: 光の設定をする
    note: 太陽光・空・光源などを置いて、シーンを照らす
  - label: Lumenが間接光を計算する
    note: 壁に当たった光の反射など、間接的な光を、リアルタイムで計算する
  - label: 負荷を確認して調整する
    note: 描画の負荷は、機材や設定で変わる。実機で確認して、必要なら設定を下げる
visual:
  approx: 点灯数は負荷と細かさの定性的な傾向
  columns:
    - id: plain
      label: 従来の描画
      tag: PLAIN
      tone: gray
      units:
        cols: 4
        count: 12
        label: 描く細かさ・負荷の傾向
    - id: nanite
      label: Nanite
      tag: MESH
      tone: cyan
      units:
        cols: 4
        count: 12
        label: 描く細かさ・負荷の傾向
    - id: lumen
      label: Lumen
      tag: LIGHT
      tone: amber
      units:
        cols: 4
        count: 12
        label: 間接光の追従・負荷の傾向
  kind: compare
  question: 高密度メッシュと間接光を、そのまま描くとどうなる?
  steps:
    - cells:
        lumen:
          lit: 0
          text: まだ光なし
        nanite:
          lit: 12
          order: all
          text: 同じ高密度メッシュ
        plain:
          lit: 12
          order: all
          text: 細部を全部描く
      short: 高密度
      verdict: 映画のように細かいメッシュをそのまま用意する
    - cells:
        lumen:
          lit: 0
          text: まだ光なし
        nanite:
          lit: 5
          mark: good
          order: all
          text: 見える細かさだけ描く
        plain:
          lit: 12
          mark: poor
          order: all
          text: 見えない細部も負担
      short: Nanite
      verdict: ○ Naniteは見えている細かさだけを効率よく描く
    - cells:
        lumen:
          lit: 3
          order: all
          text: 太陽と空を置く
        nanite:
          lit: 5
          order: all
          text: 形は細かいまま
        plain:
          lit: 12
          order: all
          text: 見えない細部も負担
      short: 光を置く
      verdict: 太陽光と空を置いてシーンを照らす
    - cells:
        lumen:
          lit: 9
          mark: good
          note: 物が動いても追従
          order: all
          text: 壁の反射まで計算
        nanite:
          lit: 5
          mark: good
          order: all
          text: 形の細かさを保つ
        plain:
          lit: 12
          mark: fair
          order: all
          text: 細部を全部描く負担は残る
      short: 間接光
      verdict: ○ Lumenは壁に当たった光の反射をリアルタイムで返す
    - cells:
        lumen:
          lit: 9
          mark: fair
          order: all
          text: 目標fpsを実機で確認
        nanite:
          lit: 5
          mark: fair
          order: all
          text: 対応メッシュか確認
        plain:
          lit: 12
          order: all
          text: 基準として比べる
      short: 負荷確認
      verdict: △ Lumen等は負荷が増える場合があるため、実機でfpsを確かめる
  summary: Naniteは形の細かさ、Lumenは光の反射を担当する。どちらも対象環境と負荷の確認が要る。
tips:
  - Naniteを有効にする前に、そのメッシュとマテリアルが対応しているか確かめる
  - 目標フレームレートはエディタではなく対象の実機で測り、必要なら設定を下げる
  - 対象プラットフォームで使える条件を公式ドキュメントで確かめてから採用するとよい
---

## 概要

Unreal Engine 5の代表的な機能が、**Nanite**と**Lumen**。

- **Nanite**: 非常に細かいポリゴンのメッシュを、見え方に応じて効率よく描画する仕組み
- **Lumen**: 光の反射(間接光)を、リアルタイムで計算する仕組み。光源や物が動いても、照明が追従する

## 基礎文法

| 機能   | 役割                                           |
| ------ | ---------------------------------------------- |
| Nanite | 高密度なメッシュを効率よく描く                 |
| Lumen  | 動的なグローバルイルミネーション(間接光)と反射 |

## つまずきやすい点

- どちらも、動かせる環境(グラフィックスの性能やAPI)に条件がある。対象のプラットフォームで使えるかは、公式ドキュメントで確認する
- すべてのメッシュやマテリアルが、Naniteに対応しているわけではない。対応していない種類もある
- 見た目が良くなる代わりに、描画の負荷は大きくなる。**目標のフレームレートが出るか**を、実機で確認する

## 実装例(コード)

```ini
; コンソール変数で、設定を確認・切り替える例(変数名は版によって異なる場合がある)
r.Nanite 1
r.DynamicGlobalIlluminationMethod 1
```
