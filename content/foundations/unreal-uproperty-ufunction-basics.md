---
name: "UPROPERTYとUFUNCTIONの基礎"
category: ツール別
subcategory: "UnrealEngine"
summary: "C++の変数や関数を、エディタやBlueprintから使えるように、マクロで公開する。"
operationSteps:
  - label: "C++のクラスを作る"
    note: "UCLASSのマクロを付けた、クラスを作る"
  - label: "変数にUPROPERTYを付ける"
    note: "エディタやBlueprintで、見える・編集できる変数にする"
  - label: "関数にUFUNCTIONを付ける"
    note: "Blueprintから呼び出せる関数にする"
  - label: "公開の範囲を指定する"
    note: "EditAnywhere・BlueprintReadWriteなど、指定子で、できることを決める"
  - label: "コンパイルして確認する"
    note: "ビルド後、詳細パネルへの表示とBlueprintからの呼び出しを確認する"
visual:
  code: |-
    UCLASS()
    class AMyActor : public AActor
    {
        GENERATED_BODY()
    public:
        UPROPERTY(EditAnywhere, BlueprintReadWrite)
        float Speed = 100.f;

        UFUNCTION(BlueprintCallable)
        void Boost();
    };
  kind: trace
  language: cpp
  panes:
    - vars
    - output
  question: マクロを付けると、C++の変数と関数はどこから使えるようになる?
  steps:
    - line: 2
      set:
        AMyActor: UCLASS付きクラス
      short: C++クラス
      verdict: UCLASSのマクロを付けたクラスを作る。GENERATED_BODYも要る
    - line: 7
      set:
        Speed: 100.f
      short: UPROPERTY
      verdict: SpeedにUPROPERTYを付けると、エンジンへ登録されエディタやBlueprintで見える
    - line: 10
      set:
        Boost(): Blueprintから呼べる
      short: UFUNCTION
      verdict: BoostにUFUNCTIONを付けると、Blueprintから呼び出せる関数になる
    - line: 6
      output: |-
        EditAnywhere: どこでも編集可
        BlueprintReadWrite: 読み書き可
      short: 公開範囲
      verdict: 指定子でできることを決める。Speedは編集もBlueprintでの読み書きも許可した
    - line: 11
      output: 詳細パネルにSpeedが出て、BlueprintグラフからBoost()を呼べる
      short: コンパイル確認
      verdict: ○ ビルド後、Speedの表示とBoost()の呼び出し可否を確かめる。generated.hの構成が崩れると失敗する
  summary: UPROPERTYは変数を、UFUNCTIONは関数をエンジンへ登録する。指定子で許可を決め、UPROPERTYを付けたUObject参照はガベージコレクションの管理対象にもなる。
  vars:
    - id: AMyActor
      label: AMyActor
    - id: Speed
      label: Speed
    - id: Boost()
      label: Boost()
tips:
  - 保持しているUObject参照が勝手に消えるときは、そのポインターにUPROPERTYが付いているか確かめる
  - マクロを付けてもビルドに失敗するなら、generated.hを含むヘッダーの構成が正しいか先に確かめる
  - 公開しすぎを避けるため、編集だけか読み書きまでか、指定子の範囲を用途に合わせて絞るとよい
---

## 概要

Unreal EngineのC++では、**UPROPERTY**と**UFUNCTION**というマクロを付けて、変数や関数を**エンジンに登録**する。これで、エディタで値を編集したり、Blueprintから呼んだりできる。ガベージコレクションの対象としても管理される。

## 基礎文法

| マクロ | 役割 |
| --- | --- |
| UPROPERTY | 変数を、エンジンへ公開する |
| UFUNCTION | 関数を、エンジンへ公開する |
| EditAnywhere / BlueprintReadWrite | 編集・読み書きの許可 |

## つまずきやすい点

- UPROPERTYのないUObjectの参照は、ガベージコレクションで消えることがある。保持するポインターには、付けておく
- マクロを付けても、ヘッダーの構成(generated.h)が正しくないと、ビルドに失敗する
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```cpp
UCLASS()
class AMyActor : public AActor
{
    GENERATED_BODY()
public:
    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    float Speed = 100.f;

    UFUNCTION(BlueprintCallable)
    void Boost();
};
```
