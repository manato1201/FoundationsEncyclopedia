---
name: Prefabの基礎
category: ツール別
subcategory: Unity
summary: GameObjectの構成をアセットとして保存し、同じものを何度も配置・生成できるようにする仕組み。元を直すと、上書きしていない項目は配置済みの複製にも反映される。
operationSteps:
  - label: 元になるGameObjectを作る
    note: 子オブジェクトやコンポーネント、設定値をシーン上で組み立てる
  - label: ProjectへドラッグしてPrefab化する
    note: HierarchyからProjectウィンドウへドラッグするとPrefabアセットになる
  - label: シーンへ配置して複製する
    note: Prefabをシーンへ置くたびにインスタンスが作られ、個別に上書きもできる
  - label: Prefab本体を編集する
    note: 本体を開いて直すと、上書きしていない項目は全インスタンスへ反映される
  - label: 上書きをApplyまたはRevertする
    note: インスタンス側の変更を本体へ戻すか、破棄して本体に合わせるか選ぶ
visual:
  kind: tree
  mode: tree
  question: Prefab本体のHPを変えると、配置済みの敵はどうなる?
  valueLabel: HP
  legend:
    - { key: over, label: 上書きあり, tone: amber, mark: 上 }
    - { key: sync, label: 本体に追従, tone: green, mark: 追 }
  items:
    - { id: prefab, label: "Enemy.prefab", note: 本体アセット }
    - { id: a, label: 敵A, note: そのまま配置, parent: prefab }
    - { id: b, label: 敵B, note: そのまま配置, parent: prefab }
    - { id: boss, label: ボス, note: HPだけ上書き, parent: prefab }
  steps:
    - short: 元を作る
      values: { prefab: "HP 100" }
      verdict: 敵の見た目・当たり判定・スクリプトを1つのGameObjectに組み立てる
    - short: Prefab化
      state: { prefab: sync }
      verdict: Projectへドラッグしてアセット化。以後はこの本体が正になる
    - short: 配置
      values: { a: "HP 100", b: "HP 100", boss: "HP 500" }
      state: { boss: over }
      verdict: 敵A・敵Bは本体どおりHP100。ボスだけインスタンス側でHP500に上書きした
    - short: 本体を編集
      values: { prefab: "HP 120", a: "HP 120", b: "HP 120" }
      state: { a: sync, b: sync }
      focus: [prefab, a, b]
      verdict: 本体をHP120にすると、上書きしていない敵A・敵Bは追従し、上書き済みのボスは500のまま
    - short: Apply/Revert
      values: { boss: "HP 120" }
      state: { boss: sync }
      focus: [boss]
      verdict: ボスの上書きをRevertすれば本体のHP120に戻る。Applyすれば逆に本体へ書き戻される
  summary: 本体が正で、インスタンスは差分だけを持つ。上書きした項目だけが本体の変更から切り離される。
tips:
  - 反映されない項目は、そのインスタンスで太字の上書きが入っていないか確かめる
  - シーン固有の参照はPrefab本体に持たせず、配置後に割り当てる設計にするとよい
  - 実行中に変えた値はPrefab本体へ保存されない。永続化は別途セーブ処理が要る
---

## 概要

**Prefab**は、GameObjectとその子オブジェクト、付いているコンポーネント、設定値をひとまとめにしてアセットとして保存したもの。敵・弾・UI部品のように「同じ構成を何度も使うもの」を、コピー＆ペーストではなく参照で管理できる。

シーンに置かれた複製は**Prefabインスタンス**と呼ばれ、本体との対応を保ち続ける。本体を直せば、インスタンス側で上書きしていない項目はすべて追従する。派生を作る仕組みは[Prefab Variant](/foundations/unity-prefab-variant)、実行時の生成と破棄は[InstantiateとDestroy](/foundations/unity-instantiate-destroy-basics)を参照。

## 仕組み

- **本体（Prefabアセット）**: Projectウィンドウにある `.prefab` ファイル。ダブルクリックでPrefabモードが開き、本体だけを編集できる
- **インスタンス**: シーンに配置された複製。本体との差分（上書き）だけを保持する
- **上書き（Override）**: インスタンス側で変えた項目はInspectorで太字になり、本体の変更を受け付けなくなる
- **Apply / Revert**: 上書きを本体へ書き戻すのがApply、捨てて本体に合わせるのがRevert。項目単位でも全体でも行える
- **ネスト**: Prefabの中に別のPrefabインスタンスを入れることもできる。武器を持った敵、のような構成が作れる

具体例として、敵を10体配置したあとで「HPを100から120へ」となった場合、Prefabなら本体の1か所を直すだけで、上書きしていない敵すべてに反映される。ボスだけHP500に上書きしてあれば、その1体だけは変わらない。

## 実装例(コード)

```csharp
using UnityEngine;

public class EnemySpawner : MonoBehaviour
{
    [SerializeField] private GameObject enemyPrefab;
    [SerializeField] private Transform spawnPoint;

    public void Spawn()
    {
        // Prefabアセットからインスタンスを生成する
        GameObject enemy = Instantiate(
            enemyPrefab, spawnPoint.position, spawnPoint.rotation);
        enemy.name = "Enemy (spawned)";
    }
}
```

`enemyPrefab` にはInspectorでPrefabアセットを割り当てる。生成された `enemy` はシーン上のインスタンスであり、その値を変えてもPrefab本体には影響しない。

## よくある誤解

- **「インスタンスを直せば全部に反映される」**: 反映されるのは本体を直したときだけ。インスタンス側の変更はその1体の上書きになる
- **「Prefabはシーンのオブジェクトへの参照を保持できる」**: 本体はアセットなので、特定シーンのオブジェクトは参照できない。参照は配置後にコードやInspectorで渡す
- **「実行中の変更がPrefabに保存される」**: Play中の変更は終了時に破棄され、本体にもシーンにも残らない

## まとめ

Prefabは「本体が正、インスタンスは差分」という管理方法。共通部分は本体で一括管理し、個別の違いだけを上書きとして持つことで、大量の複製を安全に扱える。
