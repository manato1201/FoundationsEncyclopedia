---
name: 基本的なライティングモデル(Lambert)
category: プログラミング言語
subcategory: シェーダー言語
summary: 法線と光の方向の内積だけで陰影を表現する、最も単純な拡散反射モデル。
operationSteps:
  - label: "法線を用意する"
    note: "面の向きを表す、法線を用意する"
  - label: "光の方向を求める"
    note: "面から、光の来る方向を求める"
  - label: "法線と光の方向の内積を取る"
    note: "向きが近いほど、大きな値になる"
  - label: "負の値を0にする"
    note: "光が当たらない面は、0にそろえる"
  - label: "色に掛けて陰影を作る"
    note: "表面の色に掛けて、明るさを決める"
visual:
  kind: bars
  question: 面の向きと光の向きの角度で、明るさはどう変わる?
  max: 100
  unit: '%'
  scaleLabel: 明るさ(dotの値×100)
  bars:
    - id: d0
      label: 角度0°(正対)
      tone: amber
    - id: d60
      label: 角度60°
      tone: green
    - id: d90
      label: 角度90°(直交)
      tone: blue
    - id: d120
      label: 角度120°(裏側)
      tone: gray
  steps:
    - short: 法線を用意
      values:
        d0: 0
        d60: 0
        d90: 0
        d120: 0
      labels:
        d0: 法線n
      verdict: 面の向きを表す法線n(長さ1)を用意する
    - short: 光の方向
      labels:
        d0: 光lへ正対
      focus:
        - d0
      verdict: 面から光源へ向かう単位ベクトルlを求める
    - short: 内積を取る
      values:
        d0: 100
        d60: 50
        d90: 0
        d120: 0
      labels:
        d0: dot=1
        d60: dot=0.5
        d90: dot=0
        d120: dot=−0.5
      verdict: dot(n,l)は正対で1、60°で0.5、直交で0、裏側では負になる
    - short: 負を0に
      values:
        d120: 0
      labels:
        d120: max(0,·)=0
      focus:
        - d120
      verdict: △ 裏側の−0.5はmax(0,·)で0にそろえる。マイナスの明るさにしない
    - short: 色に掛ける
      labels:
        d0: 色×1
        d60: 色×0.5
        d90: 色×0
      callout:
        value: 0〜1
      verdict: ○ 表面の色にdotを掛けると、正対が最も明るい陰影になる
  summary: 明るさ=max(0, dot(法線, 光の方向))。正対で1、直交と裏側で0。
tips:
  - 補間後の法線は長さが崩れるので、フラグメントシェーダーでnormalizeし直すとよい
  - ハイライトが出ないときは、Lambertが拡散反射だけのモデルであることを思い出す
  - 非一様スケールで陰影が歪むときは、法線の変換に逆転置行列が使われているか確かめる
---

## 概要

Lambert反射モデル(拡散反射モデル)は、表面の法線ベクトルと光源へ向かうベクトルの内積を使って明るさを決める、最も基本的なライティング計算。物理的には「表面がどれだけ光源に正対しているか」を明るさに変換する。

## 基礎文法

```hlsl
float4 FragMain(Varyings IN) : SV_Target {
    float3 normal = normalize(IN.normalWS);
    float3 lightDir = normalize(_LightDirection); // 光源へ向かう単位ベクトル
    float ndotl = max(0.0, dot(normal, lightDir)); // 内積、負の値は0にクランプ
    float3 diffuse = _BaseColor.rgb * ndotl;
    return float4(diffuse, 1.0);
}
```

- `dot(normal, lightDir)`は、法線と光源方向が同じ向き(正対)なら1に近く、直交すれば0、逆向きなら負になる
- 負の値をそのまま使うと裏側が「マイナスの明るさ」になり不自然なため、`max(0.0, ...)`でクランプする

## つまずきやすい点

- 法線ベクトルは補間の過程で長さが1でなくなることがあるため、フラグメントシェーダー内で改めて`normalize()`する必要がある(頂点シェーダーで正規化しても、補間後に長さが崩れる)
- Lambertモデルは拡散反射(ざらざらした質感)しか表現できず、金属やツルツルした表面のハイライト(鏡面反射)は別途Blinn-Phongやより物理ベースなモデル(PBR)で計算する必要がある
- ワールド空間の法線(`normalWS`)を使う場合、オブジェクトの拡大縮小(非一様スケール)があると法線が歪む。モデル行列の逆転置行列で法線を変換する必要があり、そのまま通常のモデル行列を使うと不正確になる

## 実装例(コード)

```hlsl
// 環境光(Ambient)を足して、完全な暗闇にならないようにする典型的な拡張
float3 ambient = _AmbientColor.rgb * _BaseColor.rgb;
float3 finalColor = ambient + diffuse;
```
