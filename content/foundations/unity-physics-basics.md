---
name: Unity物理エンジンの基礎(Rigidbody/Collider)
category: ツール別
subcategory: Unity
masteryBadge: done
summary: オブジェクトに物理的な振る舞いを与えるRigidbodyと、当たり判定の形状を定義するColliderの役割分担。
operationSteps:
  - label: "Colliderで形を決める"
    note: "当たり判定の形を、Colliderで設定する"
  - label: "Rigidbodyで物理を与える"
    note: "重力や力に反応するようにする"
  - label: "衝突が検知される"
    note: "ぶつかると、OnCollisionEnterなどが呼ばれる"
  - label: "物理の更新に合わせて動かす"
    note: "FixedUpdateで、力を加える"
  - label: "質量や摩擦を調整する"
    note: "動きの手応えを、調整する"
visual:
  columns:
    - id: static
      label: Colliderのみ
      tag: STATIC
      tone: gray
      units:
        cols: 3
        count: 6
        label: 静的な障害物
    - id: dynamic
      label: Rigidbody+Collider
      tag: DYNAMIC
      tone: green
      units:
        cols: 3
        count: 6
        label: 物理で動く
    - id: trigger
      label: Is Trigger(相手にRigidbodyあり)
      tag: TRIGGER
      tone: cyan
      units:
        cols: 3
        count: 6
        label: 重なり検知のみ(Rigidbody付きなら物理で動く)
  kind: compare
  question: Colliderだけ、Rigidbody付き、Triggerでは、ぶつかったとき何が起きる?
  steps:
    - cells:
        dynamic:
          lit: 2
          text: 形だけある
        static:
          lit: 2
          text: 形だけある
        trigger:
          lit: 2
          text: 形だけある
      short: 形を決める
      verdict: Collider で当たり判定の形を決める。この時点ではまだ動かない
    - cells:
        dynamic:
          lit: 6
          mark: good
          text: 落下・衝突で止まる
        static:
          lit: 2
          mark: fair
          text: △ 動かない壁
        trigger:
          lit: 2
          mark: fair
          text: △ すり抜ける
      short: 物理を与える
      verdict: ○ Rigidbody を付けたものだけが重力や力に反応して落下する
    - cells:
        dynamic:
          lit: 6
          mark: good
          text: OnCollisionEnter
        static:
          lit: 3
          text: 相手を押し返す
        trigger:
          lit: 4
          mark: good
          text: OnTriggerEnter
      short: 衝突検知
      verdict: ぶつかると OnCollisionEnter、重なると OnTriggerEnter が呼ばれる
    - cells:
        dynamic:
          lit: 6
          mark: good
          text: AddForceで加速
        static:
          lit: 2
          text: 力は効かない
        trigger:
          lit: 2
          text: 押し返しなし
      short: FixedUpdate
      verdict: 力は FixedUpdate で加える。Update で加えるとフレームレートで効きが変わる
    - cells:
        dynamic:
          lit: 6
          mark: good
          text: 重さで動きが変わる
        static:
          lit: 3
          text: 摩擦の相手になる
        trigger:
          lit: 4
          text: 検知だけ調整
      short: 質量・摩擦
      verdict: 質量と摩擦で手応えを調整する。高速な弾は静的な壁に対しては Continuous でトンネリングを防ぎやすくなり、動く相手には Continuous Dynamic 等も検討する
  summary:
    columns:
      - Colliderのみ
      - Rigidbody+Collider
      - Is Trigger(相手にRigidbodyあり)
    rows:
      - cells:
          - × 静止
          - ○ 物理で動く
          - △ すり抜ける(Rigidbody付きは動く)
        label: 動き
      - cells:
          - ○ 両側で検知(相手にRigidbodyが必要)
          - ○ OnCollisionEnter
          - ○ OnTriggerEnter
        label: 通知
tips:
  - Rigidbody付きの位置を transform.position で直接書き換えず、AddForce や MovePosition で動かす
  - 物理のコードは FixedUpdate に置き、フレームレートが変わっても挙動がぶれないか確かめる
  - 高速な弾が薄い静的な壁をすり抜けるときは Continuous にし、動く相手には Continuous Dynamic 等も負荷と見比べる
---

## 概要

Unityの物理挙動は、主に「Rigidbody」(重力・力・衝突による動きの計算を担うコンポーネント)と「Collider」(当たり判定の形状を定義するコンポーネント)の組み合わせで実現される。GameObjectにこの2つを追加することで、物理エンジンによる自動的な落下・衝突検知が機能するようになる(跳ね返りはPhysics MaterialのBouncinessを設定したときだけ起きる)。

## 基礎文法

```csharp
// Rigidbodyに力を加えて動かす(直接Transformを書き換えない)
Rigidbody rb = GetComponent<Rigidbody>();
rb.AddForce(Vector3.up * jumpForce, ForceMode.Impulse);

void OnCollisionEnter(Collision collision)
{
    Debug.Log($"{collision.gameObject.name}と衝突した");
}
```

- Collider単体(Rigidbodyなし)は「静的な障害物」として扱われる
- Rigidbody + Colliderの組み合わせは「物理演算で動くオブジェクト」として扱われる
- Colliderの`Is Trigger`にチェックを入れると、物理的な押し返しは発生せず、重なりの検知(`OnTriggerEnter`)だけが行われる。Is TriggerはRigidbodyの有無とは独立で、Rigidbody付きTriggerは重力や力で動き、双方ともRigidbodyが無ければ`OnTriggerEnter`は呼ばれない

## つまずきやすい点

- Rigidbodyが付いたオブジェクトの位置を、`transform.position`で直接書き換えると、物理エンジンの計算と競合し、不自然な挙動(すり抜け、振動)を起こすことがある。物理演算下のオブジェクトは`AddForce`や`MovePosition`のような専用のAPIで動かすのが基本
- 物理演算の更新は、通常のフレーム更新(`Update`)とは別の固定間隔(`FixedUpdate`)で行われる。物理挙動に関わるコードを`Update`に書くと、フレームレートによって物理挙動の一貫性が崩れることがある
- 高速で移動するオブジェクト(弾丸等)は、1フレームの間に薄い障害物をすり抜けてしまうことがある(トンネリング)。Rigidbodyの「Collision Detection」設定を「Continuous」に変更することで静的な壁に対しては軽減できるが(動く相手では相手側の設定次第)、計算コストとのトレードオフがある

## 実装例(コード)

```csharp
void FixedUpdate() // 物理関連の処理はFixedUpdateに書く
{
    rb.MovePosition(rb.position + velocity * Time.fixedDeltaTime);
}
```
