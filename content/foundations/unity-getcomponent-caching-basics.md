---
name: "GetComponentとキャッシュの基礎(Unity)"
category: ツール別
subcategory: Unity
summary: "同じオブジェクトのコンポーネントを取得する。毎フレーム探さず、最初に保持して使い回す。"
operationSteps:
  - label: "取得したい型を決める"
    note: "Rigidbodyなど、必要なコンポーネントの型を決める"
  - label: "Awakeで一度だけ取得する"
    note: "GetComponentで取得し、変数に保持する"
  - label: "更新では保持した物を使う"
    note: "探し直さず、保持した参照をそのまま使う"
  - label: "無い場合に備える"
    note: "TryGetComponentで、無いときに処理を分ける"
  - label: "取得回数を確認する"
    note: "60フレーム動かしても取得は最初の1回だけか見る"
visual:
  kind: bars
  question: "保持しておくと、GetComponentは何回呼ばれる?"
  max: 60
  unit: "回"
  scaleLabel: "60フレームでの取得回数(目盛りは0〜60回)"
  legend:
    - { key: bad, label: "毎フレーム探す", tone: pink, mark: "毎" }
    - { key: good, label: "保持して使い回す", tone: green, mark: "保" }
  bars:
    - { id: every, label: "毎回GetComponent", tone: pink }
    - { id: cached, label: "Awakeで保持", tone: green }
  steps:
    - short: "型を決める"
      values: { every: 0, cached: 0 }
      state: { every: bad, cached: good }
      verdict: "保持する変数を用意した。まだ取得は0回"
    - short: "Awakeで取得"
      values: { every: 0, cached: 1 }
      focus: [cached]
      verdict: "Awakeで1回だけ取得して保持する"
    - short: "更新で使う"
      values: { every: 10, cached: 1 }
      labels: { every: "10回", cached: "1回" }
      callout: { value: "10フレーム" }
      verdict: "10フレームで毎回探す側は10回、保持した側は1回のまま"
    - short: "無い場合"
      focus: [cached]
      verdict: "無い可能性がある型はTryGetComponentで分岐できる"
    - short: "60フレーム後"
      values: { every: 60, cached: 1 }
      labels: { every: "60回", cached: "1回" }
      callout: { value: "60フレーム" }
      verdict: "○ 60フレーム後も保持した側は1回。棒の長さの差がそのまま無駄の差"
  summary: "取得はAwakeで1回、使うのは保持した参照。毎フレーム探す書き方を避ける。"
tips:
  - "毎フレーム呼ばれる処理の中でGetComponentを呼ぶ書き方を見たら、保持に置き換えられないか疑う"
  - "子や親のコンポーネントは取得範囲が違うので、探す範囲を意図して選ぶ"
  - "取得結果がnullのまま使うとエラーになるので、付いているか先に確かめる"
---

## 概要

**GetComponent**は、同じGameObjectに付いたコンポーネントを取得する操作。取得は探す処理なので、毎フレーム呼ぶのではなく、最初に取得して変数に保持するのが基本。

## 基礎文法

```csharp
private Rigidbody rb;

private void Awake()
{
    rb = GetComponent<Rigidbody>(); // 最初に1回だけ取得
}

private void FixedUpdate()
{
    rb.AddForce(Vector3.up); // 保持した参照を使う。力の付与は物理更新側で行う
}
```

| 書き方 | 探す範囲 |
| --- | --- |
| `GetComponent<T>()` | 同じGameObject |
| `GetComponentInChildren<T>()` | 自分と子 |
| `GetComponentInParent<T>()` | 自分と親 |
| `TryGetComponent<T>(out var c)` | 同じGameObject。無ければfalse |

## つまずきやすい点

- 付いていない型を取得するとnullが返り、そのまま使うとエラーになる
- `Update`や`FixedUpdate`の中で毎回取得すると、探す処理が繰り返されて無駄になる
- 子や親を探す書き方は範囲が広い分、意図しない物を取得することがある

## 実装例(コード)

```csharp
using UnityEngine;

public class Jumper : MonoBehaviour
{
    private Rigidbody rb;

    private void Awake()
    {
        if (!TryGetComponent(out rb))
        {
            Debug.LogWarning("Rigidbodyが付いていない");
        }
    }

    public void Jump(float power)
    {
        if (rb != null) rb.AddForce(Vector3.up * power, ForceMode.Impulse);
    }
}
```
