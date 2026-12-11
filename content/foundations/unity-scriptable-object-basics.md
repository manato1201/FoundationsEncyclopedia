---
name: ScriptableObjectの使いどころ
category: ツール別
subcategory: Unity
masteryBadge: advanced
summary: シーンに依存しないデータアセットを作るための仕組み。設定値やマスタデータの管理に向く。
operationSteps:
  - label: ScriptableObjectを継承したクラスを定義する
    note: "MonoBehaviourではなくScriptableObjectを継承し、[CreateAssetMenu]属性を付与する"
  - label: アセットとして生成する
    menuPath: Project ウィンドウ右クリック > Create > (定義したメニュー名)
  - label: 値を設定してアセット化する
    note: インスペクタ上でフィールドに値を入力すると、その内容が.assetファイルとして保存される
  - label: 他のコンポーネントから参照する
    note: MonoBehaviour側にScriptableObject型のフィールドを持たせ、インスペクタでドラッグ&ドロップして紐付ける
visual:
  directed: true
  edges:
    - from: cls
      label: 生成
      to: asset
    - from: asset
      label: 参照
      to: e1
    - from: asset
      label: 参照
      to: e2
  kind: graph
  legend:
    - key: asset
      label: アセット
      mark: 資
      tone: violet
    - key: ref
      label: 参照中
      mark: 参
      tone: green
  nodes:
    - id: cls
      label: クラス定義
      x: 15
      'y': 50
    - hidden: true
      id: asset
      label: EnemyStats
      x: 50
      'y': 50
    - hidden: true
      id: e1
      label: 敵A
      x: 85
      'y': 25
    - hidden: true
      id: e2
      label: 敵B
      x: 85
      'y': 75
  question: 敵の設定を1つのアセットに寄せると、参照はどうなる?
  steps:
    - nodes:
        cls: asset
      notes:
        cls: MaxHp / MoveSpeed
      short: クラス定義
      verdict: ScriptableObject を継承し、[CreateAssetMenu] を付けて定義する
    - edges:
        cls>asset: asset
      nodes:
        asset: asset
      short: アセット生成
      verdict: Project ウィンドウからアセットとして生成する。シーンには置かない
    - focus:
        - asset
      notes:
        asset: MaxHp=100
      short: 値の設定
      verdict: インスペクタで MaxHp=100 を入れると .asset ファイルに保存される
    - edges:
        asset>e1: ref
        asset>e2: ref
      nodes:
        e1: ref
        e2: ref
      notes:
        e1: currentHp=100
        e2: currentHp=100
      short: 参照
      verdict: ○ 敵Aも敵Bも同じ1つのアセットを参照し、Awake で値をコピーして使う
  summary: 共有したい設定はアセット1つに寄せ、各個体は実行用の値をコピーして持つ。
tips:
  - 実行中に書き換える値はアセットへ直接書かず、個体側の変数へコピーしてから使う
  - 毎フレーム処理は ScriptableObject に置かず、MonoBehaviour 側に分けておくとよい
  - アセットが増えたら命名規則とフォルダ構成を決め、参照先を探せる状態に保つ
---

## 概要

ScriptableObjectは、シーン上のGameObjectに依存せずに存在できるデータコンテナ。MonoBehaviourと違ってシーンにアタッチする必要がなく、プロジェクト内のアセットとして独立して保持される。武器のパラメータ・敵の設定値・ゲームバランスの調整値のような「シーンをまたいで共有したいデータ」の管理に向く。

## 操作手順(OperationSteps)

frontmatterの`operationSteps`に記載した4手順が、詳細ページのCSSステップアニメーションと連動して表示されます。

## つまずきやすい点

- ScriptableObjectのインスタンスはアセットとして1つの実体を複数の場所から参照する仕組みのため、実行時にフィールドの値を書き換えると、その変更はアセット自体(エディタ上のデータ)に永続化されてしまうことがある(意図しない共有状態の変更)。実行時に変更したい値は別途ランタイム用のインスタンスにコピーするなどの対策が必要
- MonoBehaviourと違い、シーンに配置されないため`Update()`のようなライフサイクルメソッドを持たない。毎フレーム処理が必要なロジックの置き場所には向かない
- 大量のマスタデータをScriptableObjectで持つ場合、参照が多くなるとエディタでのアセット管理(命名規則・フォルダ構成)を疎かにすると後から扱いにくくなる

## 実装例(コード)

```csharp
[CreateAssetMenu(menuName = "Data/EnemyStats")]
public class EnemyStats : ScriptableObject
{
    public string DisplayName;
    public int MaxHp;
    public float MoveSpeed;
}

// 参照側
public class EnemyController : MonoBehaviour
{
    [SerializeField] private EnemyStats stats;
    private int currentHp;

    private void Awake() => currentHp = stats.MaxHp;
}
```
