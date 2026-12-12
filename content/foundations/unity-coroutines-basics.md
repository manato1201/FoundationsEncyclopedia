---
name: コルーチンの基礎
category: ツール別
subcategory: Unity
masteryBadge: done
summary: 複数フレームにまたがる処理を、通常の関数のように直線的に書けるようにするUnity独自の仕組み。
operationSteps:
  - label: "コルーチンの関数を書く"
    note: "戻り値をIEnumeratorにして、yield returnを使う"
  - label: "StartCoroutineで開始する"
    note: "呼び出して、処理を始める"
  - label: "yieldで一時停止する"
    note: "WaitForSecondsなどで、指定の時間だけ待つ"
  - label: "次のフレームで再開する"
    note: "待ち終わると、続きから処理が再開する"
  - label: "StopCoroutineで止める"
    note: "不要になったら、止める。GameObjectを非アクティブにするか破棄すると止まる(コンポーネントのenabled=falseでは止まらない)"
visual:
  kind: timeline
  question: "コルーチンが待っている間、ゲームはどう進む?"
  duration: 2.5
  tick: 0.5
  unit: "秒"
  tracks:
    - { id: frame, label: "Update", tone: blue }
    - { id: co, label: "コルーチン", tone: green }
  spans:
    - { id: frames, from: 0, to: 2.5, label: "毎フレーム呼ばれる(止まらない)", track: frame, tone: blue }
    - { id: wait1, from: 0, to: 1, label: "WaitForSeconds(1)", track: co, tone: amber, hidden: true }
    - { id: wait2, from: 1, to: 1.6, label: "再び待機", track: co, tone: amber, hidden: true }
  events:
    - { id: stop, t: 1.6, label: "StopCoroutine", track: co, hidden: true }
  steps:
    - short: "書く"
      playhead: 0
      verdict: "戻り値を IEnumerator にして、止まる場所に yield return を書く"
    - short: "開始"
      keys: { co: [{ t: 0, label: "開始" }] }
      verdict: "StartCoroutine を呼んだフレームで、最初の yield まで実行される"
    - short: "待つ"
      reveal: [wait1]
      focus: [wait1, frames]
      playhead: 0.5
      verdict: "待っている間も Update は毎フレーム動く(ゲームは止まらない)"
    - short: "再開"
      keys: { co: [{ t: 0, label: "開始" }, { t: 1, label: "再開" }] }
      playhead: 1
      verdict: "1 秒たったあとのフレームで、yield の次の行から続きが動く"
    - short: "止める"
      reveal: [wait2, stop]
      focus: [stop]
      playhead: 1.6
      verdict: "StopCoroutine で、待っている途中でも以降は動かない。GameObjectを非アクティブにするか破棄しても止まるが、enabled=falseでは止まらない"
  summary: "コルーチンは yield で処理を分けて、フレームをまたいで続きを動かす。待っている間もゲームは進む。"
tips:
  - 途中で止まる不具合は、開始したGameObjectが非アクティブ化・破棄されていないか確かめる
  - 個別に止めたいコルーチンは、StartCoroutineの戻り値を変数に保持しておくとよい
  - 重い計算を入れてもメインスレッドのままなので、フレーム落ちは別に測って確かめる
---

## 概要

Unityのコルーチンは、`yield return`を使って処理を一時中断し、指定した条件(次のフレーム、一定時間経過等)が満たされたら再開する、複数フレームにまたがる処理を記述するための仕組み。[Luaのコルーチン](/foundations/lua-coroutines-basics)と発想は近く、演出のシーケンス制御やアニメーションのような「時間経過を伴う処理」を、コールバックの連鎖ではなく直線的なコードで書ける。

## 基礎文法

```csharp
IEnumerator FadeOut()
{
    float duration = 1.0f;
    float elapsed = 0f;
    while (elapsed < duration)
    {
        elapsed += Time.deltaTime;
        canvasGroup.alpha = 1f - (elapsed / duration);
        yield return null; // 次のフレームまで一時中断
    }
}

StartCoroutine(FadeOut());
```

- `yield return null`: 次のフレームまで待つ
- `yield return new WaitForSeconds(1.0f)`: 指定秒数だけ待つ

## つまずきやすい点

- コルーチンはGameObjectに紐づいており、そのGameObjectが非アクティブになったり破棄されたりすると、実行中のコルーチンも自動的に停止する。「なぜか処理が途中で止まる」というバグの多くは、コルーチンを開始したオブジェクトのライフサイクルに起因することが多い
- コルーチンは非同期処理のように見えるが、実際にはメインスレッド上で(他の`Update`等と同じスレッドで)実行される。真の並列処理(別スレッドでの実行)ではないため、重い計算処理をコルーチンに入れても、フレームレートへの影響は変わらない
- `StartCoroutine`で開始したコルーチンは、戻り値(`Coroutine`型)を保持しておくのが確実で、保持しないと`StopCoroutine`で個別に停止させるのが難しくなる。文字列名で開始した場合は`StopCoroutine("メソッド名")`でも止められる。複数のコルーチンを管理する場合は、参照を適切に保持しておく必要がある

## 実装例(コード)

```csharp
private Coroutine currentFade;

void StartFading()
{
    if (currentFade != null) StopCoroutine(currentFade);
    currentFade = StartCoroutine(FadeOut());
}
```
