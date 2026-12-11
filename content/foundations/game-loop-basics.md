---
name: ゲームループの基礎
category: Framework
subcategory: ゲームエンジン基盤
masteryBadge: done
summary: 入力受付→更新→描画を延々と繰り返す、あらゆるゲームエンジンの心臓部にあたる仕組み。
operationSteps:
  - label: 入力を受け付ける
    note: プレイヤーの入力を取得する
  - label: 状態を更新する
    note: 位置や当たり判定など、ゲームの状態を進める
  - label: 画面を描画する
    note: 現在の状態を画面に出す
  - label: 繰り返す
    note: 入力→更新→描画を1秒に何十回も回し、動いて見せる
  - label: 経過時間を考慮する
    note: 更新量はデルタタイムに応じて変え、進行速度を安定させる
visual:
  kind: trace
  question: 入力・更新・描画を繰り返すだけで、なぜ動いて見える?
  legend:
    - key: in
      label: 入力
      tone: blue
      mark: 入
    - key: upd
      label: 更新
      tone: amber
      mark: 更
    - key: draw
      label: 描画
      tone: green
      mark: 描
  code: |-
    while (実行中) {
        input();    // 入力を取得
        update(dt); // 位置を進める
        render();   // 画面に描く
    }
  language: csharp
  panes:
    - vars
    - output
  steps:
    - short: 入力
      line: 2
      set:
        frame: '1'
        入力: 右キー
        x: '0'
      verdict: まずプレイヤーの入力を取得する
    - short: 更新
      line: 3
      set:
        x: '0.17'
      verdict: 入力と経過時間から位置を進める。xは0から0.17へ
    - short: 描画
      line: 4
      output: 'frame1: x=0.17 を描画'
      verdict: 新しい状態を画面に出す。これが1フレーム
    - short: 繰り返す
      line: 2
      set:
        frame: '2'
        入力: 右キー
        x: '0.34'
      output: 'frame2: x=0.34 を描画'
      verdict: ○ 同じ3処理を毎フレーム回すので、少しずつ進んで動いて見える
    - short: 経過時間
      line: 3
      set:
        frame: '3'
        dt: 0.033秒
        x: '0.68'
      output: 'frame3: x=0.68 を描画'
      verdict: △ 処理が重く間隔が空いたら、dtに応じて更新量を増やし速さを保つ
  summary: 入力→更新→描画の繰り返しがゲームループ。エンジンではループ自体はエンジンが回し、毎フレーム呼ばれる関数を書く。
  vars:
    - id: frame
      label: frame
    - id: 入力
      label: 入力
    - id: x
      label: x
    - id: dt
      label: dt
tips:
  - 更新処理では経過時間を考慮し、重い処理が挟まっても進行速度が変わらないか確かめるとよい
  - 描画が重いと更新まで遅れるので、負荷が高い場合は固定タイムステップの更新と分ける設計を検討する
  - 入力した瞬間と反映される瞬間のずれは体感に直結するので、入力バッファリングと合わせて調整するとよい
---

## 概要

ゲームループは、「入力を受け付ける」「ゲームの状態を更新する」「画面を描画する」という3つの処理を、1秒間に何十回も繰り返すことでゲームが「動いている」ように見せる仕組み。Unity/Unreal/自作エンジンを問わず、あらゆるリアルタイムアプリケーションの根幹にある構造。

## 基礎文法

```
while (ゲームが実行中) {
    input();   // プレイヤーの入力を取得する
    update();  // ゲームの状態(位置、当たり判定等)を更新する
    render();  // 現在の状態を画面に描画する
}
```

- Unity/Unrealのようなエンジンでは、このループ自体はエンジン側が管理しており、開発者は`Update()`のような「毎フレーム呼ばれる関数」の中身を書くだけで済む

## つまずきやすい点

- 更新(update)の処理を、実際の経過時間([デルタタイムの基礎](/foundations/delta-time-basics))を考慮せずに固定量ずつ進めると、フレームレートが変動する環境(重い処理が挟まった瞬間等)でゲームの進行速度が不安定になる
- 描画(render)の処理が重いと、更新(update)の頻度自体も引きずられて低下することがある。負荷の高いゲームでは、更新と描画を別々のペースで実行する設計(固定タイムステップの更新+可変レートの描画)が使われることもある
- ゲームループは単純な仕組みに見えるが、「入力を受け取ったタイミングと、実際にその入力が反映されるタイミングのズレ」([入力バッファリングの基礎](/foundations/input-buffering-basics))のような、体感の良さに直結する細かい調整が奥深い分野になっている

## 実装例(コード)

```csharp
// Unityにおける「ゲームループの中身」に相当するコード
void Update()
{
    HandleInput();
    UpdateGameState();
    // 描画自体はUnityのレンダリングパイプラインが自動的に行う
}
```
