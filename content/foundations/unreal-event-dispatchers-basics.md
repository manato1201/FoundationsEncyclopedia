---
name: "イベントディスパッチャーの基礎"
category: ツール別
subcategory: "UnrealEngine"
summary: "何かが起きたことを、登録した相手へ通知する。持ち主が、通知先を知らなくてよい。"
operationSteps:
  - label: "通知したい出来事を決める"
    note: "「体力が0になった」など、ほかへ知らせたい出来事を決める"
  - label: "ディスパッチャーを作る"
    note: "知らせる側のBlueprintに、イベントディスパッチャーを作る"
  - label: "受け取る側が登録する"
    note: "知りたい側が、バインド(登録)して、受け取るイベントを用意する"
  - label: "出来事が起きたら呼び出す"
    note: "知らせる側が、ディスパッチャーを呼び出すと、登録した全員へ通知される"
  - label: "不要になったら登録を外す"
    note: "必要なくなった登録は、解除する"
visual:
  actors:
    - id: health
      label: Health
      note: 知らせる側
    - id: ui
      label: UI
      note: 体力表示
    - id: sound
      label: 効果音
      note: 倒れる音
    - id: score
      label: スコア
      note: 加点
  kind: sequence
  legend:
    - key: bound
      label: バインド済み
      mark: 登
      tone: green
    - key: 'off'
      label: 解除済み
      mark: 解
      tone: gray
  messages:
    - from: ui
      id: bind1
      label: OnDeathにバインド
      to: health
    - from: sound
      id: bind2
      label: OnDeathにバインド
      to: health
    - from: health
      id: call
      label: OnDeathをCall
      note: 全員へ通知
      to: ui
    - from: score
      id: bind3
      label: OnDeathにバインド
      to: health
    - from: health
      id: call2
      label: OnDeathをCall
      to: sound
    - from: health
      id: call3
      label: OnDeathをCall
      to: score
    - from: ui
      id: unbind
      label: アンバインド
      to: health
  question: 体力が0になったら、誰にどう知らせる?
  steps:
    - short: 出来事を決める
      verdict: 体力が0になった、という知らせたい出来事を決める
    - focus:
        - health
      short: ディスパッチャー作成
      verdict: 知らせる側のHealthに、OnDeathというディスパッチャーを作る
    - send:
        - bind1
        - bind2
        - bind3
      short: 登録する
      state:
        score: bound
        sound: bound
        ui: bound
      verdict: UI・効果音・スコアがバインドし、受け取るイベントを用意する
    - send:
        - call
        - call2
        - call3
      short: 呼び出す
      verdict: 体力が0でCallすると、登録した全員へ一度に通知される
    - send:
        - unbind
      short: 登録を外す
      state:
        ui: 'off'
      verdict: ○ 不要になったUIの登録を解除すると、次から通知は届かない
  summary: 知らせる側は通知先を知らなくてよい。バインドした相手全員へCallで届く。
tips:
  - 通知が届かないときは、いつどこでバインドしているかをまず確かめる
  - 対象が破棄されても登録が残る場合があるので、不要になったら解除するとよい
  - UI更新のような一方向の通知は、直接参照よりディスパッチャーに寄せると結びつきが弱くなる
---

## 概要

**イベントディスパッチャー**は、出来事が起きたことを、**登録した相手へ通知**する仕組み。知らせる側は、誰が受け取るのかを知らなくてよく、結びつきが弱くなる。UIの更新や、ゲームの進行の通知によく使う。

## 基礎文法

| 操作 | 意味 |
| --- | --- |
| バインド | 通知を受け取る登録 |
| 呼び出し(Call) | 登録した全員へ通知する |
| アンバインド | 登録の解除 |

## つまずきやすい点

- バインドしないと、通知は届かない。いつ・どこで登録するかを、確認する
- 対象が破棄されても、登録が残る場合がある。不要になったら、解除する
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```text
# 流れ
Health Componentに「OnDeath」を作る → UIがバインドする → 体力が0で「OnDeath」を呼ぶ → UIが反応する
```
