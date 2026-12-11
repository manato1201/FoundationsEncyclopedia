---
name: Freeze TransformationsとDelete Historyの基礎(Maya)
category: DCC
subcategory: Maya
summary: 位置・回転・拡大の値を0や1に整理し、不要な作成履歴を消して、あとの作業のトラブルを減らす。
operationSteps:
  - label: モデリングを終える
    note: 位置・回転・スケールを動かしたり、操作の履歴が積み重なったりした状態になる
  - label: Freeze Transformationsを実行する
    note: 見た目は変えずに、位置・回転・スケールの値を、初期値(0や1)に整理する
  - label: Delete Historyを実行する
    note: 作成時のノードの履歴を消して、シーンを軽く単純にする
  - label: ピボットを確認する
    note: 回転や拡大の中心(ピボット)が、意図した位置にあるかを確認する
  - label: 書き出しやリギングに進む
    note: 値が整理されているので、書き出しや次の工程で、予期しないズレが起きにくい
visual:
  kind: compare
  question: FreezeとDelete Historyで、何が初期値に戻る?
  columns:
    - id: before
      label: 実行前
      tag: BEFORE
      tone: amber
      units:
        count: 4
        cols: 2
        label: 値と履歴
    - id: after
      label: 実行後
      tag: AFTER
      tone: green
      units:
        count: 4
        cols: 2
        label: 値と履歴
  steps:
    - short: モデリング後
      cells:
        before:
          lit: 4
          order: row
          text: 位置(3,1,0) 回転30° 拡大2倍
          note: 履歴ノードも残る
        after:
          lit: 0
          order: row
          text: まだ実行していない
      verdict: 動かした分だけ値がずれ、作成履歴も積み重なっている
    - short: Freeze
      cells:
        before:
          lit: 4
          order: row
          text: 位置(3,1,0) 回転30° 拡大2倍
        after:
          lit: 2
          order: row
          mark: good
          text: 位置・回転0、拡大1
          note: 見た目は同じ
      verdict: Freezeで見た目を変えずに値だけ初期値へ整理する
    - short: Delete History
      cells:
        before:
          lit: 4
          order: row
          text: 履歴ノードが残る
        after:
          lit: 3
          order: row
          mark: good
          text: 履歴を削除
          note: デフォーマ結果は固定
      verdict: 履歴を消すとシーンが軽くなるが、変形の結果は固定される
    - short: ピボット確認
      cells:
        before:
          lit: 2
          order: row
          text: 中心がずれているかも
        after:
          lit: 4
          order: row
          mark: good
          text: 回転・拡大の中心を確認
      verdict: ピボットが意図した位置にあるか確かめる
    - short: 次工程へ
      cells:
        before:
          lit: 4
          order: row
          mark: fair
          text: 値がずれたまま渡す
        after:
          lit: 4
          order: row
          mark: good
          text: 整理済みで渡す
          note: ズレが起きにくい
      verdict: ○ 値を整理してから書き出しやリギングへ進む
  summary: Freezeは値を初期値へ、Delete Historyは履歴を削除。形は変えずに次工程のズレを防ぐ。
tips:
  - リグ入りのオブジェクトに安易に実行しない。構造が壊れる場合があるので先に確認する
  - デフォーマの結果が固定されるので、調整が終わってから履歴を消す
  - スケールが1でないまま物理や書き出しへ進むと挙動がずれるので、渡す前に整理する
---

## 概要

モデリング中は、オブジェクトの位置・回転・スケールの値が、0や1以外になりやすい。**Freeze Transformations**は、見た目を変えずに、これらの値を初期値(位置・回転は0、スケールは1)へ整理する。**Delete History**は、オブジェクトに残った作成時のノードの履歴を消す。

## 基礎文法

| 操作                   | 効果                                                       |
| ---------------------- | ---------------------------------------------------------- |
| Freeze Transformations | 位置・回転・スケールの値を初期値へ整理する(形は変わらない) |
| Delete History         | 作成履歴のノードを削除する                                 |
| ピボットの調整         | 回転や拡大の中心を、意図した位置に置く                     |

## つまずきやすい点

- Delete Historyを実行すると、履歴に基づいて変形していた機能(デフォーマなど)の結果が固定される。意図せず消えないよう、必要なものは先に確認する
- リグが入ったオブジェクトに、安易に実行しない。構造が壊れる場合がある
- スケールが1でないまま、あとの工程(物理やエクスポート)へ進むと、挙動が意図とずれることがある。値は整理してから渡す

## 実装例(コード)

```python
import maya.cmds as cmds

cmds.makeIdentity("pCube1", apply=True, translate=True, rotate=True, scale=True)  # Freeze Transformations
cmds.delete("pCube1", constructionHistory=True)                                   # Delete History
```
