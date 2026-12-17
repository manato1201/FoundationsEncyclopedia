---
name: Curveアセット(CurveFloatなど)の基礎
category: ツール別
subcategory: UnrealEngine
summary: 入力と出力の対応を曲線で表すアセット。ダメージ減衰や加速の緩急を、数式でなく形で調整する。
operationSteps:
  - label: "Curveアセットを作る"
    note: "数値1つならCurveFloat、色ならCurveLinearColorなど種類を選ぶ"
  - label: "キーで形を作る"
    note: "入力と出力の組を点として置き、補間で滑らかな曲線にする"
  - label: "入力を与えて評価する"
    note: "GetFloatValue(入力)で、その入力に対応する出力を取り出す"
  - label: "ゲームの値に組み込む"
    note: "距離や経過時間などを入力にし、倍率や明るさなどの出力に使う"
  - label: "範囲外の扱いを決める"
    note: "キーの範囲を超えた入力では、外挿の設定に従って値が決まる"
visual:
  kind: timeline
  question: "距離が離れるほどダメージが減る曲線は、入力と出力でどう読む?"
  duration: 30
  unit: m
  tick: 10
  tracks:
    - { id: damage, label: "ダメージ倍率", curve: true, range: [0, 1], tone: blue }
  steps:
    - playhead: 0
      keys: { damage: [{ t: 0, v: 1, label: "1.0" }] }
      short: "アセット作成"
      verdict: "CurveFloatを作る。横軸が入力(距離)、縦軸が出力(倍率)"
    - playhead: 0
      interp: { damage: ease }
      keys:
        damage:
          - { t: 0, v: 1, label: "1.0" }
          - { t: 10, v: 0.8, label: "0.8" }
          - { t: 20, v: 0.4, label: "0.4" }
          - { t: 30, v: 0.1, label: "0.1" }
      short: "キーで形作り"
      verdict: "0mで1.0、30mで0.1のキーを置き、間は補間で滑らかにつなぐ"
    - playhead: 20
      short: "評価"
      verdict: "入力20mを与えると、曲線上の値0.4が返る"
    - playhead: 10
      short: "組み込む"
      verdict: "基礎ダメージに倍率を掛ける。10mなら0.8倍、20mなら0.4倍"
    - playhead: 30
      short: "範囲外"
      verdict: "○ 30mを超えた入力は外挿設定に従う。端の値で止める設定が安全なことが多い"
  summary: "Curveは入力→出力の対応を形で表す。評価して倍率などに使い、範囲外の扱いまで決めておく。"
tips:
  - 調整が数式で伝わりにくい緩急や減衰は、Curveの形で見せられないか考える
  - キーの範囲を超えた入力で値が暴れないか、外挿の設定を確かめる
  - 同じ曲線を複数箇所で使うなら、アセットとして共有できないか確かめる
---

## 概要

**Curveアセット**は、入力と出力の対応を曲線として保存するアセット。距離によるダメージ減衰、加速の緩急、時間経過による明るさの変化など、「数式より形で調整したい」関係を、エディタで点を置いて作れる。数値1つはCurveFloat、3成分はCurveVector、色はCurveLinearColorが対応する。

## 基礎文法

| 種類 | 出力 |
| --- | --- |
| `CurveFloat` | 数値1つ |
| `CurveVector` | 3成分のベクター |
| `CurveLinearColor` | 色 |

```cpp
// 入力(距離)を与えて出力(倍率)を取り出す
float Multiplier = DamageCurve->GetFloatValue(Distance);
float Damage = BaseDamage * Multiplier;
```

[Timelineノード](/foundations/unreal-timeline-node-basics)の中にも曲線があるが、あちらは「時間で再生する」仕組み。Curveアセットは再生を持たず、好きな入力を与えて評価する部品として、複数箇所から使い回せる。

## つまずきやすい点

- キーの範囲を超えた入力では、外挿(範囲外の伸ばし方)の設定で値が決まる。設定次第で倍率が負や巨大な値になりうるため、端で止める設定にするか、入力側で範囲を制限する
- よくある誤解は「曲線は時間専用」だということ。入力は距離・速度・体力割合など何でもよい
- キーとキーの間の補間方式で形が変わる。急な変化が欲しい場所と滑らかにしたい場所で、補間を使い分ける
- 曲線をコード側の定数で再現しようとすると、調整のたびに再コンパイルが要る。調整対象はアセット側に置く

## 実装例(コード)

```cpp
UPROPERTY(EditAnywhere)
UCurveFloat* DamageCurve; // エディタで曲線アセットを割り当てる

float CalcDamage(float Distance) const
{
    if (!DamageCurve)
    {
        return BaseDamage;
    }
    return BaseDamage * DamageCurve->GetFloatValue(Distance);
}
```

## まとめ

Curveアセットは入力と出力の対応を形で表し、評価して使う部品。減衰や緩急の調整をデザイナーが触れる形にでき、範囲外の扱いまで含めて決めるのが要点。
