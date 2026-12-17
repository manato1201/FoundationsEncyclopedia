---
name: Physics Materialの基礎
category: ツール別
subcategory: UnrealEngine
summary: 摩擦・反発・表面の種類を素材としてまとめ、氷の滑りやゴムの跳ね返りをコリジョンに割り当てる。
operationSteps:
  - label: "Physics Materialを作る"
    note: "素材ごとの性質を入れるアセットを作る"
  - label: "摩擦を設定する"
    note: "Frictionの値で、滑りやすさ・止まりやすさを決める"
  - label: "反発を設定する"
    note: "Restitutionの値で、ぶつかったときの跳ね返りの強さを決める"
  - label: "コリジョンへ割り当てる"
    note: "床や物体のコリジョンに素材を指定し、物理計算に反映させる"
  - label: "表面の種類を使う"
    note: "Surface Typeで地面の種類を判定し、足音やエフェクトを切り替える"
visual:
  kind: compare
  question: "氷・木・ゴムの床は、摩擦と反発でどう違う?"
  approx: "マスの数は性質の強さの模式図で、実際の数値ではない"
  columns:
    - { id: ice, label: "氷", tag: "ICE", tone: cyan, units: { count: 10, cols: 5, label: "強さ(模式)" } }
    - { id: wood, label: "木", tag: "WOOD", tone: amber, units: { count: 10, cols: 5, label: "強さ(模式)" } }
    - { id: rubber, label: "ゴム", tag: "RUBBER", tone: pink, units: { count: 10, cols: 5, label: "強さ(模式)" } }
  steps:
    - short: "素材を作る"
      verdict: "氷・木・ゴムの3素材を作り、それぞれに性質を持たせる"
      cells:
        ice: { lit: 0, order: all, text: "素材を作成" }
        wood: { lit: 0, order: all, text: "素材を作成" }
        rubber: { lit: 0, order: all, text: "素材を作成" }
    - short: "摩擦"
      verdict: "Frictionが小さい氷は滑り続け、大きいゴムはすぐ止まる"
      cells:
        ice: { lit: 1, order: all, mark: poor, text: "摩擦 弱:滑る" }
        wood: { lit: 5, order: all, mark: fair, text: "摩擦 中:少し滑る" }
        rubber: { lit: 9, order: all, mark: good, text: "摩擦 強:止まる" }
    - short: "反発"
      verdict: "Restitutionは跳ね返りの強さ。素材ごとに摩擦とは別に決める"
      cells:
        ice: { lit: 3, order: all, text: "反発 弱" }
        wood: { lit: 4, order: all, text: "反発 中" }
        rubber: { lit: 8, order: all, text: "反発 強:跳ねる" }
    - short: "割り当て"
      verdict: "床のコリジョンへ素材を割り当てると、物理計算に反映される(マスは摩擦の強さ)"
      cells:
        ice: { lit: 1, order: all, text: "氷の床へ割当" }
        wood: { lit: 5, order: all, text: "木の床へ割当" }
        rubber: { lit: 9, order: all, text: "ゴムの床へ割当" }
    - short: "表面の種類"
      verdict: "○ Surface Typeで地面を判定し、足音や滑りの演出を切り替える(マスは摩擦の強さ)"
      cells:
        ice: { lit: 1, order: all, text: "氷の足音・摩擦弱" }
        wood: { lit: 5, order: all, text: "木の足音・摩擦中" }
        rubber: { lit: 9, order: all, text: "ゴムの足音・摩擦強" }
  summary: "摩擦は滑り、反発は跳ね返り、Surface Typeは種類の判定。素材としてまとめて割り当てる。"
tips:
  - 滑り方が合わないときは、両方の物体の摩擦と組み合わせ方を確かめる
  - 足音の切り替えは、見た目のマテリアルではなくSurface Typeで判定する
  - 同じ素材を使い回すと、調整が全ての床へ一括で反映されるか確かめる
---

## 概要

**Physics Material**は、摩擦・反発・密度といった物理的な性質と、表面の種類をまとめたアセット。床や物体のコリジョンに割り当てると、[コリジョン](/foundations/unreal-collision-basics)の物理計算に反映され、氷の上では滑り、ゴムの上では止まり、よく跳ねる、といった素材ごとの挙動になる。

## 基礎文法

| プロパティ | 意味 |
| --- | --- |
| `Friction` | 摩擦。大きいほど滑りにくく止まりやすい |
| `Restitution` | 反発。大きいほどぶつかったときに跳ね返る |
| `Density` | 密度。質量の計算に使われる |
| `SurfaceType` | 表面の種類。足音やエフェクトの判定に使う |
| Combine Mode | 2つの素材が触れたとき、摩擦や反発をどう組み合わせるか |

## つまずきやすい点

- 摩擦や反発は、触れ合う**両方**の素材から決まる。床だけ変えても、物体側の値や組み合わせ方(平均・最大など)次第で結果が変わる
- よくある誤解は「見た目のマテリアルで足音が決まる」こと。足音の判定に使うのはPhysics Material側のSurface Typeで、見た目とは別に割り当てる
- 素材を割り当てていないコリジョンは既定の性質で計算される。「設定したはずなのに滑る」場合は、割り当て先のコリジョンが合っているか確かめる
- 同じ素材アセットを使い回すと、値を変えたときに全ての床へ反映される。場所ごとに変えたい場合は素材を分ける

## 実装例(コード)

```cpp
// コンポーネントのコリジョンへ素材を上書き割り当てする例
MeshComponent->SetPhysMaterialOverride(IceMaterial);
```

## まとめ

Physics Materialは摩擦・反発・表面の種類を素材としてまとめ、コリジョンへ割り当てる仕組み。挙動の調整と足音のような判定の両方を、素材単位で管理できる。
