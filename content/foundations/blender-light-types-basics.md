---
name: "ライトの種類の基礎(Blender)"
category: DCC
subcategory: "Blender"
summary: "点光源・太陽光・スポット・エリアなど、ライトの種類ごとの特徴を知って、使い分ける。"
operationSteps:
  - label: "ライトの種類を選ぶ"
    note: "ポイント・サン・スポット・エリアから、目的に合うものを選ぶ"
  - label: "位置と向きを決める"
    note: "光を当てたい位置と、向きに配置する"
  - label: "強さと色を設定する"
    note: "パワー(サンは強さ)と色を調整する"
  - label: "影の柔らかさを調整する"
    note: "ライトの大きさで、影の柔らかさが変わる"
  - label: "レンダリングして確認する"
    note: "明るさと影を、レンダリングで確かめる"
visual:
  kind: compare
  question: 同じ部屋でも、ライトの種類で影はどう変わる?
  columns:
    - id: point
      label: ポイント
      tag: POINT
      tone: amber
      units:
        count: 8
        cols: 4
        label: 光の届く範囲
    - id: sun
      label: サン
      tag: SUN
      tone: cyan
      units:
        count: 8
        cols: 4
        label: 光の届く範囲
    - id: spot
      label: スポット
      tag: SPOT
      tone: violet
      units:
        count: 8
        cols: 4
        label: 光の届く範囲
    - id: area
      label: エリア
      tag: AREA
      tone: pink
      units:
        count: 8
        cols: 4
        label: 光の届く範囲
  steps:
    - short: 種類を選ぶ
      cells:
        point:
          lit: 8
          order: all
          text: 一点から全方向へ
        sun:
          lit: 8
          order: row
          text: 平行な光で全体へ
        spot:
          lit: 3
          order: diagonal
          text: 円錐状の範囲だけ
        area:
          lit: 6
          order: row
          text: 面から柔らかく
      verdict: ポイントは全方向、サンは平行、スポットは円錐、エリアは面から光る
    - short: 位置と向き
      cells:
        point:
          lit: 8
          order: all
          text: 置いた場所が中心
        sun:
          lit: 8
          order: row
          text: 位置でなく向きで決まる
          note: 遠くからの光として扱う
        spot:
          lit: 3
          order: diagonal
          text: 向けた先だけ照らす
        area:
          lit: 6
          order: row
          text: 面の向き側へ照らす
      verdict: サンだけは位置ではなく向きで当たり方が決まる。屋外に向く
    - short: 強さと色
      cells:
        point:
          lit: 8
          order: all
          text: 強さと色を設定
        sun:
          lit: 8
          order: row
          text: 強さと色を設定
        spot:
          lit: 3
          order: diagonal
          text: 強さと色を設定
        area:
          lit: 6
          order: row
          text: 強さと色を設定
      verdict: ポイント・スポット・エリアはパワー、サンは強さ(Strength)で明るさを調整し、どの種類も色で雰囲気を変えられる
    - short: 影の柔らかさ
      cells:
        point:
          lit: 8
          order: all
          mark: fair
          text: 小さいと影が硬い
        sun:
          lit: 8
          order: row
          mark: fair
          text: 角度が小さいと影の輪郭がはっきり
        spot:
          lit: 3
          order: diagonal
          mark: fair
          text: ブレンドが小さいと円の縁が目立つ
        area:
          lit: 6
          order: row
          mark: good
          text: 面が大きいほど柔らかい影
      verdict: ライトの大きさが小さいほど影は硬く、大きいほど柔らかくなる
    - short: レンダリング確認
      cells:
        point:
          lit: 8
          order: all
          mark: good
          text: 室内の電球向き
        sun:
          lit: 8
          order: row
          mark: good
          text: 屋外の太陽向き
        spot:
          lit: 3
          order: diagonal
          mark: good
          text: 舞台の照明向き
        area:
          lit: 6
          order: row
          mark: good
          text: 窓明かり向き
      verdict: ○ 明るさと影をレンダリングで確かめ、目的に合う種類を選ぶ
  summary:
    columns:
      - ポイント
      - サン
      - スポット
      - エリア
    rows:
      - label: 光り方
        cells:
          - 一点から全方向
          - 平行な光
          - 円錐状
          - 面から
      - label: 影
        cells:
          - △ 硬くなりやすい
          - △ 角度が小さいと輪郭がはっきり
          - △ ブレンドが小さいと縁が目立つ
          - ○ 柔らかい
      - label: 向く場面
        cells:
          - 電球
          - 屋外
          - 舞台照明
          - 窓明かり
tips:
  - 影が硬すぎるときは、ライトを大きくして柔らかくする
  - サンは位置を動かしても変わらないので、向きの回転で調整する
  - まず1灯で明るさと影を決めてから、補助のライトを足す
---

## 概要

Blenderのライトには、いくつかの種類がある。**ポイント**は点から全方向へ、**サン**は平行な太陽の光、**スポット**は円錐状、**エリア**は面から、柔らかい光を出す。

## 基礎文法

| 種類 | 特徴 |
| --- | --- |
| ポイント | 一点から全方向へ |
| サン | 遠くからの平行な光。屋外に向く |
| スポット | 円錐状に照らす |
| エリア | 面で光り、柔らかい影 |

## つまずきやすい点

- ライトの大きさが小さいほど、影が硬くなる。柔らかくしたいときは、大きくする
- サンは、位置ではなく向きで、光の当たり方が決まる
- 操作の名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```python
import bpy

light_data = bpy.data.lights.new(name="Sun", type="SUN")
light_data.energy = 3.0
light = bpy.data.objects.new("Sun", light_data)
bpy.context.collection.objects.link(light)
```
