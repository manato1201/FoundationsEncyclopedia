---
name: "メモリとGC(ガベージコレクション)の基礎(Unity)"
category: ツール別
subcategory: "Unity"
summary: "不要なメモリの確保を減らして、GCによる一時的なカクつきを防ぐ。"
operationSteps:
  - label: "メモリの確保が起きる場所を知る"
    note: "newでの生成、文字列の連結などで、メモリが確保される"
  - label: "確保したメモリが溜まる"
    note: "使い終わったものが、すぐには解放されず、溜まっていく"
  - label: "GCが動いて一時停止する"
    note: "溜まったメモリを回収する間、処理が一瞬止まり、カクつくことがある"
  - label: "Updateでの確保を減らす"
    note: "毎フレームの確保を避け、使い回す(キャッシュ・プール)"
  - label: "Profilerで確認する"
    note: "GC Allocが毎フレーム0でない確保が続いていないかを確かめる"
visual:
  approx: true
  duration: 10
  events:
    - hidden: true
      id: gc
      label: GCで一時停止
      t: 6
      track: frame
  kind: timeline
  question: 毎フレームのメモリ確保を続けると、フレーム時間はどうなる?
  steps:
    - keys:
        frame:
          - label: 16ms
            t: 0
            v: 16
        heap:
          - t: 0
            v: 10
      playhead: 0
      short: 確保の場所
      verdict: Update の new や文字列連結が、毎フレームメモリを確保する
    - keys:
        frame:
          - t: 0
            v: 16
          - t: 4
            v: 17
        heap:
          - t: 0
            v: 10
          - label: 溜まる
            t: 4
            v: 80
      playhead: 4
      short: ゴミが溜まる
      verdict: 使い終わったメモリはすぐ解放されず、ゴミとして溜まっていく
    - focus:
        - gc
      keys:
        frame:
          - t: 0
            v: 16
          - t: 4
            v: 17
          - label: 跳ね上がる
            t: 6
            v: 38
          - t: 7
            v: 16
        heap:
          - t: 0
            v: 10
          - t: 4
            v: 80
          - t: 6
            v: 95
          - label: 回収
            t: 7
            v: 10
      playhead: 6
      reveal:
        - gc
      short: GC停止
      verdict: × GC が回収する間だけフレーム時間が跳ね上がり、カクつきになる
    - keys:
        frame:
          - t: 0
            v: 16
          - t: 4
            v: 17
          - t: 6
            v: 38
          - t: 7
            v: 16
          - t: 10
            v: 16
        heap:
          - t: 0
            v: 10
          - t: 4
            v: 80
          - t: 6
            v: 95
          - t: 7
            v: 10
          - label: 溜まらない
            t: 10
            v: 15
      playhead: 8
      short: 確保を減らす
      verdict: ○ 事前に確保して使い回すとゴミが溜まりにくく、GC の山が起きにくくなる
    - playhead: 10
      short: Profiler確認
      verdict: Profiler の GC Alloc が毎フレーム0でない確保が続いていないかで、対策の効果を確かめる
  summary: 確保そのものより、毎フレーム続いてゴミを溜めることが GC の一時停止を呼ぶ。
  tick: 2
  tracks:
    - curve: true
      id: frame
      label: フレーム時間
      range:
        - 0
        - 40
      tone: blue
    - curve: true
      id: heap
      label: ヒープ使用量
      range:
        - 0
        - 100
      tone: amber
  unit: フレーム
tips:
  - カクつきを疑ったら、まず Profiler で GC Alloc が毎フレーム0でない箇所を探すとよい
  - 文字列連結が毎フレーム走る箇所は StringBuilder を使い回し(Clearして再利用)、文字列化の回数も減らす
  - 最適化は測ってから行い、GC Alloc が毎フレーム0でない確保が続いていないかで確かめる
---

## 概要

Unityのスクリプト(C#)は、使い終わったメモリを、**GC**(ガベージコレクション)が自動で回収する。回収のときに、**処理が一瞬止まる**ことがある。毎フレーム、メモリを確保していると、GCが頻繁に動き、カクつきの原因になる。

## 基礎文法

| 原因になりやすい例 | 対策 |
| --- | --- |
| Updateでのnew | 事前に作って使い回す |
| 文字列の連結 | StringBuilderなどを使う |
| LINQの多用 | ループで書く(重い箇所のみ) |

## つまずきやすい点

- 小さな確保でも、毎フレーム続くと積み重なる。Profilerで、確保の量を確認する
- 最適化は、測って問題を確認してから行う。むやみに複雑にしない
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```csharp
using UnityEngine;

public class Cache : MonoBehaviour
{
    private readonly RaycastHit[] hits = new RaycastHit[8];  // 事前に確保して使い回す

    private void Update()
    {
        int count = Physics.RaycastNonAlloc(transform.position, transform.forward, hits); // 確保なし版
    }
}
```
