---
name: コリジョンの基礎
category: ツール別
subcategory: UnrealEngine
masteryBadge: done
summary: オブジェクト同士がどう衝突・重なりを検知するかを、チャンネルとレスポンスの組み合わせで細かく制御する仕組み。
operationSteps:
  - label: "コリジョンの形を設定する"
    note: "メッシュなどに、当たり判定の形を持たせる"
  - label: "オブジェクトタイプを決める"
    note: "そのオブジェクトの種類(Pawn・WorldStaticなど)を決める"
  - label: "チャンネルごとの反応を設定する"
    note: "ほかの種類に対し、無視・重なり・ブロックを設定する"
  - label: "イベントを使う"
    note: "OverlapやHitのイベントで、処理を行う"
  - label: "デバッグ表示で確認する"
    note: "デバッグ表示で形を確かめ、チャンネルごとの応答は設定画面で確認する"
visual:
  colLabel: 相手のチャンネル
  cols:
    - WorldStatic(壁)
    - Trigger(カスタム)
    - Debris(カスタム・破片)
  initial:
    - - '?'
      - '?'
      - '?'
  kind: grid
  legend:
    - key: block
      label: Block(押し返す)
      mark: 壁
      tone: pink
    - key: overlap
      label: Overlap(検知だけ)
      mark: 重
      tone: amber
    - key: ignore
      label: Ignore(無視)
      mark: 無
      tone: gray
  question: Pawnは、壁・トリガー（カスタム）・破片（カスタム）にそれぞれどう反応する?
  rowLabel: オブジェクトタイプ
  rows:
    - Pawn(自分)
  steps:
    - focus:
        - 0,0
      short: 形を設定
      verdict: メッシュに当たり判定の形を持たせる。見た目と大きくずらさない
    - short: タイプを決める
      values:
        0,0: Pawn × 壁
      verdict: 自分はPawnというオブジェクトタイプだと決める
    - cells:
        0,0: block
        0,1: overlap
        0,2: ignore
      short: 反応を設定
      values:
        0,0: Block
        0,1: Overlap
        0,2: Ignore
      verdict: 両者の応答の組み合わせで決まる。壁はBlock、TriggerはOverlap、破片はIgnoreになる
    - focus:
        - 0,1
      short: イベントを使う
      verdict: Generate Overlap Eventsも有効なら、OverlapでBeginとEndのイベントが発火する
    - focus:
        - 0,0
        - 0,1
        - 0,2
      short: 表示で確認
      verdict: ○ デバッグ表示で形を確かめ、応答は設定画面で確認すると、すり抜けの原因が見える
  summary: 自分は何者か(タイプ)と、両者の応答の組み合わせで決まる。Trigger・Debrisはカスタムチャンネルの例。
tips:
  - 弾は敵に当たるが味方には当たらない、のような制御はカスタムチャンネルを早めに設計するとよい
  - 見た目と当たらないときは、コリジョンの形とメッシュの形のずれを表示して確かめる
  - OverlapのEndが来ない場合に備え、破棄時の状態の戻し方も用意しておくとよい
---

## 概要

Unreal Engineのコリジョン(当たり判定)は、[Unity物理エンジンの基礎](/foundations/unity-physics-basics)と同様に物体同士の衝突を扱うが、Unrealは「オブジェクトチャンネル」(このオブジェクトは何者か)と「衝突応答」(あるチャンネルに対してどう反応するか: ブロック/オーバーラップ/無視)を組み合わせた、より細かい制御が可能なモデルを採用している。

## 基礎文法

コリジョンの基本的な組み合わせ:

```
Pawn チャンネル × WorldStatic チャンネル = Block(物理的に押し返す)
Pawn チャンネル × Trigger チャンネル(カスタム) = Overlap(重なりを検知するだけ)
Pawn チャンネル × Debris チャンネル(カスタム) = Ignore(完全に無視する)
```

- **Block**: 物理的にすり抜けられない、押し返しが発生する
- **Overlap**: すり抜けるが、重なりを検知する。イベントにはGenerate Overlap Eventsの有効化なども必要で、応答をOverlapにしただけでは発火しない場合がある。実際の結果は相手側の応答との組み合わせで決まる
- **Ignore**: 完全に無視され、衝突判定自体が行われない

## つまずきやすい点

- カスタムのオブジェクトチャンネルを定義せず、全てデフォルトのチャンネルで済ませてしまうと、「プレイヤーの弾丸は敵には当たるが味方には当たらない」といった細かい制御ができなくなる。プロジェクトの規模が大きくなるほど、意図に応じたカスタムチャンネルの設計が重要になる
- コリジョンの形状(Collision Shape、単純な箱・球等)と、実際の見た目のメッシュ形状が大きく異なると、「見た目では当たっていないのに衝突判定される」というプレイヤー体験上の違和感につながることがある
- Overlapイベントは`Begin`(重なり始め)と`End`(重なり終わり)がペアで発生することを前提に処理を書くことが多いが、オブジェクトが破棄されるタイミングによっては`End`が発火しないまま消えることがあり、状態管理に不整合が生じることがある

## 実装例(コード)

```cpp
void AMyActor::NotifyActorBeginOverlap(AActor* OtherActor)
{
    if (OtherActor->ActorHasTag("Player"))
    {
        // プレイヤーとの重なりを検知した際の処理
    }
}
```
