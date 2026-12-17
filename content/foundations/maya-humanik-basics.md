---
name: HumanIKの基礎(Maya)
category: DCC
subcategory: Maya
summary: 人型スケルトンを共通の定義へ対応付け、モーションの流用と全身IK操作を可能にする仕組み。
operationSteps:
  - label: 人型スケルトンを用意する
    note: 腰・背骨・腕・脚など、人型の関節を持つジョイント階層を用意する
  - label: HumanIK定義へ対応付ける
    note: Character Controlsで、各ジョイントが体のどの部位かを割り当てる
  - label: キャラクタライズする
    note: 対応付けを確定し、HumanIKとして認識させる
  - label: コントロールリグを作る
    note: 全身IKとFKを切り替えて操作できるコントロールを生成する
  - label: モーションを流用する
    note: 別キャラクターやモーションキャプチャの動きを、体格に合わせて移す
visual:
  kind: tree
  mode: tree
  question: 自作スケルトンは、どうやって共通モーションを受け取る?
  valueLabel: 対応付け
  legend:
    - { key: mapped, label: 対応付け済み, tone: green, mark: ✓ }
    - { key: rig, label: 操作用リグ, tone: amber, mark: C }
  items:
    - { id: hips, label: 腰ジョイント, note: ルート }
    - { id: spine, label: 背骨, parent: hips }
    - { id: head, label: 頭, parent: spine }
    - { id: arm, label: 腕, parent: spine }
    - { id: leg, label: 脚, parent: hips }
    - { id: ctrl, label: コントロールリグ, hidden: true }
    - { id: motion, label: 流用モーション, hidden: true }
  steps:
    - short: スケルトン用意
      focus: [hips]
      verdict: 人型のジョイント階層を用意する。名前は自由で、まだ共通定義ではない
    - short: 部位へ対応付け
      values: { hips: Hips, spine: Spine, head: Head, arm: LeftArm, leg: LeftUpLeg }
      verdict: Character Controlsで、各ジョイントが体のどの部位かを割り当てる
    - short: キャラクタライズ
      state: { hips: mapped, spine: mapped, head: mapped, arm: mapped, leg: mapped }
      verdict: 対応付けを確定すると、HumanIKの人型として認識される
    - short: リグ生成
      reveal: [ctrl]
      state: { ctrl: rig }
      focus: [ctrl]
      verdict: 全身IKとFKを切り替えられるコントロールリグが生成される
    - short: モーション流用
      reveal: [motion]
      state: { motion: mapped }
      verdict: ○ 別体格のモーションも、定義が共通なので体格に合わせて移せる
  summary: 部位への対応付けが共通言語になり、リグ生成とモーション流用が可能になる。
tips:
  - 対応付けの前にTポーズなど標準の姿勢へ揃えると、流用時のずれが減る
  - 小物など定義外のジョイントは、通常のリグとして別に扱う。指は定義へ含められる場合がある
  - 流用後は足の接地と手の位置を、体格差に合わせて必ず直す
---

## 概要

**HumanIK**は、Mayaで人型キャラクターを扱うための仕組み。自作のスケルトンはジョイント名も構成も自由だが、そのままでは他のキャラクターのモーションを流用できない。そこで、各ジョイントが「腰」「背骨」「左腕」といった**共通の部位定義**のどれに当たるかを対応付け(キャラクタライズ)する。

対応付けが済むと、全身IKとFKを切り替えて操作できるコントロールリグを生成でき、モーションキャプチャや別キャラクターのアニメーションを体格に合わせて移す**リターゲット**も可能になる。

## 具体例

モーションキャプチャで収録した歩行データを、背の高いキャラクターと低いキャラクターの両方へ流用する場面を考える。両方ともHumanIKへ対応付け済みなら、同じモーションをそれぞれの体格へ合わせて移せる。ただし歩幅や足の接地は体格で変わるため、流用後に足滑りを直す作業は残る。

手付けアニメーションでも、手を机に固定したまま体を動かすような全身IKの操作が使える。手足の目標位置を決めると、背骨や腰まで含めて姿勢が解かれる。

## よくある誤解・つまずきやすい点

- HumanIKは人型専用の仕組みで、四足歩行や機械のような構成には向かない。そうした場合は通常のリグを作る
- 対応付けさえすればモーションが完璧に移るわけではない。体格差による足滑りや手のめり込みは、流用後の修正が前提
- 初期姿勢が標準から大きく外れていると、対応付けや流用の結果が崩れやすい
- 指はHumanIKの定義へ含められる場合があるが、表情や小物は定義の外で、別途リグとアニメーションが必要

## 実装例(コード)

対応付けの考え方は、ジョイント名から部位名への辞書として表せる。

```python
mapping = {
    "hips_jnt": "Hips",
    "spine_jnt": "Spine",
    "head_jnt": "Head",
    "arm_L_jnt": "LeftArm",
}
for joint, part in mapping.items():
    print(joint, "->", part)
```

## まとめ

HumanIKは「自作スケルトンを共通の部位定義へ翻訳する」仕組み。対応付けが済めば、リグ生成とモーション流用という大きな恩恵が得られ、修正は体格差の吸収に集中できる。
