---
name: "Rigidbodyに力を加える基礎(Unity)"
category: ツール別
subcategory: "Unity"
summary: "Rigidbodyに力や速度を与えて、物理の動きを作る。FixedUpdateで行う。"
operationSteps:
  - label: "Rigidbodyを付ける"
    note: "動かしたいオブジェクトに、Rigidbodyを付けて、物理の対象にする"
  - label: "動かし方を決める"
    note: "力を加える(AddForce)か、速度を直接設定するかを決める"
  - label: "FixedUpdateで力を加える"
    note: "物理の更新に合わせて、FixedUpdateの中で、力を与える"
  - label: "力の種類を選ぶ"
    note: "継続的な力、一瞬の衝撃など、ForceModeで加え方を選ぶ"
  - label: "質量や抵抗を調整する"
    note: "質量・空気抵抗などを調整して、動きの重さを整える"
visual:
  approx: true
  duration: 5
  kind: timeline
  question: ForceとImpulseでは、速度の増え方はどう違う?
  steps:
    - keys:
        force:
          - t: 0
            v: 0
        impulse:
          - t: 0
            v: 0
      playhead: 0
      short: Rigidbody
      verdict: Rigidbody を付けて物理の対象にする。まだ速度は0
    - keys:
        force:
          - t: 0
            v: 0
          - t: 1
            v: 2
        impulse:
          - t: 0
            v: 0
          - label: 一気に加速
            t: 1
            v: 8
      playhead: 1
      short: 動かし方
      verdict: AddForce の ForceMode を決める。Impulse は一瞬で速度が跳ねる(速度の直接設定とは別)
    - keys:
        force:
          - t: 0
            v: 0
          - t: 1
            v: 2
          - t: 3
            v: 6
        impulse:
          - t: 0
            v: 0
          - t: 1
            v: 8
          - t: 3
            v: 7
      playhead: 3
      short: FixedUpdate
      verdict: ○ Force は FixedUpdate のたびに少しずつ加速し、Impulse は抵抗(linearDamping)があると減速する
    - keys:
        force:
          - t: 0
            v: 0
          - t: 1
            v: 2
          - t: 3
            v: 6
          - t: 5
            v: 9
        impulse:
          - t: 0
            v: 0
          - t: 1
            v: 8
          - t: 3
            v: 7
          - t: 5
            v: 6
      playhead: 4
      short: ForceMode
      verdict: 継続は Force(質量を考慮)・Acceleration(質量を無視)、跳躍のような一瞬は Impulse(質量を考慮)・VelocityChange(質量を無視)
    - playhead: 5
      short: 質量・抵抗
      verdict: 質量が大きいほど同じ力でも加速は鈍く、抵抗が大きいほど減速は速い
  summary: 力の加え方は ForceMode で選ぶ。物理の更新に合わせ FixedUpdate で加える。
  tick: 1
  tracks:
    - curve: true
      id: force
      label: Force(継続)
      range:
        - 0
        - 10
      tone: blue
    - curve: true
      id: impulse
      label: Impulse(衝撃)
      range:
        - 0
        - 10
      tone: pink
  unit: FixedUpdate回
tips:
  - 力は Update ではなく FixedUpdate で加え、フレームレートで効きが変わらないか確かめる
  - Transform を直接動かすと物理と食い違うので、Rigidbody を通して動かす
  - 跳躍が重いときは質量と Impulse の大きさの両方を見て、どちらを変えるか決めるとよい
---

## 概要

**Rigidbody**を付けたオブジェクトは、物理演算に従って動く。**AddForce**で力を加えると、質量や抵抗に従って、加速や減速をする。物理の処理は、一定間隔で呼ばれる**FixedUpdate**で行うのが基本。

## 基礎文法

| ForceMode | 意味 |
| --- | --- |
| Force | 継続的な力(質量を考慮) |
| Impulse | 一瞬の衝撃(質量を考慮) |
| Acceleration | 継続的な加速(質量を無視) |
| VelocityChange | 速度を直接変える(質量を無視) |

## つまずきやすい点

- Transformを直接動かすと、物理演算と食い違って、すり抜けなどが起きる。物理で動かすものは、Rigidbodyを通して動かす
- Updateで力を加えると、フレームレートによって効き方が変わる。FixedUpdateで行う
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```csharp
using UnityEngine;

public class Jump : MonoBehaviour
{
    [SerializeField] private Rigidbody body;

    private void FixedUpdate()
    {
        if (Input.GetKey(KeyCode.Space))
        {
            body.AddForce(Vector3.up * 10f, ForceMode.Force);
        }
    }
}
```
