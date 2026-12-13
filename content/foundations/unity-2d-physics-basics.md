---
name: "2D物理の基礎(Unity)"
category: ツール別
subcategory: Unity
summary: "Rigidbody2DとCollider2Dで、2D専用の物理演算を使う。3D用とは別系統のコンポーネント。"
operationSteps:
  - label: "2D用の部品を付ける"
    note: "Rigidbody2DとCollider2D系を付ける。3D用とは混ざらない"
  - label: "動き方(Body Type)を選ぶ"
    note: "重力で動くか、固定か、スクリプトで動かすか選ぶ"
  - label: "重力の効きを調整する"
    note: "Gravity Scaleで、物ごとに重力の強さを変える"
  - label: "力や速度で動かす"
    note: "速度を設定するか、力を加えて動かす"
  - label: "当たり判定を確認する"
    note: "2D同士の衝突が起きているか、実行して見る"
visual:
  kind: graph
  question: "2Dと3Dの部品を混ぜると、なぜ当たらない?"
  legend:
    - { key: sys2, label: "2Dの系統", tone: green, mark: "2" }
    - { key: sys3, label: "3Dの系統", tone: blue, mark: "3" }
    - { key: hit, label: "同じ系統で当たる", tone: violet, mark: "当" }
    - { key: miss, label: "系統が違い当たらない", tone: pink, mark: "×" }
  nodes:
    - { id: rb2, label: "Rigidbody2D", x: 24, y: 16 }
    - { id: col2, label: "Collider2D", x: 24, y: 84 }
    - { id: rb, label: "Rigidbody", x: 76, y: 16 }
    - { id: col, label: "Collider", x: 76, y: 84 }
  edges:
    - { from: rb2, to: col2 }
    - { from: rb, to: col }
    - { id: cross, from: col2, to: col, label: "×" }
  steps:
    - short: "部品を付ける"
      nodes: { rb2: sys2, col2: sys2, rb: sys3, col: sys3 }
      focus: [rb2, col2, rb, col]
      verdict: "左が2Dの組、右が3Dの組。名前の末尾の2Dで見分ける"
    - short: "動き方を選ぶ"
      notes: { rb2: "Body Type 3種", rb: "通常・Kinematic" }
      focus: [rb2, rb]
      verdict: "2DはDynamic・Kinematic・Staticの3種類から動き方を選ぶ"
    - short: "重力を調整"
      notes: { rb2: "Gravity Scale", rb: "重力の有無が中心" }
      focus: [rb2]
      verdict: "2Dは物ごとに重力の倍率を変えられる。0にすれば浮く"
    - short: "動かす"
      edges: { "rb2>col2": hit, "rb>col": hit }
      notes: { col2: "速度と力で動く", col: "速度と力で動く" }
      focus: [col2, col]
      verdict: "縦の線は同じ系統の組。衝突判定はCollider同士で行われる"
    - short: "当たり確認"
      edges: { cross: miss }
      focus: [col2, col]
      verdict: "○ 横の組（2Dと3D）は衝突しない。系統をそろえる"
  summary: "2D物理はRigidbody2DとCollider2Dの別系統。3D用と混ぜると当たらない。"
tips:
  - "当たらないときは、両方の部品が2D系か3D系かそろっているか先に見る"
  - "地面のような固定物はStaticにすると、動く物との判定が安定する"
  - "位置を直接書き換えると物理と競合するので、速度や力で動かす"
---

## 概要

Unityの物理は2D用と3D用で別系統になっている。2Dゲームでは**Rigidbody2D**と**Collider2D**系(BoxCollider2D、CircleCollider2Dなど)を使う。

## 基礎文法

```csharp
[SerializeField] private Rigidbody2D rb;

rb.gravityScale = 1f;              // 重力の倍率。0で浮く
rb.linearVelocity = new Vector2(3f, 0f); // 速度を設定(Unity 6以降。旧版はvelocity)
rb.AddForce(Vector2.up * 5f, ForceMode2D.Impulse); // 力を加える
```

| Body Type | 意味 |
| --- | --- |
| Dynamic | 重力と力で動く。主人公や落ちる物 |
| Kinematic | 物理では動かず、スクリプトで動かす |
| Static | 固定。地面や壁 |

## つまずきやすい点

- 2D用と3D用の部品同士は衝突しない。「当たらない」原因としてまず系統の混在を疑う
- `transform.position`を直接書き換えると物理演算と競合し、すり抜けや震えの原因になる
- 速度のプロパティ名はUnityのバージョンで変わることがある。使っている版の名前を確認する

## 実装例(コード)

```csharp
using UnityEngine;

public class Player2D : MonoBehaviour
{
    [SerializeField] private Rigidbody2D rb;
    [SerializeField] private float moveSpeed = 3f;
    [SerializeField] private float jumpPower = 6f;

    // xは入力側から-1〜1で渡す
    public void Move(float x)
    {
        rb.linearVelocity = new Vector2(x * moveSpeed, rb.linearVelocity.y);
    }

    public void Jump()
    {
        rb.AddForce(Vector2.up * jumpPower, ForceMode2D.Impulse);
    }
}
```
