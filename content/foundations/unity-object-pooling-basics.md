---
name: オブジェクトプーリングの基礎
category: ツール別
subcategory: Unity
masteryBadge: done
summary: オブジェクトの生成・破棄を繰り返す代わりに、使い回すことでGCの負荷を減らす最適化テクニック。
operationSteps:
  - label: "最初にまとめて作っておく"
    note: "必要な数の、オブジェクトを、あらかじめ生成する"
  - label: "使わないものは無効にして待機させる"
    note: "プールの中で、非アクティブにして、保管する"
  - label: "必要なときにプールから取り出す"
    note: "新しく作らず、待機中のものを、有効にして使う"
  - label: "使い終わったらプールへ戻す"
    note: "破棄せず、無効にして、プールへ返す"
  - label: "足りなければ増やす"
    note: "空きがなければ、新しく作るか、待つ"
visual:
  items:
    - id: b1
      label: 弾1
    - id: b2
      label: 弾2
    - id: b3
      label: 弾3
    - id: b4
      label: 弾4
    - id: b5
      label: 弾5(新規)
  kind: zones
  legend:
    - key: idle
      label: 待機中
      mark: 待
      tone: gray
    - key: active
      label: 使用中
      mark: 使
      tone: green
  question: 弾を毎回生成・破棄する代わりにプールで使い回すと、弾はどこを回る?
  steps:
    - place:
        b1: pool
        b2: pool
        b3: pool
        b4: pool
      short: まとめて生成
      state:
        b1: idle
        b2: idle
        b3: idle
        b4: idle
      verdict: 最初に弾を4発まとめて作り、プールに置く
    - short: 無効で待機
      verdict: 使わない弾は SetActive(false) で非表示のまま保管される
      zoneFocus:
        - pool
    - highlight:
        - b1
        - b2
      place:
        b1: field
        b2: field
      short: 取り出す
      state:
        b1: active
        b2: active
      verdict: ○ 発射時は新規生成せず、待機中の弾を有効化して使う
    - highlight:
        - b1
      place:
        b1: pool
      short: 戻す
      state:
        b1: idle
      verdict: 当たり終わった弾は破棄せず、無効化してプールへ返す
    - highlight:
        - b5
      place:
        b1: field
        b3: field
        b4: field
        b5: field
      short: 足りなければ増やす
      state:
        b1: active
        b3: active
        b4: active
        b5: active
      verdict: △ 残りの待機分も取り出して4発とも使用中になると空きが尽き、5発目は新規生成に落ちる。最大同時数を賄える個数を用意する
  summary: 生成と破棄の繰り返しを、待機と使用の往復に変えるのがプーリング。
  zones:
    - id: pool
      label: プール(待機)
      note: 非アクティブ
    - id: field
      label: 画面上(使用中)
      note: アクティブ
tips:
  - 借りるたびに位置・速度・体力を初期化する規約を決め、前回の状態が残る不具合を防ぐ
  - 自作する前に標準の ObjectPool<T> で足りるか確かめ、車輪の再発明を避けるとよい
  - 最大同時発射数を見積もって初期個数を決め、枯渇して新規生成が走っていないか確かめる
---

## 概要

オブジェクトプーリングは、弾丸やエフェクトのように頻繁に生成・破棄されるオブジェクトを、実際には破棄せず「非表示にして再利用可能な状態で保持」し、次に必要になったときに使い回す最適化テクニック。[ガベージコレクションの基礎](/foundations/java-garbage-collection-basics)で触れた「短命なオブジェクトの大量生成がGCの負荷を上げる」問題への、ゲーム開発における代表的な対策。

## 基礎文法

```csharp
using System.Collections.Generic;
using UnityEngine;

public class BulletPool
{
    private readonly Bullet bulletPrefab;
    private Queue<Bullet> pool = new();

    public BulletPool(Bullet bulletPrefab)
    {
        this.bulletPrefab = bulletPrefab;
    }

    public Bullet Rent()
    {
        if (pool.Count > 0)
        {
            var bullet = pool.Dequeue();
            bullet.gameObject.SetActive(true);
            return bullet;
        }
        return Object.Instantiate(bulletPrefab).GetComponent<Bullet>();
    }

    public void Return(Bullet bullet)
    {
        bullet.gameObject.SetActive(false);
        pool.Enqueue(bullet);
    }
}
```

## つまずきやすい点

- プールから取り出したオブジェクトの状態(位置、速度、体力等)を明示的にリセットし忘れると、前回使用時の状態が残ったまま再利用され、意図しないバグの原因になる。「借りる時に必ず初期化する」という規約をチームで徹底する必要がある
- Unity 2021以降に導入された標準の`ObjectPool<T>`クラスを使うと、上記のような自作の仕組みを一から実装する必要がなくなる。既存の標準機能を知らずに車輪の再発明をしてしまうことがある
- プールのサイズ(あらかじめ何個生成しておくか)を適切に見積もらないと、瞬間的に大量のオブジェクトが必要になった際にプールが枯渇し、結局その場で新規生成(Instantiate)が発生してしまい、最適化の効果が薄れることがある

## 実装例(コード)

```csharp
// UnityEngine.Pool名前空間の標準ObjectPoolを使う例
using UnityEngine.Pool;

var pool = new ObjectPool<Bullet>(
    createFunc: () => Instantiate(bulletPrefab).GetComponent<Bullet>(),
    actionOnGet: (b) => b.gameObject.SetActive(true),
    actionOnRelease: (b) => b.gameObject.SetActive(false)
);
```
