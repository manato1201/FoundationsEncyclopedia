---
name: Joint(物理ジョイント)の基礎
category: ツール別
subcategory: Unity
summary: 2つのRigidbodyを拘束でつなぐ仕組み。固定・回転軸・ばねなど、拘束の種類で扉・鎖・吊り橋のような動きを作る。
operationSteps:
  - label: 両側にRigidbodyを用意する
    note: JointはRigidbody同士(または空間上の点)をつなぐ
  - label: 拘束の種類を選ぶ
    note: Fixedは固定、Hingeは回転軸、Springはばねとして働く
  - label: Connected Bodyを指定する
    note: つなぐ相手のRigidbodyを割り当てる。未指定なら空間に固定される
  - label: 軸と可動範囲を設定する
    note: Hingeでは回転の中心(anchor)・軸と角度の上限・下限を決める
  - label: 壊れる条件を決める
    note: Break Forceを超える力がかかると拘束が外れる設定もできる
visual:
  kind: graph
  question: Fixed・Hinge・Springは、つないだ相手をどう拘束する?
  legend:
    - { key: rigid, label: Rigidbody, tone: gray, mark: R }
    - { key: fixed, label: FixedJoint, tone: blue, mark: 固 }
    - { key: hinge, label: HingeJoint, tone: green, mark: 回 }
    - { key: spring, label: SpringJoint, tone: amber, mark: 伸 }
    - { key: broken, label: 破断, tone: pink, mark: 破 }
  nodes:
    - { id: fWall, label: 壁, x: 14, y: 12 }
    - { id: fBox, label: 箱, x: 14, y: 50 }
    - { id: fFall, label: 落下, x: 14, y: 88, hidden: true }
    - { id: hAxis, label: 軸, x: 50, y: 12 }
    - { id: hDoor, label: 扉, x: 50, y: 50 }
    - { id: hOpen, label: 開いた扉, x: 66, y: 30 }
    - { id: sTop, label: 天井, x: 88, y: 12 }
    - { id: sSpring, label: ばね, x: 88, y: 50 }
    - { id: sWeight, label: 重り, x: 88, y: 88 }
  edges:
    - { from: fWall, to: fBox, label: Fixed }
    - { from: fBox, to: fFall, label: 破断, hidden: true }
    - { from: hAxis, to: hDoor, label: Hinge }
    - { from: hAxis, to: hOpen }
    - { from: hDoor, to: hOpen, label: 回転 }
    - { from: sTop, to: sSpring, label: Spring }
    - { from: sSpring, to: sWeight, label: 伸縮 }
  steps:
    - short: Rigidbodyを用意
      nodes: { fBox: rigid, hDoor: rigid, sWeight: rigid }
      notes: { fBox: Rigidbody, hDoor: Rigidbody, sWeight: Rigidbody }
      focus: [fBox, hDoor, sWeight]
      verdict: まず両側にRigidbodyを用意する。Jointだけでは何も起きない
    - short: 種類を選ぶ
      nodes: { fBox: fixed, hDoor: hinge, hOpen: hinge, sSpring: spring, sWeight: spring }
      edges: { "fWall>fBox": fixed, "hAxis>hDoor": hinge, "hAxis>hOpen": hinge, "hDoor>hOpen": hinge, "sTop>sSpring": spring, "sSpring>sWeight": spring }
      notes: { fBox: 自由度なし, hDoor: 1軸だけ回転, sWeight: 伸び縮みして揺れる }
      verdict: 拘束の種類で残る動きが決まる。扉ならHinge、吊るすならSpringが候補
    - short: 相手を指定
      nodes: { fWall: fixed, hAxis: hinge, sTop: spring }
      notes: { fWall: 相手と一体化, hAxis: 軸の相手, sTop: 天井に接続 }
      focus: [fWall, hAxis, sTop]
      verdict: Connected Bodyを指定して相手とつなぐ。未指定なら空間上の点に固定される
    - short: 軸と範囲
      notes: { fBox: 軸の設定なし, hOpen: 角度の上限・下限, sSpring: 最小・最大距離 }
      focus: [hOpen, sSpring]
      verdict: Hingeは角度の上限・下限、Springは距離の範囲で可動域を絞れる
    - short: 壊れる条件
      nodes: { fFall: broken }
      edges: { "fWall>fBox": broken, "fBox>fFall": broken, "hAxis>hDoor": broken, "sTop>sSpring": broken }
      notes: { fFall: 壊れれば自由, hDoor: 壊れれば自由, sWeight: 壊れれば自由 }
      focus: [fFall, hDoor, sWeight]
      verdict: ○ Break Forceを超えると拘束が外れ、相手は自由に落下する。壊したくない場合は無限大のままにする
  summary: Jointは自由度を削る拘束。残したい動きから種類を選び、範囲と壊れる条件を設定する。
