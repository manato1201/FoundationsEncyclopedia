---
name: レイヤーとタグの使い分け(Unity)
category: ツール別
subcategory: Unity
summary: タグは「何者か」を見分ける名札、レイヤーは「どう扱うか」(衝突・描画・Raycast)を決めるグループ。
operationSteps:
  - label: 目的を決める
    note: オブジェクトを見分けたいのか、衝突や描画の扱いを変えたいのかを分ける
  - label: 見分けたいならタグを付ける
    note: たとえば、Player や Enemy のタグを付けて、スクリプトから判定する
  - label: 扱いを変えたいならレイヤーに入れる
    note: 衝突の判定・カメラの描画・Raycastの対象を、レイヤー単位で切り替える
  - label: レイヤー間の衝突を設定する
    note: 物理の設定で、どのレイヤーどうしが衝突するかを決める
  - label: スクリプトで使う
    note: CompareTagでタグを判定し、LayerMaskでRaycastの対象を絞る
visual:
  kind: grid
  question: 弾は敵に当たってほしいが、味方には当たってほしくない。どう分ける?
  legend:
    - key: tag
      label: タグ(何者か)
      tone: blue
      mark: 札
    - key: layer
      label: レイヤー(扱い)
      tone: violet
      mark: 層
    - key: hit
      label: 衝突する
      tone: green
      mark: ○
    - key: pass
      label: すり抜ける
      tone: gray
      mark: ×
  rows:
    - プレイヤー
    - 敵
    - 壁
    - 弾
  cols:
    - タグ
    - レイヤー
    - 敵と衝突
    - 味方と衝突
  rowLabel: オブジェクト
  steps:
    - short: 目的を決める
      values:
        0,0: '?'
        1,0: '?'
        2,0: '?'
        3,0: '?'
      verdict: 見分けたいのか、衝突や描画の扱いを変えたいのかを分ける
    - short: タグを付ける
      cells:
        0,0: tag
        1,0: tag
        2,0: tag
        3,0: tag
      values:
        0,0: Player
        1,0: Enemy
        2,0: Wall
        3,0: Bullet
      focus:
        - 0,0
        - 1,0
      verdict: タグは名札。CompareTag("Player")で何者かを判定する
    - short: レイヤーに入れる
      cells:
        0,1: layer
        1,1: layer
        2,1: layer
        3,1: layer
      values:
        0,1: Player層
        1,1: Enemy層
        2,1: Wall層
        3,1: Bullet層
      focus:
        - 3,1
      verdict: レイヤーは扱いのグループ。弾はBullet層に入れる
    - short: 衝突を設定
      cells:
        3,2: hit
        3,3: pass
        0,2: hit
        1,3: pass
      values:
        3,2: ○ 当たる
        3,3: × 抜ける
        0,2: ○ 当たる
        1,3: × 抜ける
      focus:
        - 3,2
        - 3,3
      verdict: ○ 衝突マトリクスでBullet×Enemyは○、Bullet×Playerは×にする
    - short: スクリプトで使う
      focus:
        - 0,0
        - 3,1
      verdict: ○ CompareTagで判定し、LayerMaskでRaycastの対象を絞る。役割が分かれている
  summary: タグは「何者か」の名札、レイヤーは「どう扱うか」のグループ。どちらも1オブジェクトに1つだけ。
tips:
  - ぶつからないときは、Physicsの衝突マトリクスでそのレイヤー同士が有効か確かめる
  - タグ判定は==ではなくCompareTagを使うと、安全で効率もよい
  - 存在しないタグ名を指定するとエラーになるので、名前の綴りをプロジェクト設定で確かめる
---

## 概要

Unityでは、オブジェクトを分類する仕組みが2つある。**タグ**は、オブジェクトに付ける名札で、「それが何か」を判定するために使う。**レイヤー**は、オブジェクトのグループで、物理の衝突・カメラの描画・Raycastの対象を、グループ単位で切り替えるために使う。

## 基礎文法

| 仕組み | 用途 |
| --- | --- |
| タグ | 「このオブジェクトはPlayerか」といった判定 |
| レイヤー | 衝突の有無、カメラに映すか、Raycastの対象にするか |

## つまずきやすい点

- 1つのオブジェクトに付けられるタグとレイヤーは、それぞれ1つだけ
- タグは文字列で比べる。`CompareTag`を使うと、`==`で比べるより、安全で効率がよい。存在しないタグ名を指定すると、エラーになる
- レイヤー間の衝突は、Physicsの設定(衝突マトリクス)で決まる。「ぶつからない」ときは、マトリクスの設定を確認する

## 実装例(コード)

```csharp
using UnityEngine;

public class Hit : MonoBehaviour
{
    [SerializeField] private LayerMask targetLayers;

    private void OnTriggerEnter(Collider other)
    {
        if (other.CompareTag("Player"))
        {
            Debug.Log("プレイヤーが入った");
        }
    }

    private void Update()
    {
        if (Physics.Raycast(transform.position, transform.forward, out RaycastHit hit, 10f, targetLayers))
        {
            Debug.Log(hit.collider.name);  // 指定したレイヤーのオブジェクトだけが対象
        }
    }
}
```
