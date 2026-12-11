---
name: データテーブルの基礎
category: ツール別
subcategory: UnrealEngine
summary: CSVやスプレッドシートに近い表形式で、大量のゲームデータ(敵のステータス等)を管理する仕組み。
operationSteps:
  - label: "行の構造(Struct)を作る"
    note: "1行が持つ項目を、Structで定義する"
  - label: "Data Tableを作る"
    note: "そのStructを使って、テーブルを作る"
  - label: "行を追加して値を入力する"
    note: "表に、データを入力する(CSVの取り込みもできる)"
  - label: "行の名前で取得する"
    note: "Blueprintやコードから、行名を指定して取得する"
  - label: "値を変えて調整する"
    note: "表を直すだけで、ゲームの数値を調整できる"
visual:
  colLabel: 列(Structの項目)
  cols:
    - DisplayName
    - MaxHealth
    - MoveSpeed
  initial:
    - - ''
      - ''
      - ''
    - - ''
      - ''
      - ''
    - - ''
      - ''
      - ''
  kind: grid
  legend:
    - key: row
      label: 取得した行
      mark: 行
      tone: green
    - key: edit
      label: 調整した値
      mark: 変
      tone: amber
  question: 敵の体力を一括で調整するとき、表のどこを直す?
  rowLabel: 行名(RowName)
  rows:
    - Slime
    - Goblin
    - Dragon
  steps:
    - focus:
        - 0,0
        - 0,1
        - 0,2
      short: Structを作る
      verdict: 1行の項目をStructで定義する。表示名・体力・速さの3列
    - short: テーブルを作る
      values:
        0,0: スライム
        1,0: ゴブリン
        2,0: ドラゴン
      verdict: そのStructでData Tableを作り、行の入れ物を用意する
    - short: 値を入力
      values:
        0,1: '30'
        0,2: '200'
        1,1: '60'
        1,2: '350'
        2,1: '500'
        2,2: '450'
      verdict: 表に値を入力する。CSVやスプレッドシートからの取り込みもできる
    - cells:
        0,0: row
        0,1: row
        0,2: row
      focus:
        - 0,0
        - 0,1
        - 0,2
      short: 行名で取得
      verdict: FindRowでSlimeを指定すると、体力30・速さ200の行が返る
    - cells:
        2,1: edit
      focus:
        - 2,1
      short: 値を変えて調整
      values:
        2,1: '650'
      verdict: ○ ドラゴンの体力を500から650に直すだけで、数値調整が終わる
  summary: 同じ形のデータが多数並ぶときは表で一括管理。行名で取得し、表を直して調整する。
tips:
  - 行名のタイプミスはコンパイルで見つからないので、定数化するか専用の取得関数を通すとよい
  - 列の追加や削除は既存データとCSVに影響するので、運用開始後は影響範囲を確かめてから変える
  - 大きな表を起動時に全部読むと遅くなるため、必要な分だけ読む設計を検討するとよい
---

## 概要

Unreal Engineのデータテーブルは、行(ID)と列(属性値)からなる表形式で、大量のゲームデータを一括管理する仕組み。敵のステータス一覧、アイテムのパラメータ一覧のような「同じ形のデータが多数並ぶ」情報の管理に向いており、[Unity ScriptableObjectの使いどころ](/foundations/unity-scriptable-object-basics)がオブジェクト単位でデータを持つのに対し、データテーブルは表形式で大量のデータをまとめて扱う点が特徴的。

## 基礎文法

```cpp
// C++側でデータテーブルの行構造(スキーマ)を定義する
USTRUCT(BlueprintType)
struct FEnemyStatRow : public FTableRowBase
{
    GENERATED_BODY()

    UPROPERTY(EditAnywhere) FString DisplayName;
    UPROPERTY(EditAnywhere) int32 MaxHealth;
    UPROPERTY(EditAnywhere) float MoveSpeed;
};
```

データテーブルはCSVファイルからインポートすることもでき、エクセルやスプレッドシートでデータを編集し、まとめて取り込むワークフローがよく使われる。

## つまずきやすい点

- データテーブルの行構造(スキーマ)を後から変更する(列を追加・削除する)と、既存のデータ(特にCSVで管理している場合)との整合性が崩れることがある。運用が始まった後のスキーマ変更は、影響範囲を確認しながら慎重に行う必要がある
- データテーブルの参照は行の「名前」(RowName)を文字列で指定する形になっており、[SQLインジェクションの基礎](/foundations/sql-injection-basics)のような直接的な脆弱性はないが、タイプミスによる参照ミスがコンパイル時に検出されないことがある。定数化するか、専用のヘルパー関数を経由するといった対策が実務的
- 大量の行を持つデータテーブルをゲームの起動時に全て読み込むと、起動時間に影響することがある。本当に必要なデータだけを必要なタイミングで読み込む設計([Addressablesの基礎](/foundations/unity-addressables-basics)にも通じる考え方)が重要になる場合がある

## 実装例(コード)

```cpp
// データテーブルから特定の行を検索する例
FEnemyStatRow* Row = EnemyStatTable->FindRow<FEnemyStatRow>(TEXT("Slime"), TEXT(""));
```
