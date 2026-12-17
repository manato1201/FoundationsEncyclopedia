---
name: Time.timeScaleとポーズの基礎
category: ツール別
subcategory: Unity
summary: ゲーム内の時間の進む速さを変える仕組み。0でポーズ、0.5でスローモーションにでき、影響を受けない時間も使い分けられる。
operationSteps:
  - label: timeScaleを0にして止める
    note: deltaTimeが0になり、物理やアニメーションも止まる
  - label: ポーズ画面を出す
    note: UI自体は止まった時間の中でも操作できるようにする
  - label: 影響を受けない処理を分ける
    note: unscaledDeltaTimeを使うとポーズ中も動かせる
  - label: スローモーションにする
    note: 0.5なら半分の速さ、2なら倍速で時間が進む
  - label: 元の速さへ戻す
    note: シーン遷移前に1へ戻し忘れると次も止まったままになる
visual:
  kind: timeline
  question: timeScaleを0にすると、どの処理が止まり、どれが動く?
  duration: 4
  tick: 1
  unit: 秒
  tracks:
    - { id: game, label: ゲーム側の状態, tone: blue }
    - { id: real, label: 実時間, tone: green }
  spans:
    - { id: play1, from: 0, to: 1, label: "通常(timeScale=1)", track: game, tone: blue }
    - { id: paused, from: 1, to: 3, label: "ポーズ(timeScale=0)", track: game, tone: amber, hidden: true }
    - { id: slow, from: 3, to: 4, label: "スロー(0.5)", track: game, tone: violet, hidden: true }
    - { id: ui, from: 0, to: 4, label: "UI(unscaled)は動き続ける", track: real, tone: green, hidden: true }
  steps:
    - short: ポーズする
      playhead: 1
      reveal: [paused]
      focus: [paused]
      verdict: timeScaleを0にするとdeltaTimeが0になり、移動も物理も止まる
    - short: 画面を出す
      playhead: 1.5
      reveal: [ui]
      focus: [ui]
      verdict: ポーズ画面のボタンは、止まった時間の中でも押せる必要がある
    - short: 処理を分ける
      playhead: 2
      focus: [paused, ui]
      verdict: ○ ゲーム側はdeltaTime、UI側はunscaledDeltaTimeと使い分けると両立する
    - short: スローにする
      playhead: 3.5
      reveal: [slow]
      focus: [slow]
      verdict: timeScale=0.5なら半分の速さ。演出のスローモーションに使える
    - short: 元へ戻す
      playhead: 4
      verdict: 再開やシーン遷移の前に1へ戻す。戻し忘れは次シーンが止まる原因になる
  summary: timeScaleはゲーム内時間の倍率。止めたい処理と動かしたい処理をdeltaTimeの種類で分ける。
tips:
  - 次シーンが止まったままの場合は、遷移前にtimeScaleを1へ戻したか確かめる
  - ポーズ中も動かすUIアニメーションはunscaledDeltaTime側で進めるとよい
  - WaitForSecondsはtimeScaleの影響を受ける。影響なしはWaitForSecondsRealtimeを使う
---

## 概要

**Time.timeScale**は、ゲーム内時間の進む速さの倍率。1で通常、0で停止、0.5で半分の速さ、2で倍速になる。ポーズ画面やスローモーション演出の土台になる仕組み。

毎フレームの経過時間そのものは[deltaTime](/foundations/delta-time-basics)、待ち処理は[コルーチン](/foundations/unity-coroutines-basics)を参照。

## 仕組み

- `Time.deltaTime` はtimeScaleを掛けた値になる。0なら移動量も0になり、結果として止まる
- 物理演算や、通常のアニメーション再生もtimeScaleの影響を受ける
- `Time.unscaledDeltaTime` は倍率を掛けない実時間。ポーズ中のUIアニメーションなどに使う
- コルーチンの `WaitForSeconds` はtimeScaleの影響を受け、ポーズ中は進まない。影響を受けない待ちは `WaitForSecondsRealtime`
- Animatorには、timeScaleの影響を受けない再生モード（Unscaled Time）もある
- timeScaleはシーンをまたいで保持される。戻し忘れると次のシーンも止まったままになる

具体例として、ポーズ中は敵も弾も止める一方で、メニューのカーソル点滅やボタンの反応は動かしたい。ゲーム側はdeltaTime、UI側はunscaledDeltaTimeと分けることで両立する。

## 実装例(コード)

```csharp
using UnityEngine;

public class PauseMenu : MonoBehaviour
{
    [SerializeField] private GameObject menuRoot;

    private bool paused;

    private void Update()
    {
        if (Input.GetKeyDown(KeyCode.Escape))
        {
            SetPaused(!paused);
        }
    }

    public void SetPaused(bool value)
    {
        paused = value;
        Time.timeScale = paused ? 0f : 1f;
        menuRoot.SetActive(paused);
    }

    private void OnDestroy()
    {
        // シーン遷移などで破棄されるときに、止まったまま残さない
        if (paused)
        {
            Time.timeScale = 1f;
        }
    }
}
```

スローモーションも同じ変数で、`Time.timeScale = 0.5f;` のように倍率を変えるだけ。

## よくある誤解

- **「timeScale=0で全処理が止まる」**: Update自体は呼ばれ続ける。deltaTimeが0になるだけなので、入力受付やUIは動かせる
- **「ポーズ解除は自動で戻る」**: 戻らない。シーン遷移をまたいでも倍率は保持される
- **「WaitForSecondsは実時間で待つ」**: timeScaleの影響を受ける。ポーズ中も待たせたい場合はRealtime版を使う

## まとめ

timeScaleはゲーム内時間の倍率で、0がポーズ、0.5がスローモーション。影響を受ける処理と受けない処理をdeltaTimeの種類で分け、戻し忘れに注意する。
