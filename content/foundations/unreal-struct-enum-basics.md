---
name: "StructとEnumの基礎"
category: ツール別
subcategory: "UnrealEngine"
summary: "関連する値をStructでまとめ、決まった選択肢をEnumで表す。"
operationSteps:
  - label: "まとめたい値を見つける"
    note: "位置・体力・名前など、いつも一緒に扱う値を見つける"
  - label: "Structにまとめる"
    note: "複数の値を、1つの型(Struct)としてまとめる"
  - label: "選択肢をEnumで表す"
    note: "状態(待機・攻撃・死亡など)を、列挙(Enum)で定義する"
  - label: "変数として使う"
    note: "StructやEnumを、変数の型として使う"
  - label: "分岐に使う"
    note: "Enumの値で、Switchなどの分岐を行う"
visual:
  code: |-
    UENUM(BlueprintType)
    enum class EEnemyState {
      Idle, Attack, Dead };
    USTRUCT(BlueprintType)
    struct FStats {
      GENERATED_BODY()
      int32 Hp = 100;
      float Speed = 300.f;
    };
    FStats Stats;
    EEnemyState State =
      EEnemyState::Idle;
    State = EEnemyState::Attack;
    switch (State) {
      case EEnemyState::Attack:
        Chase(); break;
      default:
        Wait(); break;
    }
  kind: trace
  language: cpp
  panes:
    - vars
  question: 敵の状態がAttackになると、分岐はどうなる?
  steps:
    - line: 7
      short: 値を見つける
      verdict: 体力100と速度300はいつも一緒に扱う値だと分かる
    - line: 10
      set:
        hp: '100'
        speed: '300'
      short: Struct化
      verdict: FStatsとして1つの変数Statsにまとめる
    - line: 2
      set:
        state: Idle / Attack / Dead
      short: Enum化
      verdict: 状態は3つの選択肢だけに限る
    - line: 11
      set:
        state: Idle
      short: 変数として使う
      verdict: Stateは待機Idleから始まる
    - line: 15
      set:
        action: Chase()
        state: Attack
      short: 分岐
      verdict: ○ Attackに変わるとChase()の分岐が選ばれる
  summary: Structは一緒に扱う値の束、Enumは決まった選択肢。文字列より綴り違いを防げる。
  vars:
    - id: hp
      label: Hp
    - id: speed
      label: Speed
    - id: state
      label: State
    - id: action
      label: 選ばれた行動
tips:
  - 状態を文字列で持たずEnumにすると、綴り違いによる分岐漏れを防げる
  - BlueprintのStructを変更する前に、参照している場所への影響を確かめる
  - いつも一緒に渡す値が増えたら、引数を並べずStructへまとめるとよい
---

## 概要

**Struct**は、関連する値を**1つにまとめた型**。**Enum**は、「待機・攻撃・死亡」のような、**決まった選択肢**を表す型。Blueprintでも、C++でも作れる。コードの見通しがよくなり、値の誤りも防ぎやすい。

## 基礎文法

| 型 | 役割 |
| --- | --- |
| Struct | 複数の値を、まとめて扱う |
| Enum | 決まった選択肢から、1つを選ぶ |

## つまずきやすい点

- Blueprintで作ったStructを、あとから変更すると、参照している場所に影響する場合がある。慎重に変更する
- 状態を文字列で表すと、綴りの誤りが起きやすい。Enumにすると、防げる
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```cpp
UENUM(BlueprintType)
enum class EEnemyState : uint8 { Idle, Attack, Dead };

USTRUCT(BlueprintType)
struct FStats
{
    GENERATED_BODY()
    UPROPERTY(EditAnywhere) int32 Hp = 100;
    UPROPERTY(EditAnywhere) float Speed = 300.f;
};
```
