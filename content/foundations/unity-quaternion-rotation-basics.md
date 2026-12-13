---
name: "Quaternionによる回転の基礎(Unity)"
category: ツール別
subcategory: Unity
summary: "回転を表す型。角度の足し算ではなく、回転同士の合成と補間で扱う。"
operationSteps:
  - label: "回転を作る"
    note: "Quaternion.Eulerで、角度から回転を作る"
  - label: "向きを向かせる"
    note: "Quaternion.LookRotationで、目標方向を向く回転を作る"
  - label: "回転を合成する"
    note: "回転同士は掛け算で合成する。順番で結果が変わる"
  - label: "なめらかに補間する"
    note: "Quaternion.Slerpで、2つの回転の間を補間する"
  - label: "角度として読み直す"
    note: "eulerAnglesで角度に戻せるが、読み直した値は一意ではない"
visual:
  kind: timeline
  question: "Slerpで90度回すと、途中の角度はどう進む?"
  duration: 2
  tick: 0.5
  unit: "秒"
  tracks:
    - { id: angle, label: "向きの角度(度)", curve: true, range: [0, 90], tone: blue }
  steps:
    - short: "回転を作る"
      playhead: 0
      keys: { angle: [{ t: 0, v: 0, label: "0度" }] }
      verdict: "開始の向きは0度。Eulerで作った回転から始める"
    - short: "目標を向く"
      keys: { angle: [{ t: 0, v: 0, label: "0度" }, { t: 2, v: 90, label: "90度" }] }
      verdict: "目標の向きは90度。LookRotationでその回転を作る"
    - short: "合成する"
      playhead: 0
      verdict: "回転の合成は掛け算。順番を変えると結果の向きが変わる"
    - short: "補間する"
      playhead: 1
      verdict: "2秒で90度回す補間の途中、1秒時点では45度を向く"
    - short: "読み直す"
      playhead: 2
      verdict: "○ 2秒で90度に到達。角度へ読み直した値は表し方が一意でない"
  summary: "回転はQuaternionで保持し、合成は掛け算、補間はSlerp。角度は作るときと読むときだけ使う。"
tips:
  - "rotA * rotBは、rotBの回転を先に適用してからrotAを適用する順序になる"
  - "eulerAnglesを読み書きして回転を調整すると、意図しない向きになることがある"
  - "一定の角速度で回したいときはRotateTowards、割合で近づけたいときはSlerpを使う"
---

## 概要

**Quaternion**は、Unityで回転を表す型。`transform.rotation`の実体であり、角度3つの組(オイラー角)とは別の表し方をする。

## 基礎文法

```csharp
// 角度から回転を作る(Y軸に90度)
Quaternion rot = Quaternion.Euler(0f, 90f, 0f);
transform.rotation = rot;

// 目標方向を向く回転を作る
Vector3 dir = target.position - transform.position;
Quaternion look = Quaternion.LookRotation(dir);

// 2つの回転の間を補間する(0.5で中間)
transform.rotation = Quaternion.Slerp(rot, look, 0.5f);
```

| 操作 | 書き方 |
| --- | --- |
| 角度から作る | `Quaternion.Euler(x, y, z)` |
| 方向を向く | `Quaternion.LookRotation(dir)` |
| 合成 | `rotA * rotB`(順番で結果が変わる) |
| 補間 | `Quaternion.Slerp(a, b, t)` |

## つまずきやすい点

- 回転同士の合成は掛け算で、順番を変えると結果が変わる。足し算の感覚で書かない
- `transform.eulerAngles`で読み直した角度は、同じ向きでも表し方が一意でない。読み取った値を加工して戻すと向きが跳ぶことがある
- `Quaternion.LookRotation`にゼロベクトルを渡すと向きが定まらない。方向がゼロでないか先に確かめる

## 実装例(コード)

```csharp
using UnityEngine;

public class FaceTarget : MonoBehaviour
{
    [SerializeField] private Transform target;
    [SerializeField] private float speed = 2f;

    private void Update()
    {
        Vector3 dir = target.position - transform.position;
        if (dir.sqrMagnitude < 0.0001f) return;
        Quaternion goal = Quaternion.LookRotation(dir);
        // 割合で近づく補間。一定の角速度ではない
        transform.rotation = Quaternion.Slerp(
            transform.rotation, goal, speed * Time.deltaTime);
    }
}
```
