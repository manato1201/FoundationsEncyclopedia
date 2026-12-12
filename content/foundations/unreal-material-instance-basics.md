---
name: "マテリアルインスタンスの基礎"
category: ツール別
subcategory: "UnrealEngine"
summary: "元のマテリアルの、パラメーターだけを変えた派生を作る。色違いなどを軽く作れる。"
operationSteps:
  - label: "元になるマテリアルを作る"
    note: "色や粗さなどを、パラメーターとして公開した、マテリアルを作る"
  - label: "パラメーターを公開する"
    note: "変えたい値を、パラメーターノードにして、名前を付ける"
  - label: "マテリアルインスタンスを作る"
    note: "元のマテリアルを親にして、インスタンスを作る"
  - label: "値を変えて、色違いを作る"
    note: "インスタンスでは、パラメーターの値だけを変える"
  - label: "実行中に値を変える"
    note: "動的なインスタンスを使うと、実行中にも、値を変えられる"
visual:
  items:
    - id: parent
      label: 親マテリアル
      tag: 構造
    - hidden: true
      id: red
      label: 赤い個体
      parent: parent
      tag: Constant
    - hidden: true
      id: blue
      label: 青い個体
      parent: parent
      tag: Constant
    - hidden: true
      id: dyn
      label: 光る個体
      parent: parent
      tag: Dynamic
  kind: tree
  legend:
    - key: parent
      label: 親の構造
      mark: 親
      tone: violet
    - key: override
      label: 値を上書き
      mark: 変
      tone: amber
    - key: dynamic
      label: 実行中に変更
      mark: 動
      tone: green
  mode: tree
  question: 赤と青の色違いはどう作り、実行中にどう変える?
  steps:
    - focus:
        - parent
      short: 親を作る
      state:
        parent: parent
      values:
        parent: 白 / 0.8
      verdict: 親は白・Roughness0.8の構造を持つ
    - focus:
        - parent
      short: 公開
      values:
        parent: Color・Roughnessを公開
      verdict: 変えたいColorとRoughnessだけをパラメーターにする
    - focus:
        - red
        - blue
      reveal:
        - red
        - blue
      short: インスタンス
      values:
        blue: 白 / 0.8
        red: 白 / 0.8
      verdict: 親から赤用と青用のインスタンスを2つ作る
    - focus:
        - red
        - blue
      short: 色違い
      state:
        blue: override
        red: override
      values:
        blue: 青 / 0.5
        red: 赤 / 0.8
      verdict: ○ 構造は同じまま色違いが作れる。上書きしたColorは親を変えても追従しない
    - focus:
        - dyn
      reveal:
        - dyn
      short: 実行中
      state:
        dyn: dynamic
      values:
        dyn: 白→赤へ変更中
      verdict: ○ Dynamicなら実行中にColorを白から赤へ変えられる
  summary:
    columns:
      - 値の決め方
    rows:
      - cells:
          - エディタで決めて実行中は固定
        label: Constant
      - cells:
          - 実行中に値を変えられる
        label: Dynamic
    title: ConstantとDynamic
  valueLabel: Color / Roughness
tips:
  - インスタンスで変えたい値は、親でパラメーターとして公開されているか先に確かめる
  - Dynamicを大量に作る前に、本当に実行中に変える個体だけへ絞るとよい
  - 親を直すと未上書きの値は派生にも反映されるため、全体へ効く変更か確かめてから直す
---

## 概要

**マテリアルインスタンス**は、元の**マテリアル(親)のパラメーターだけを変えた**、派生。構造は親と同じなので、色違いや、質感違いを、軽く、素早く作れる。親を直すと、派生にも反映される。

## 基礎文法

| 種類 | 特徴 |
| --- | --- |
| Material Instance Constant | エディタで値を決める(実行中は固定) |
| Material Instance Dynamic | 実行中に値を変えられる |

## つまずきやすい点

- 親のマテリアルで、パラメーターとして公開していない値は、インスタンスでは変えられない
- 動的なインスタンスを大量に作ると、負荷が増える。必要な数に絞る
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```cpp
UMaterialInstanceDynamic* Mid = Mesh->CreateAndSetMaterialInstanceDynamic(0);
Mid->SetVectorParameterValue(TEXT("Color"), FLinearColor::Red);
```
