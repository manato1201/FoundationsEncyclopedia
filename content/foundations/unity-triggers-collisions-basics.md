---
name: "トリガーとコリジョンの違い(Unity)"
category: ツール別
subcategory: "Unity"
summary: "コリジョンは物理的にぶつかり、トリガーは通り抜けながら、入ったことだけを知らせる。"
operationSteps:
  - label: "コライダーを付ける"
    note: "判定に使う、形(コライダー)を付ける"
  - label: "ぶつけたいならコリジョンにする"
    note: "Is Triggerをオフのまま。物理的にぶつかり、OnCollisionEnterが呼ばれる"
  - label: "通り抜けたいならトリガーにする"
    note: "Is Triggerをオンにする。通り抜けて、OnTriggerEnterが呼ばれる"
  - label: "Rigidbodyの有無を確認する"
    note: "どちらも、片方にRigidbodyがないと、イベントが呼ばれない"
  - label: "イベントの中で処理する"
    note: "入った相手を調べて、ダメージやアイテム取得などの処理を行う"
visual:
  columns:
    - id: collision
      label: コリジョン
      tag: COLLISION
      tone: blue
      units:
        cols: 4
        count: 8
        label: 進んだマス
    - id: trigger
      label: トリガー
      tag: TRIGGER
      tone: green
      units:
        cols: 4
        count: 8
        label: 進んだマス
  kind: compare
  question: プレイヤーが近づいたとき、コリジョンとトリガーはどう違う?
  steps:
    - cells:
        collision:
          lit: 0
          note: Is Triggerで決まる
          text: 形(コライダー)を付ける
        trigger:
          lit: 0
          note: Is Triggerで決まる
          text: 形(コライダー)を付ける
      short: コライダーを付ける
      verdict: どちらもまずコライダーを付ける。違いはIs Triggerのオン・オフ
    - cells:
        collision:
          lit: 3
          mark: good
          note: OnCollisionEnter
          order: row
          text: ぶつかって止まる
        trigger:
          lit: 0
          text: まだ何も起きない
      short: コリジョン
      verdict: ○ Is Triggerオフなら物理的にぶつかり、3マス目で止まってOnCollisionEnterが呼ばれる
    - cells:
        collision:
          lit: 3
          text: ぶつかって止まったまま
        trigger:
          lit: 8
          mark: good
          note: OnTriggerEnter
          order: row
          text: 通り抜けて検知だけ
      short: トリガー
      verdict: ○ Is Triggerオンなら8マス通り抜け、入ったことだけOnTriggerEnterで知らせる
    - cells:
        collision:
          lit: 3
          mark: poor
          text: Rigidbody無しでは呼ばれない
        trigger:
          lit: 8
          mark: poor
          text: Rigidbody無しでは呼ばれない
      short: Rigidbody確認
      verdict: × どちらも、片方にRigidbodyがないとイベントは呼ばれない
    - cells:
        collision:
          lit: 3
          mark: fair
          note: 相手を調べて処理
          text: ダメージなど物理の反応
        trigger:
          lit: 8
          mark: good
          note: CompareTagで相手を確認
          text: コイン取得・エリア判定
      short: イベントで処理
      verdict: イベントの中で入った相手を調べ、ダメージやアイテム取得の処理を行う
  summary:
    columns:
      - 挙動
      - イベント
      - 向く用途
    note: どちらも片方にRigidbodyが必要。
    rows:
      - cells:
          - ぶつかって止まる
          - OnCollisionEnter
          - 壁・床・物理の反応
        label: コリジョン
      - cells:
          - 通り抜ける
          - OnTriggerEnter
          - 取得アイテム・エリア判定
        label: トリガー
    title: コリジョンとトリガー
tips:
  - イベントが呼ばれないときは、どちらか一方にRigidbodyが付いているか最初に確かめる
  - 通り抜けるはずがぶつかるときは、Is Triggerがオンになっているか確かめるとよい
  - 取得アイテムは、OnTriggerEnterで相手のタグを確かめてから消す形にすると誤判定を防げる
---

## 概要

Unityの当たり判定は、**コリジョン**と**トリガー**がある。コリジョンは、物理的にぶつかって、跳ね返ったり止まったりする。トリガーは、**通り抜けられる**が、入ったことを検知できる。取得アイテムや、エリアの判定に向く。

## 基礎文法

| 種類 | 挙動 | イベント |
| --- | --- | --- |
| コリジョン | ぶつかって止まる・跳ね返る | OnCollisionEnter など |
| トリガー | 通り抜ける | OnTriggerEnter など |

## つまずきやすい点

- 2つのオブジェクトのどちらにも、Rigidbodyがないと、イベントは呼ばれない(少なくとも一方に必要)
- トリガーにしたつもりが、Is Triggerがオフだと、物理的にぶつかってしまう
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```csharp
using UnityEngine;

public class Coin : MonoBehaviour
{
    private void OnTriggerEnter(Collider other)
    {
        if (other.CompareTag("Player"))
        {
            Destroy(gameObject);  // コインを取得して消す
        }
    }
}
```
