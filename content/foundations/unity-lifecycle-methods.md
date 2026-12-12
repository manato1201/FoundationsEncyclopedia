---
name: MonoBehaviourのライフサイクル(呼ばれる順序)
category: ツール別
subcategory: Unity
summary: Awake・Start・Update などが呼ばれる順序を知って、初期化と毎フレームの処理を正しい場所に書く。
operationSteps:
  - label: Awake が呼ばれる
    note: オブジェクトが読み込まれたときに、1回呼ばれる。自分自身の初期化に使う
  - label: OnEnable が呼ばれる
    note: オブジェクトが有効になるたびに呼ばれる。イベントの登録などに使う
  - label: Start が呼ばれる
    note: 最初のUpdateの前に、1回呼ばれる。通常はほかのオブジェクトのAwakeが終わったあとなので、参照して初期化できる(相手が非アクティブな場合は除く)
  - label: FixedUpdate と Update が繰り返される
    note: FixedUpdate は一定間隔(物理の更新用)、Update は毎フレーム呼ばれる
  - label: LateUpdate が呼ばれる
    note: すべてのUpdateが終わったあとに呼ばれる。カメラの追従など、動きが終わったあとの処理に使う
  - label: OnDisable と OnDestroy が呼ばれる
    note: 無効になるとき・破棄されるときの後始末(イベントの解除など)を行う
quiz:
  - question: "物理演算に関わる処理を書くのに向いているメソッドはどれか"
    choices:
      - "Update"
      - "FixedUpdate"
      - "Start"
    answer: 1
    explanation: "FixedUpdateは一定の間隔で呼ばれるので、物理演算の処理に向く。"
visual:
  kind: tree
  mode: stack
  question: "MonoBehaviour のメソッドは、どの順で呼ばれる?"
  valueLabel: "呼ばれる回数"
  legend:
    - { key: done, label: "呼ばれた", tone: green, mark: "✓" }
  items:
    - { id: awake, label: "Awake", note: "自分の初期化" }
    - { id: enable, label: "OnEnable", note: "イベントの登録" }
    - { id: start, label: "Start", note: "他を参照する初期化" }
    - { id: fixed, label: "FixedUpdate", note: "物理の更新" }
    - { id: update, label: "Update", note: "毎フレームの処理" }
    - { id: late, label: "LateUpdate", note: "カメラの追従など" }
    - { id: disable, label: "OnDisable", note: "イベントの解除" }
    - { id: destroy, label: "OnDestroy", note: "破棄の後始末" }
  steps:
    - short: "Awake"
      run: [awake]
      state: { awake: done }
      values: { awake: "1 回" }
      verdict: "読み込まれたときに 1 回"
    - short: "OnEnable"
      run: [enable]
      state: { enable: done }
      values: { enable: "有効になるたび" }
      verdict: "有効になるたびに呼ばれる"
    - short: "Start"
      run: [start]
      state: { start: done }
      values: { start: "1 回" }
      verdict: "最初の Update の直前に 1 回。通常はほかの Awake が終わっている(相手が非アクティブな場合は除く)"
    - short: "Update"
      run: [fixed, update]
      loop: [fixed, update]
      state: { fixed: done, update: done }
      values: { fixed: "一定間隔(既定 0.02 秒)", update: "毎フレーム" }
      verdict: "FixedUpdate は一定間隔でフレームにより0回〜複数回、Update は毎フレーム呼ばれる"
    - short: "LateUpdate"
      run: [late]
      loop: [late]
      state: { late: done }
      values: { late: "毎フレーム" }
      verdict: "すべての Update が終わったあと。動いたあとの処理に使う"
    - short: "後始末"
      run: [disable, destroy]
      state: { disable: done, destroy: done }
      values: { disable: "無効になるたび", destroy: "1 回" }
      verdict: "無効になるとき・破棄されるときの後始末"
  summary: "Awake → OnEnable → Start → (FixedUpdateは一定間隔で0回〜複数回、Update → LateUpdateは毎フレーム) → OnDisable → OnDestroy。"
tips:
  - ほかのオブジェクトを参照する初期化は、通常相手のAwakeが終わったStart側に書くとよい
  - 移動にはTime.deltaTimeを掛けて、フレームレートで速さが変わらないようにする
  - OnEnableで登録したイベントは、OnDisableで必ず解除する対にして書くとよい
---

## 概要

Unityの`MonoBehaviour`は、決まった順序で特定のメソッドが呼ばれる。この**ライフサイクル**を理解すると、初期化・毎フレームの処理・後始末を、正しい場所に書ける。

## 基礎文法

| メソッド | いつ呼ばれるか |
| --- | --- |
| Awake | 読み込み時に1回(自分自身の初期化) |
| OnEnable | 有効になるたびに |
| Start | 最初のUpdateの前に1回(他の参照を使う初期化) |
| FixedUpdate | 一定間隔で(物理の更新) |
| Update | 毎フレーム |
| LateUpdate | すべてのUpdateのあとで |
| OnDisable / OnDestroy | 無効になるとき / 破棄されるとき |

## つまずきやすい点

- 別のオブジェクトを参照する初期化を`Awake`で行うと、相手の`Awake`がまだ終わっていないことがある。参照は`Start`で使う
- `Update`は、フレームレートによって呼ばれる回数が変わる。移動などは、`Time.deltaTime`を掛けて、速さをそろえる
- `OnEnable`で登録したイベントは、`OnDisable`で必ず解除する。解除し忘れると、破棄されたオブジェクトが呼ばれる原因になる

## 実装例(コード)

```csharp
using UnityEngine;

public class Mover : MonoBehaviour
{
    [SerializeField] private float speed = 3f;

    private void Update()
    {
        transform.Translate(Vector3.forward * (speed * Time.deltaTime));
    }
}
```
