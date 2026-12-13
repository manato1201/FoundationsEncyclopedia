---
name: Actorのライフサイクルの基礎
category: ツール別
subcategory: UnrealEngine
summary: Actorは生成から破棄まで決まった順序で関数が呼ばれる。初期化の置き場所を間違えると、まだ無いものを触って落ちる。
operationSteps:
- label: コンストラクタで部品を作る
  note: コンポーネントの生成と既定値の設定だけを行う。配置に合わせる調整はOnConstruction
- label: BeginPlayで開始処理をする
  note: ワールドに入り、他のActorを参照できる段階で初期化する
- label: Tickで毎フレーム更新する
  note: 必要なActorだけ有効にし、重い処理は間引く
- label: EndPlayで後始末をする
  note: 破棄やレベル終了の理由を受け取り、登録や参照を解く
- label: 破棄される
  note: 破棄後の参照は無効になるため、保持側は有効性を確認する
visual:
  kind: tree
  mode: stack
  question: "Actorの初期化は、どの関数に書くのが正しい?"
  valueLabel: "触ってよいもの"
  legend:
    - { key: now, label: "いまの段階", tone: amber, mark: "今" }
    - { key: done, label: "過ぎた段階", tone: green, mark: "✓" }
  items:
    - { id: ctor, label: "コンストラクタ", note: "部品作り・既定値" }
    - { id: begin, label: "BeginPlay", note: "開始処理" }
    - { id: tick, label: "Tick", note: "毎フレーム更新" }
    - { id: end, label: "EndPlay", note: "後始末" }
    - { id: destroy, label: "破棄", note: "参照は無効" }
  steps:
    - { short: "生成", run: [ctor], state: { ctor: now }, values: { ctor: "自分の部品だけ" }, verdict: "部品作りと既定値だけ。他のActorはまだ揃っていない" }
    - { short: "開始", run: [begin], state: { ctor: done, begin: now }, values: { begin: "他Actorの参照・登録" }, verdict: "参照解決や登録ができる。相手のBeginPlay済みは保証されない" }
    - { short: "更新", run: [tick], loop: [tick], state: { begin: done, tick: now }, values: { tick: "必要なActorだけ有効に" }, verdict: "毎フレーム呼ばれる。不要なら無効にして負荷を減らす" }
    - { short: "終了", run: [end], state: { tick: done, end: now }, values: { end: "登録や参照を解く" }, verdict: "タイマーやデリゲートの登録など、自分の後始末をする" }
    - { short: "破棄", run: [destroy], state: { end: done, destroy: now }, values: { destroy: "弱参照とIsValidで確認" }, verdict: "○ 破棄後の生ポインタは無効。保持側は有効性を確認する" }
  summary: "部品作りはコンストラクタ、開始処理はBeginPlay、後始末はEndPlay。"
tips:
- コンストラクタで他のActorを探さず、参照の解決はBeginPlay以降に寄せると順序の問題を避けやすい
- Tickが要らないActorはTickを無効にし、必要なときだけタイマーやイベントで動かすとよい
- EndPlayはレベル終了でも呼ばれるので、破棄時だけの処理と分けて理由を確認するとよい
---

## 概要

Actorには、生成されてから破棄されるまでの決まった流れがある。コンストラクタ、OnConstruction、BeginPlay、Tick、EndPlayの順に呼ばれるのが基本で、段階ごとに「触ってよいもの」が違う。初期化コードを置く場所を間違えると、まだ存在しない他のActorを参照して失敗したり、エディタで配置しただけでゲーム用の処理が走ったりする。

## 仕組み

| 段階 | 呼ばれる場面 | 向いている処理 |
| --- | --- | --- |
| コンストラクタ | Actorの生成時 | コンポーネントの生成、既定値の設定 |
| OnConstruction | 配置時・プロパティ変更時 | 値に合わせた見た目の調整 |
| BeginPlay | プレイ開始・スポーン後 | 他のActorの参照解決、イベント登録(相手の初期化順序は保証されない) |
| Tick | 毎フレーム(有効な場合) | 移動や状態の更新 |
| EndPlay | 破棄・レベル終了時 | 登録の解除、後始末 |

- BlueprintではEvent BeginPlay、Event Tick、Event EndPlayが対応するイベントになる
- Tickは既定で全Actorに必要なものではない。C++では`PrimaryActorTick.bCanEverTick`で有効・無効を決める

## つまずきやすい点

- コンストラクタの時点ではワールド内の他のActorが揃っていないことがあり、検索や参照の解決には向かない
- OnConstructionはエディタでの配置や値変更でも呼ばれる。ゲーム開始時にだけしたい処理を書くと、編集中に副作用が出る
- EndPlayはActorの破棄だけでなくレベル終了でも呼ばれる。理由を表す引数を確認せずに「死んだときの処理」を書くと、終了時に余計な処理が走る

## 実装例(コード)

```cpp
void ADoor::BeginPlay()
{
    Super::BeginPlay();
    // ワールドに入った後なので、他のActorへの参照や登録ができる
}

void ADoor::EndPlay(const EEndPlayReason::Type EndPlayReason)
{
    // タイマーやデリゲートの登録をここで解く
    Super::EndPlay(EndPlayReason);
}
```
