---
name: aiStandardSurfaceの基礎(Maya・Arnold)
category: DCC
subcategory: Maya
summary: Arnoldの標準マテリアルで、拡散・反射・金属・透過などを物理的に組み立てる考え方。
operationSteps:
  - label: マテリアルを作成して割り当てる
    note: aiStandardSurfaceを作り、対象のメッシュへ割り当てる
  - label: 土台の色を決める
    note: BaseとBase Colorで、素材の基本色とその強さを決める
  - label: 反射の粗さを決める
    note: Specular Roughnessで、反射が鋭いかぼやけるかを調整する
  - label: 金属かどうかを決める
    note: Metalnessで、金属の反射になるか非金属の反射になるかを切り替える
  - label: 透過や発光を足す
    note: 必要な場合だけTransmissionやEmissionを加え、全体のバランスを確かめる
visual:
  kind: compare
  question: 金属と非金属で、反射の何が違う?
  columns:
    - { id: plastic, label: プラスチック, tag: METALNESS 0, tone: cyan, units: { count: 16, cols: 4, label: 反射の強さ } }
    - { id: metal, label: 金属, tag: METALNESS 1, tone: amber, units: { count: 16, cols: 4 } }
    - { id: rough, label: 粗い表面, tag: ROUGHNESS 高, tone: violet, units: { count: 16, cols: 4 } }
  steps:
    - short: マテリアル作成
      cells:
        plastic: { lit: 8, order: all, text: 既定の見た目 }
        metal: { lit: 8, order: all, text: 既定の見た目 }
        rough: { lit: 8, order: all, text: 既定の見た目 }
      verdict: aiStandardSurfaceを割り当てた直後は、どれも同じ中間の見た目
    - short: 土台の色
      cells:
        plastic: { lit: 10, order: all, mark: good, text: 色は拡散で出る }
        metal: { lit: 10, order: all, text: 色は反射に乗る }
        rough: { lit: 6, order: all, text: 色は拡散で出る }
      verdict: Base Colorは、非金属では拡散の色、金属では反射の色として効く
    - short: 粗さを調整
      cells:
        plastic: { lit: 12, order: all, mark: good, text: 鋭いハイライト }
        metal: { lit: 14, order: all, mark: good, text: 鋭い反射 }
        rough: { lit: 5, order: all, mark: fair, text: ぼやけた反射 }
      verdict: Roughnessが低いほど反射は鋭く、高いほど広がって弱く見える
    - short: 金属を切り替え
      cells:
        plastic: { lit: 4, order: all, text: 反射は控えめ }
        metal: { lit: 16, order: all, mark: good, text: 反射が主役 }
        rough: { lit: 5, order: all, text: 反射は控えめ }
      verdict: Metalnessを上げると拡散が消え、色の付いた強い反射が主役になる
    - short: 仕上げ
      cells:
        plastic: { lit: 6, order: all, mark: good, text: 拡散と反射の両立 }
        metal: { lit: 15, order: all, mark: good, text: 環境を映す }
        rough: { lit: 7, order: all, mark: good, text: マットな質感 }
      verdict: ○ 透過や発光は必要な素材だけに足し、意図より明るく見えていないか見る
  summary: 色・粗さ・金属かどうかで、素材の見た目の大半が決まる。
tips:
  - 金属は周囲を映して見えるため、環境光や背景がないと黒く沈みやすい
  - Roughnessは素材の印象を最も左右するので、色より先に決めると迷いにくい
  - 値を極端に振る前に、実在の素材の写真と見比べながら調整する
---

## 概要

**aiStandardSurface**は、Arnoldの標準マテリアル。拡散(Base)、反射(Specular)、金属度(Metalness)、透過(Transmission)、発光(Emission)といった要素を、エネルギー保存を意識した物理的なモデルで組み合わせる。Hypershadeで作成し、メッシュへ割り当てて使う。

調整の中心は3つで、**Base Color**(土台の色)、**Specular Roughness**(反射の粗さ)、**Metalness**(金属かどうか)。この3つで素材の印象の大半が決まり、透過やコートなどは特殊な素材で追加する。

## 具体例

赤いプラスチックなら、Base Colorを赤、Metalnessを0、Roughnessを低めにして、拡散の赤と鋭いハイライトを両立させる。銅なら、Base Colorを銅色、Metalnessを1にすると、拡散は消え、銅色に色付いた強い反射が主役になる。同じ「色」でも、金属かどうかで効き方が変わる点が重要。

ガラスのような透過素材ではTransmissionを上げ、色の吸収や屈折の見え方を調整する。発光はEmissionで、画面やランプのように自ら光る素材に使う。

## よくある誤解・つまずきやすい点

- 金属マテリアルが黒く見える場合、マテリアルではなく映り込む環境が不足していることが多い。環境光や背景を用意して判断する
- Metalnessは0か1のどちらかであることが実務上多く、中間の値は錆や汚れの混ざりをテクスチャで表す場面に限られる
- Roughnessを0にすると鏡面になり、わずかな凹凸でも反射が乱れる。実在の素材は完全な鏡面であることが少ない
- 要素を重ね過ぎると意図より明るく・白っぽく見えることがある。要素は必要なものだけ足し、合計の見え方を確認する

## 実装例(コード)

マテリアルの作成と値の設定は、Pythonからも行える。

```python
import maya.cmds as cmds

shader = cmds.shadingNode("aiStandardSurface", asShader=True, name="copper")
cmds.setAttr(shader + ".baseColor", 0.95, 0.64, 0.54, type="double3")
cmds.setAttr(shader + ".metalness", 1.0)
cmds.setAttr(shader + ".specularRoughness", 0.25)
print(shader)
```

## まとめ

aiStandardSurfaceは「色・粗さ・金属かどうか」を土台に、必要な要素だけを足すマテリアル。金属と非金属で色の効き方が変わることを押さえると、素材作りの迷いが減る。
