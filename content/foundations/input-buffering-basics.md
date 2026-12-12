---
name: 入力バッファリングの基礎
category: Framework
subcategory: ゲームエンジン基盤
masteryBadge: advanced
summary: プレイヤーの入力を少しの間「覚えておく」ことで、タイミングのシビアさを緩和し、操作の快適さを高める技法。
operationSteps:
  - label: "入力を受け取る"
    note: "プレイヤーが、ボタンを押す"
  - label: "すぐに実行できない状況を検知する"
    note: "攻撃の動作中など、いまは受け付けられない状態"
  - label: "入力を短い時間だけ覚える"
    note: "バッファに、入力を、数フレームのあいだ保存する"
  - label: "実行できるようになったら取り出す"
    note: "動作が終わった時点で、覚えていた入力を実行する"
  - label: "期限が切れたら捨てる"
    note: "古い入力は、破棄して、意図しない動きを避ける"
visual:
  kind: timeline
  question: 着地の直前に押したジャンプは、なぜ効くことがある?
  legend:
    - key: press
      label: 入力
      tone: blue
      mark: 押
    - key: buf
      label: バッファ保持中
      tone: amber
      mark: 覚
    - key: exec
      label: 実行
      tone: green
      mark: ○
  duration: 0.4
  tick: 0.1
  unit: 秒
  tracks:
    - id: press
      label: 入力
      range:
        - 0
        - 1
    - id: state
      label: 状態(0=空中 1=着地)
      range:
        - 0
        - 1
    - id: buf
      label: バッファ
      range:
        - 0
        - 1
    - id: exec
      label: 実行
      range:
        - 0
        - 1
  steps:
    - short: 入力
      playhead: 0.05
      keys:
        press:
          - t: 0.05
            v: 1
            label: ジャンプ押下
      verdict: 着地の少し前、まだ空中でジャンプを押した
    - short: 実行できない
      playhead: 0.05
      keys:
        state:
          - t: 0
            v: 0
            label: 空中
      verdict: × 空中ではジャンプを実行できない。ここで捨てると入力が消える
    - short: 覚える
      playhead: 0.1
      keys:
        buf:
          - t: 0.05
            v: 1
            label: 0.1秒保持
      verdict: 入力を0.1秒だけバッファに覚えておく
    - short: 取り出す
      playhead: 0.12
      keys:
        state:
          - t: 0
            v: 0
            label: 空中
          - t: 0.12
            v: 1
            label: 着地
        exec:
          - t: 0.12
            v: 1
            label: ジャンプ実行
      verdict: ○ 着地した瞬間に、覚えていた入力を取り出して実行する
    - short: 期限切れ
      playhead: 0.3
      keys:
        buf:
          - t: 0.05
            v: 1
            label: ジャンプ押下
          - t: 0.12
            v: 0
            label: 実行してクリア
          - t: 0.2
            v: 1
            label: 別の入力
          - t: 0.3
            v: 0
            label: 期限切れで破棄
      verdict: △ 期限を過ぎた古い入力は捨てる。残すと意図しない動きになる
  summary: 受け付けられない間の入力を短く覚え、可能になった瞬間に実行する。保持時間はプレイフィールで調整する。
tips:
  - 保持時間を長くしすぎると過去の入力が意図せず反映されるので、実際のプレイフィールで調整するとよい
  - どの状態でどの入力を覚えるかをステートマシンと合わせて整理すると、意図しない遷移を防げる
  - 通信遅延が重なる対戦ゲームでは、ローカルより慎重に保持時間を決めるとよい
---

## 概要

入力バッファリングは、プレイヤーが入力したタイミングが、ゲーム側が受け付けられるタイミングよりわずかに早かった場合でも、その入力を短時間だけ「覚えておき」、受付可能になった瞬間に自動的に反映する技法。特にアクションゲームの着地際のジャンプ入力や、コンボ入力の受付などで、操作の快適さに直結する。

## 基礎文法

```csharp
private float jumpBufferTime = 0.1f; // 0.1秒だけジャンプ入力を覚えておく
private float jumpBufferTimer = 0f;

void Update()
{
    if (Input.GetButtonDown("Jump"))
    {
        jumpBufferTimer = jumpBufferTime; // 入力があったらタイマーをセット
    }
    else
    {
        jumpBufferTimer -= Time.deltaTime; // 時間経過とともに減らす
    }

    if (jumpBufferTimer > 0 && isGrounded)
    {
        Jump();
        jumpBufferTimer = 0; // ジャンプを実行したらバッファをクリア
    }
}
```

## つまずきやすい点

- バッファの許容時間を長くしすぎると、意図しないタイミングで過去の入力が反映されてしまい、逆に操作性を損なうことがある。ゲームのテンポやジャンルに応じて、適切な許容時間を実際のプレイフィールで調整する必要がある
- 入力バッファリングは、[ステートマシンの基礎](/foundations/state-machine-basics)と組み合わせて使われることが多い。「どの状態にいる間にどの入力をバッファすべきか」を整理しないと、意図しない状態遷移が起きることがある
- ネットワーク越しの対戦ゲーム([Unity Netcodeの基礎](/foundations/unity-netcode-basics)参照)では、通信遅延の影響も重なるため、入力バッファリングの設計はローカルプレイ以上に慎重な調整が求められる

## 実装例(コード)

```csharp
// コンボ入力のバッファリングにも同様の考え方が使われる
if (Input.GetButtonDown("Attack") && comboWindowTimer > 0)
{
    ExecuteComboAttack();
}
```
