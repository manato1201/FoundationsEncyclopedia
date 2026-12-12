---
name: ステートマシンの基礎
category: Framework
subcategory: ゲームエンジン基盤
masteryBadge: done
summary: 「今どの状態にあるか」を明確にし、状態ごとに許された遷移だけを行えるようにする設計手法。
operationSteps:
  - label: 状態を定義する
    note: Idle・Walk・Jumpなど、取りうる状態を明確にする
  - label: 遷移の条件を決める
    note: どの条件で、どの状態へ移るかをあらかじめ定義する
  - label: 入力で遷移する
    note: 移動入力やジャンプ入力で、許された遷移だけを行う
  - label: 定義外の遷移は起きない
    note: Jumpから直接Attackのような、定義していない移り方はできない
  - label: 増えたら階層化する
    note: 状態が増えたらサブステートマシンに分けて把握しやすくする
visual:
  kind: graph
  question: 空中で攻撃ボタンを押しても、なぜ攻撃が出ないことがある?
  legend:
    - key: cur
      label: 現在の状態
      tone: green
      mark: 今
    - key: idle
      label: 待機
      tone: gray
      mark: 待
    - key: walk
      label: 歩行
      tone: blue
      mark: 歩
    - key: jump
      label: 跳躍
      tone: amber
      mark: 跳
  directed: true
  nodes:
    - id: idle
      label: Idle
      x: 15
      'y': 50
    - id: walk
      label: Walk
      x: 50
      'y': 50
    - id: jump
      label: Jump
      x: 85
      'y': 50
  edges:
    - from: idle
      to: walk
      hidden: true
    - from: walk
      to: idle
      hidden: true
    - from: walk
      to: jump
      hidden: true
    - from: jump
      to: idle
      hidden: true
    - from: idle
      to: jump
      hidden: true
  steps:
    - short: 状態を定義
      nodes:
        idle: cur
        walk: walk
        jump: jump
      focus:
        - idle
      verdict: Idle・Walk・Jumpの3状態を定義し、現在はIdle
    - short: 遷移を決める
      edges:
        idle>walk: walk
        walk>idle: idle
        walk>jump: jump
        jump>idle: idle
        idle>jump: jump
      verdict: 移動入力でWalk、ジャンプ入力でJump、着地でIdleへ、と条件を決める
    - short: 入力で遷移
      nodes:
        idle: idle
        walk: cur
      focus:
        - walk
      verdict: ○ 移動入力でIdleからWalkへ移った。現在の状態は1つだけ
    - short: 定義外は不可
      nodes:
        walk: walk
        jump: cur
      focus:
        - jump
      verdict: × JumpからAttackへの遷移は定義していないので、空中攻撃は起きない
    - short: 階層化
      nodes:
        jump: jump
        idle: cur
      verdict: 着地でIdleへ戻る。状態が増えたらサブステートマシンに分ける
  summary: 状態と遷移を明示すれば、許された移り方だけが起きる。if文の羅列より、遷移の全体像を把握しやすい。
tips:
  - if文の羅列で遷移が追えなくなったら、状態と遷移を図に書き出して定義外の移り方がないか確かめるとよい
  - 遷移の最中に別の条件が満たされると二重遷移になることがあるので、遷移中は受け付けないか優先順位を決めるとよい
  - 状態が増えたら関連するものをサブステートマシンにまとめると、組み合わせを把握しやすくなる
---

## 概要

ステートマシン(状態機械)は、システムが取りうる「状態(ステート)」を明確に定義し、ある状態から別の状態への「遷移(トランジション)」を、あらかじめ決められたルールに沿ってのみ許可する設計手法。[Unity Animator Controllerの基礎](/foundations/unity-animator-controller-basics)や[Unreal Animation Blueprintの基礎](/foundations/unreal-animation-blueprint-basics)は、このステートマシンの考え方をアニメーション制御に応用した具体例。

## 基礎文法

キャラクターの行動を表すステートマシンの例:

```
Idle --(移動入力)--> Walk --(ジャンプ入力)--> Jump --(着地)--> Idle
Walk --(入力なし)--> Idle
```

- 各状態は「今どんな振る舞いをするか」を持つ
- 遷移は「どの条件が満たされたら、どの状態へ移るか」を定義する
- 定義されていない遷移(例えばJump状態から直接Attack状態への遷移)は起こりえない

## つまずきやすい点

- ステートの数が増えるほど、全ての状態遷移の組み合わせを把握するのが難しくなる。関連する状態をサブステートマシンとして階層化する([Unity Animator Controller](/foundations/unity-animator-controller-basics)でも触れた工夫)ことで、複雑さを管理しやすくなる
- 「if文の羅列」でキャラクターの行動を制御するコードは、状態の数が増えるにつれて条件分岐が複雑に絡み合い、どの状態からどの状態へ遷移できるのかがコードを読むだけでは把握しづらくなる。ステートマシンとして明示的に設計することで、この複雑さを構造化できる
- 状態遷移の最中(アニメーションのブレンド中等)に、さらに別の遷移条件が満たされてしまうと、遷移が二重に発生し、不自然な挙動になることがある。遷移中は新たな遷移を受け付けない、あるいは優先順位を明確にするといった設計が必要になる

## 実装例(コード)

```csharp
enum PlayerState { Idle, Walk, Jump }

class PlayerStateMachine
{
    private PlayerState current = PlayerState.Idle;

    public void Update(bool hasMoveInput, bool jumpPressed, bool isGrounded)
    {
        switch (current)
        {
            case PlayerState.Idle:
                if (jumpPressed) current = PlayerState.Jump;
                else if (hasMoveInput) current = PlayerState.Walk;
                break;
            case PlayerState.Walk:
                if (jumpPressed) current = PlayerState.Jump;
                else if (!hasMoveInput) current = PlayerState.Idle;
                break;
            case PlayerState.Jump:
                if (isGrounded) current = PlayerState.Idle;
                break;
        }
    }
}
```
