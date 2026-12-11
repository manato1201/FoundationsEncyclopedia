---
name: "Data Assetの基礎"
category: ツール別
subcategory: "UnrealEngine"
summary: "ゲームの設定値や、アイテムの情報を、アセットとして管理する。"
operationSteps:
  - label: "持たせたい情報を決める"
    note: "アイテムの名前・価格・アイコンなど、まとめたい情報を決める"
  - label: "Data Assetのクラスを作る"
    note: "情報の項目を持つ、Data Assetのクラスを作る"
  - label: "アセットを作って値を入力する"
    note: "クラスから、アセットを作り、エディタで値を入力する"
  - label: "ゲームから参照する"
    note: "Blueprintやコードから、アセットを読み込んで、値を使う"
  - label: "値を変えて調整する"
    note: "アセットの値を変えるだけで、ゲームの内容を、調整できる"
visual:
  colLabel: 項目
  cols:
    - Name
    - Price
  initial:
    - - ''
      - ''
    - - ''
      - ''
  kind: grid
  legend:
    - key: edit
      label: エディタで入力
      mark: 入
      tone: amber
    - key: use
      label: ゲームが参照
      mark: 読
      tone: green
  question: 剣の価格を変えたいとき、どこを直せばよい?
  rowLabel: Data Asset
  rows:
    - DA_Sword
    - DA_Shield
  steps:
    - focus:
        - 0,0
        - 0,1
      short: 情報を決める
      verdict: アイテムの名前と価格を、まとめたい情報として決める
    - short: クラスを作る
      values:
        0,0: 'Name: 文字'
        0,1: 'Price: 整数'
      verdict: UItemDataクラスに、NameとPriceの項目を定義する
    - cells:
        0,0: edit
        0,1: edit
        1,0: edit
        1,1: edit
      short: 値を入力
      values:
        0,0: 鉄の剣
        0,1: '300'
        1,0: 木の盾
        1,1: '150'
      verdict: アセットを作り、エディタで鉄の剣300、木の盾150と入力する
    - cells:
        0,1: use
      focus:
        - 0,0
        - 0,1
      short: ゲームから参照
      verdict: Blueprintやコードがアセットを読み、名前と価格を使う
    - focus:
        - 0,1
      short: 値を変えて調整
      values:
        0,1: '450'
      verdict: ○ 価格を300から450に変えるだけで、コードを触らず調整できる
  summary: 1つのデータを1つのアセットとして持ち、コードの外で値を調整できる。
tips:
  - 似たデータが大量にあるときは、Data Tableのほうが管理しやすくないか比べるとよい
  - 参照を強く持ちすぎると読み込まれ続けるので、必要なときだけ読む設計も検討する
  - 調整でよく触る値はアセット側に置き、コードに直書きしないとよい
---

## 概要

**Data Asset**は、ゲームの**設定や情報を、アセットとして保存**する仕組み。アイテムのデータやキャラクターの性能などを、コードやBlueprintの外で管理できる。値を変えるだけで、調整できる。

## 基礎文法

| 方法 | 特徴 |
| --- | --- |
| Data Asset | 1つのデータを、1つのアセットとして持つ |
| Data Table | 表形式で、多数の行をまとめて持つ |

## つまずきやすい点

- 大量の似たデータは、Data Tableのほうが管理しやすい場合がある
- アセットの参照を、強く持ちすぎると、メモリへ読み込まれ続ける。必要なときだけ読む設計も検討する
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```cpp
UCLASS()
class UItemData : public UPrimaryDataAsset
{
    GENERATED_BODY()
public:
    UPROPERTY(EditAnywhere) FText Name;
    UPROPERTY(EditAnywhere) int32 Price = 0;
};
```
