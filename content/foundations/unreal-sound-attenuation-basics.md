---
name: "サウンドの減衰の基礎"
category: ツール別
subcategory: "UnrealEngine"
summary: "音が、距離に応じて小さくなるよう設定する。立体的な音響を作る。"
operationSteps:
  - label: "音源を配置する"
    note: "音を鳴らす場所に、サウンドを置く"
  - label: "Attenuationの設定を作る"
    note: "距離による、音量の変化を決める、減衰の設定を作る"
  - label: "範囲を決める"
    note: "音が最大で聞こえる範囲と、聞こえなくなる範囲を設定する"
  - label: "空間の定位を設定する"
    note: "左右の位置などが、音に反映されるように設定する"
  - label: "聞こえ方を確認する"
    note: "音源に近づいたり離れたりして、聞こえ方を確かめる"
visual:
  duration: 20
  events:
    - id: source
      label: 音源
      t: 0
      track: listener
    - hidden: true
      id: inner
      label: Inner Radius
      t: 5
      track: listener
    - hidden: true
      id: falloff
      label: 聞こえなくなる
      t: 20
      track: listener
  kind: timeline
  question: 音源から離れると、音量はどうなる?
  steps:
    - keys:
        volume:
          - label: 最大
            t: 0
            v: 100
      playhead: 0
      short: 音源配置
      verdict: 距離0の音源では音量100で聞こえる
    - keys:
        volume:
          - t: 0
            v: 100
          - t: 5
            v: 100
          - t: 12
            v: 53
          - label: 無音
            t: 20
            v: 0
      playhead: 5
      short: 減衰設定
      verdict: 5mまでは最大のまま、そこから減衰させる
    - focus:
        - inner
        - falloff
      playhead: 12
      reveal:
        - inner
        - falloff
      short: 範囲
      verdict: Inner Radius 5m+Falloff Distance 15mで、20mで無音になる範囲にした
    - focus:
        - volume
      playhead: 12
      short: 定位
      verdict: 右側の音源なら、直線減衰の例で約53のまま右寄りに聞こえる
    - playhead: 20
      short: 確認
      verdict: ○ 20mまで離れると無音になり、近づくと戻る
  summary: Inner Radius内は最大音量、Falloffの範囲で小さくなり、定位で方向も伝わる。
  tick: 5
  tracks:
    - curve: true
      id: volume
      label: 音量
      range:
        - 0
        - 100
      tone: cyan
    - id: listener
      label: 聞き手の位置
      tone: amber
  unit: m
tips:
  - どこでも同じ音量なら、減衰設定が音へ割り当てられているか先に確かめる
  - 範囲はゲームの規模に合わせ、離れた場所でうるさくならないか歩いて確かめる
  - 音量だけでなく左右の定位も、音源の横を通って意図どおりか確かめるとよい
---

## 概要

**サウンドの減衰(Attenuation)**は、**音源からの距離に応じて、音が小さくなる**設定。遠くの音は小さく、近くの音は大きく聞こえるので、立体的で自然な音響を作れる。

## 基礎文法

| 設定 | 意味 |
| --- | --- |
| Inner Radius | 音が最大の音量で聞こえる範囲 |
| Falloff Distance | 音が小さくなっていく範囲 |
| Spatialization | 左右などの定位 |

## つまずきやすい点

- 減衰の設定がないと、どこにいても同じ音量で聞こえる(2Dの音)
- 範囲が広すぎると、離れた場所でも、うるさい。範囲を、ゲームの規模に合わせる
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```cpp
UGameplayStatics::PlaySoundAtLocation(GetWorld(), Sound, GetActorLocation(), 1.f, 1.f, 0.f, AttenuationSettings);
```