tips:
  - 暴れる場合は、質量の差が極端でないかと、拘束が重なりすぎていないか確かめる
  - 扉が逆向きに開くときは、HingeのAxisとLimitsの符号を確かめる
  - 壊れてほしくないJointはBreak Forceが既定の無限大のままか確かめる
---

## 概要

**Joint**は、2つのRigidbodyの間に拘束（動ける範囲の制限）を入れるコンポーネント。扉の蝶番、鎖の輪、吊り橋の板、クレーンのワイヤーのように、「つながったまま動く」挙動を物理演算で作れる。

土台は[Unityの物理演算](/foundations/unity-physics-basics)と[Rigidbodyの力](/foundations/unity-rigidbody-forces-basics)。Jointはその上に拘束を足す部品であり、単体では動かない。

## 仕組み

- **FixedJoint**: 位置も回転も固定し、相手と一体化したように振る舞う
- **HingeJoint**: 1本の軸の周りだけ回転できる。扉・車輪・シーソー向け。角度制限（Limits）と、モーターで回す設定もある
- **SpringJoint**: 目標距離を保とうとするばね。伸び縮みと減衰（Damper）を設定する
- **ConfigurableJoint**: 軸ごとに固定・制限・自由を細かく設定できる汎用型。設定項目が多く、単純な用途では専用Jointの方が扱いやすい
- `Connected Body` が未指定の場合、空間上の固定点につながれた扱いになる
- `Break Force` / `Break Torque` を超える力がかかると拘束が壊れて外れる

具体例として、吊り橋は板ごとにHingeJointでつなぐと、重みでたわむ動きが自然に出る。ただし拘束を長く連ねるほど計算は不安定になりやすく、質量比や反復回数の調整が要る。

## 実装例(コード)

```csharp
using UnityEngine;

public class DoorHinge : MonoBehaviour
{
    [SerializeField] private Rigidbody doorBody;
    [SerializeField] private Rigidbody frameBody;

    private void Awake()
    {
        HingeJoint hinge = doorBody.gameObject.AddComponent<HingeJoint>();
        hinge.connectedBody = frameBody;
        // 蝶番が原点とずれる場合は、hinge.anchorにその位置(ローカル座標)を設定する
        hinge.axis = Vector3.up;          // 縦軸の周りに回る
        hinge.useLimits = true;
        hinge.limits = new JointLimits { min = -90f, max = 90f };
        hinge.breakForce = Mathf.Infinity; // 壊れない設定
    }
}
```

通常はInspectorで設定することが多く、コード生成は動的に扉や鎖を組み立てる場合に使う。

## よくある誤解

- **「親子関係と同じ」**: 親子はTransformの追従、Jointは物理演算の拘束。力を受けてたわんだり壊れたりするのはJoint側
- **「つなげば必ず安定する」**: 質量差が大きい、拘束が長い鎖になる、といった条件では震えや伸びが出やすい
- **「Connected Bodyは必須」**: 未指定なら空間に固定される。吊り下げの支点などに使える

## まとめ

Jointは自由度を削ってつなぐ拘束。固定・回転軸・ばねから残したい動きに合う種類を選び、軸・可動範囲・壊れる条件を設定する。
