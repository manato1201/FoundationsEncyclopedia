---
name: CharacterControllerの基礎
category: ツール別
subcategory: Unity
summary: 物理演算の力ではなく、移動量を指定して衝突を解決しながら動かすキャラクター用コンポーネント。段差や坂の扱いを設定できる。
operationSteps:
  - label: CharacterControllerを付ける
    note: カプセル形状の判定を持ち、Rigidbodyの力では動かない
  - label: 入力から移動方向を作る
    note: 向きと入力を合成し、水平方向の速度を決める
  - label: 重力を自分で積み上げる
    note: 落下速度を変数に保持し、接地したら小さな値に戻す
  - label: Moveで移動させる
    note: 移動量を渡すと壁や床との衝突を解決して進む
  - label: isGroundedで接地を確認する
    note: Moveの結果として接地状態と衝突方向が得られる
visual:
  kind: sequence
  question: Moveを呼ぶと、入力・重力・衝突はどう処理される?
  legend:
    - { key: move, label: 移動の指示, tone: blue, mark: 移 }
    - { key: hit, label: 衝突の解決, tone: amber, mark: 衝 }
    - { key: grounded, label: 接地している, tone: green, mark: 地 }
  actors:
    - { id: script, label: スクリプト }
    - { id: controller, label: Controller }
    - { id: world, label: 壁と床 }
  messages:
    - { id: m1, from: script, to: controller, label: "付ける", note: "カプセル判定", key: move }
    - { id: m2, from: script, to: script, label: "入力→方向", note: "水平の速度", key: move }
    - { id: m3, from: script, to: script, label: "重力を加算", note: "落下速度", key: move }
    - { id: m4, from: script, to: controller, label: "Move(量)", note: "1フレーム分", key: move }
    - { id: m5, from: controller, to: world, label: "衝突を解決", note: "壁・床", key: hit }
    - { id: m6, from: controller, to: script, label: "接地を返す", note: "isGrounded", key: hit }
  steps:
    - short: 付ける
      send: [m1]
      verdict: CharacterControllerを付ける。カプセル形状の判定を持ち、Rigidbodyの力では動かない
    - short: 入力
      send: [m2]
      verdict: 入力から水平方向の移動方向を作る。まだオブジェクトは動いていない
    - short: 重力
      send: [m3]
      verdict: 重力は自動では付かない。落下速度を自分で積み上げて移動量に含める
    - short: Move
      send: [m4]
      verdict: Moveに1フレーム分の移動量を渡す。Transformを直接動かすのとは違う
    - short: 接地確認
      send: [m5, m6]
      state: { script: grounded }
      verdict: ○ 壁で止まり床に乗り、Moveの戻り値とisGroundedで接地が分かる
  summary: 移動量を渡して衝突解決を任せる方式。重力と接地判定はスクリプト側の責任。
tips:
  - 接地判定が不安定なときは、接地中も下向きの小さな速度を保っているか確かめる
  - Transformを直接書き換えると衝突解決を通らない。移動はMove経由に寄せるとよい
  - 坂を登れない場合はSlope LimitとStep Offsetの設定を確かめる
---

## 概要

**CharacterController**は、プレイヤーキャラクターのような「思いどおりに動かしたいが、壁や床にはぶつかってほしい」対象のためのコンポーネント。Rigidbodyに力を加える方式ではなく、毎フレーム移動量を指定し、衝突を解決しながら進める。

物理演算全般は[Unityの物理演算](/foundations/unity-physics-basics)、力で動かす方式は[Rigidbodyの力](/foundations/unity-rigidbody-forces-basics)を参照。押し合ったり吹き飛んだりする物理らしい挙動が要る対象にはRigidbody、操作感を優先する主人公にはCharacterController、という使い分けが多い。

## 仕組み

- 判定形状はカプセルで、半径・高さ・中心位置を設定する
- `Move(移動量)` を呼ぶと、壁に沿って滑り、床の上に止まるよう位置が調整される
- `Step Offset` の範囲の段差は乗り越え、`Slope Limit` より急な坂は登れない
- 重力は自動で付かない。落下速度を変数に保持し、毎フレーム加算して移動量に含める
- `Move` の戻り値 `CollisionFlags` と `isGrounded` で、床・天井・側面のどこに触れたかが分かる
- 他のRigidbodyを押す力は持たない。押したい場合は衝突コールバック側で力を加える実装が要る

具体例として、階段を登る場面では、段差がStep Offset以下なら引っかからずに進める。逆に大きすぎると、意図しない段差まで乗り越えてしまう。

## 実装例(コード)

```csharp
using UnityEngine;

[RequireComponent(typeof(CharacterController))]
public class PlayerMove : MonoBehaviour
{
    [SerializeField] private float speed = 4f;
    [SerializeField] private float gravity = -20f;

    private CharacterController controller;
    private float verticalVelocity;

    private void Awake()
    {
        controller = GetComponent<CharacterController>();
    }

    private void Update()
    {
        float x = Input.GetAxisRaw("Horizontal");
        float z = Input.GetAxisRaw("Vertical");
        Vector3 input = transform.right * x + transform.forward * z;
        // 斜め入力で速くならないよう、長さが1を超えたらそろえる
        if (input.sqrMagnitude > 1f) input.Normalize();
        Vector3 horizontal = input * speed;

        if (controller.isGrounded && verticalVelocity < 0f)
        {
            // 接地中は小さな下向き速度を保ち、接地判定を安定させる
            verticalVelocity = -2f;
        }
        verticalVelocity += gravity * Time.deltaTime;

        Vector3 velocity = horizontal + Vector3.up * verticalVelocity;
        controller.Move(velocity * Time.deltaTime);
    }
}
```

入力は旧Input Managerの軸名を使った例。Input Systemを使う場合は入力の取得部分だけ差し替える。

## よくある誤解

- **「付けただけで重力で落ちる」**: 落ちない。重力はスクリプトで移動量に含める
- **「Rigidbodyと併用して力を受ける」**: 基本はどちらか一方。CharacterControllerは力では動かない
- **「isGroundedは常に正確」**: Moveを呼んだ結果として更新されるため、呼ぶ前の値や、接地中に下向き速度が0の場合に不安定になることがある

## まとめ

CharacterControllerは「移動量を指定し、衝突解決を任せる」方式。段差・坂・接地の扱いを設定でき、重力とジャンプはスクリプト側で組み立てる。
