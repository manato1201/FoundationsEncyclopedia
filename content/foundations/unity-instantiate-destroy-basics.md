---
name: "InstantiateとDestroyの基礎(Unity)"
category: ツール別
subcategory: Unity
summary: "実行中にオブジェクトを複製して増やし、不要になったら破棄する。生成と消滅の基本操作。"
operationSteps:
  - label: "複製元を用意する"
    note: "プレハブなど、複製元のオブジェクトを用意する"
  - label: "Instantiateで複製する"
    note: "位置と回転を指定して、シーンに複製を作る"
  - label: "複製を操作する"
    note: "戻り値を受け取り、複製側のコンポーネントを設定する"
  - label: "Destroyで破棄する"
    note: "不要になった複製を破棄する。遅延秒数も指定できる"
  - label: "残りを確認する"
    note: "複製元は残り、破棄した複製だけが消えることを見る"
visual:
  kind: zones
  question: "複製と破棄で、オブジェクトの数はどう変わる?"
  legend:
    - { key: template, label: "複製元", tone: blue, mark: "元" }
    - { key: alive, label: "シーンに存在", tone: green, mark: "有" }
  zones:
    - { id: asset, label: "複製元", note: "プレハブ" }
    - { id: scene, label: "シーン", note: "実行中" }
  items:
    - { id: prefab, label: "弾プレハブ" }
    - { id: c1, label: "弾1" }
    - { id: c2, label: "弾2" }
    - { id: c3, label: "弾3" }
  steps:
    - short: "複製元"
      place: { prefab: asset, c1: null, c2: null, c3: null }
      state: { prefab: template }
      callout: { value: "シーンに0発", label: "複製元だけ" }
      verdict: "複製元が1つあるだけ。シーンの弾はまだ0発"
    - short: "複製する"
      place: { c1: scene, c2: scene, c3: scene }
      state: { c1: alive, c2: alive, c3: alive }
      callout: { value: "シーンに3発", label: "Instantiate×3" }
      verdict: "Instantiateを3回呼ぶと、弾が3発シーンに増える"
    - short: "操作する"
      highlight: [c1, c2, c3]
      verdict: "戻り値の弾1〜3をそれぞれ操作できる。複製元は変わらない"
    - short: "破棄する"
      place: { c1: null }
      callout: { value: "残り2発", label: "弾1をDestroy" }
      verdict: "弾1をDestroyすると消える。残りは弾2・弾3の2発"
    - short: "確認"
      highlight: [prefab, c2, c3]
      callout: { value: "残り2発", label: "複製元も残る" }
      verdict: "○ 複製元と弾2・弾3が残る。破棄は指定した複製だけに効く"
  summary: "Instantiateは複製元を残して複製を増やし、Destroyは指定した物だけを消す。"
tips:
  - "頻繁に生成・破棄する物は、プーリングで使い回すと負荷を抑えられる"
  - "Destroyはその場で即座に消えるわけではないので、直後の参照に注意する"
  - "複製の戻り値を受け取らないと、その場で設定できず、後から探し直す必要がある"
---

## 概要

**Instantiate**はオブジェクトを複製してシーンに増やす操作、**Destroy**は不要になったオブジェクトを破棄する操作。弾や敵の出現のように、実行中に数が変わる物に使う。

## 基礎文法

```csharp
// プレハブを位置と回転を指定して複製する
GameObject bullet = Instantiate(bulletPrefab, muzzle.position, muzzle.rotation);

// 3秒後に破棄する
Destroy(bullet, 3f);

// そのまま破棄する
Destroy(gameObject);
```

| 操作 | 意味 |
| --- | --- |
| `Instantiate(prefab, pos, rot)` | 複製を作り、戻り値で受け取る |
| `Destroy(obj)` | 破棄する |
| `Destroy(obj, 秒)` | 指定秒後に破棄する |

## つまずきやすい点

- `Destroy`は呼ばれた瞬間に即座に消えるのではなく、そのフレームの終わりに破棄される。ただし`== null`の判定では破棄済みとして扱われるため、直後の参照の扱いに注意する
- 生成と破棄を毎フレーム繰り返すと負荷になる。弾のような物はオブジェクトプーリングで使い回す
- 複製元のプレハブ自体は変わらない。設定を変えたいのは複製側であることを取り違えない

## 実装例(コード)

```csharp
using UnityEngine;

public class Shooter : MonoBehaviour
{
    [SerializeField] private GameObject bulletPrefab;
    [SerializeField] private Transform muzzle;

    public void Shoot()
    {
        GameObject bullet = Instantiate(
            bulletPrefab, muzzle.position, muzzle.rotation);
        Destroy(bullet, 3f); // 3秒で自動的に消える
    }
}
```
