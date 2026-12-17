---
name: Humanoid Avatarとリターゲットの基礎
category: ツール別
subcategory: Unity
summary: 人型モデルの骨を共通の部位に対応付け、別モデル用のアニメーションを流用できるようにする仕組み。
operationSteps:
  - label: モデルのRigをHumanoidにする
    note: インポート設定でAnimation TypeをHumanoidに切り替える
  - label: Avatarの対応付けを確認する
    note: 頭・腕・脚などの骨が共通部位に正しく割り当たっているか見る
  - label: AnimatorへAvatarを割り当てる
    note: モデル側のAnimatorに生成されたAvatarが入る
  - label: 別モデルのクリップを再生する
    note: 人型同士なら、体格が違っても同じ動きを流用できる
  - label: 部位ごとにマスクする
    note: AvatarMaskで上半身だけなど、動きの適用範囲を絞る
visual:
  kind: tree
  mode: tree
  question: 別モデルの歩きモーションは、どうやってこの体に合う?
  valueLabel: 対応
  legend:
    - { key: mapped, label: 対応付け済み, tone: green, mark: 対 }
    - { key: unmapped, label: 未対応, tone: amber, mark: 未 }
  items:
    - { id: hips, label: Hips(腰), note: 木の根 }
    - { id: spine, label: Spine(背骨), parent: hips }
    - { id: head, label: Head(頭), parent: spine }
    - { id: arm, label: "RightUpperArm(右上腕)", parent: spine }
    - { id: hand, label: "RightHand(右手)", parent: arm }
    - { id: leg, label: "RightUpperLeg(右太もも)", parent: hips }
    - { id: skirt, label: Skirt(揺れ骨), note: 共通部位にない, parent: hips }
  steps:
    - short: Humanoid化
      state: { hips: unmapped, spine: unmapped, head: unmapped, arm: unmapped, hand: unmapped, leg: unmapped, skirt: unmapped }
      verdict: RigをHumanoidにすると、骨の対応付けが始まる。まだ全て未対応
    - short: 対応確認
      state: { hips: mapped, spine: mapped, head: mapped, arm: mapped, hand: mapped, leg: mapped }
      values: { hips: 共通部位, head: 共通部位, hand: 共通部位 }
      verdict: 必須部位がそろうとAvatarが生成される。揺れ骨のような余分な骨は対象外(図は主要部位のみ)
    - short: Avatar割当
      focus: [hips]
      verdict: AnimatorにAvatarが入ることで、このモデルが人型として扱われる
    - short: クリップ流用
      values: { arm: 歩きの腕振り, leg: 歩きの脚運び, skirt: 動かない }
      focus: [arm, leg]
      verdict: ○ 別モデル用の歩きでも、共通部位経由でこの体の骨へ変換されて再生される
    - short: マスク
      values: { arm: 射撃の動き, leg: 歩きのまま }
      state: { arm: mapped, leg: mapped }
      focus: [arm]
      verdict: AvatarMaskで上半身だけ別クリップに差し替え、下半身は歩きを続けられる
  summary: 骨を共通部位へ対応付けることで、体格の違う人型同士でアニメーションを共有できる。
tips:
  - 動きがねじれる場合は、Avatarの対応付けと骨の初期向きを確かめる
  - 揺れ骨など共通部位にない骨は、別途スクリプトや物理で動かす必要がある
  - 人型でないモデルはGenericのままにし、Humanoid化を無理にしない
---

## 概要

**Humanoid Avatar**は、人型モデルの骨格を「頭・右上腕・右手」といった共通の部位に対応付けたデータ。これにより、あるモデル用に作ったアニメーションを、体格の違う別の人型モデルへ流用する**リターゲット**ができる。

アニメーションの状態遷移は[Animator Controller](/foundations/unity-animator-controller-basics)、混ぜ合わせは[ブレンドツリー](/foundations/unity-blend-tree-basics)を参照。Avatarはその手前にある「骨の対応表」の役割を担う。

## 仕組み

- モデルのインポート設定でAnimation Typeを**Humanoid**にすると、骨の自動対応付けが行われ、Avatarアセットが生成される
- 必須部位（腰・背骨・頭・腕・脚など）がそろわないとAvatarは作れない
- アニメーションクリップは「共通部位の動き」として解釈され、再生時に各モデルの骨へ変換される
- スカートの揺れ骨のような共通部位にない骨はリターゲットの対象外で、別途動かす必要がある
- **AvatarMask**で「上半身だけ」など適用範囲を絞り、レイヤーごとに別の動きを重ねられる
- 人型でないモデルは**Generic**のまま扱い、そのモデル専用のクリップを使う

具体例として、歩く・走る・待機のモーションを1セット用意すれば、主人公・村人・敵の人型モデルすべてで使い回せる。体格差による足の滑りなどは残ることがあり、必要に応じて調整する。

## 実装例(コード)

```csharp
using UnityEngine;

public class AttachToRightHand : MonoBehaviour
{
    [SerializeField] private Animator animator;
    [SerializeField] private GameObject sword;

    private void Start()
    {
        if (animator.avatar == null || !animator.avatar.isHuman)
        {
            Debug.LogWarning("Humanoid Avatarが設定されていません");
            return;
        }

        // 共通部位の名前で骨を取得できるので、モデルごとに探し直さなくてよい
        Transform rightHand = animator.GetBoneTransform(HumanBodyBones.RightHand);
        if (rightHand != null)
        {
            sword.transform.SetParent(rightHand, false);
            // 親付けだけでは位置は合わない。手元でのずれをここで決める
            sword.transform.localPosition = Vector3.zero;
            sword.transform.localRotation = Quaternion.identity;
        }
    }
}
```

`GetBoneTransform` はHumanoidの場合に共通部位から骨を引ける。Genericでは使えないため、先に確認している。

## よくある誤解

- **「Humanoidにすれば全ての骨が動く」**: 対象は共通部位に対応付けられた骨だけ。揺れ骨や表情の骨は別扱い
- **「リターゲットすれば完全一致する」**: 体格差で手足の位置はずれる。接地や持たせ物の位置は確認が要る
- **「四足動物もHumanoidにできる」**: 人型の骨格が前提。四足や機械はGenericで扱う

## まとめ

Humanoid Avatarは骨と共通部位の対応表で、人型同士のアニメーション共有を可能にする。対応付けの正確さと、対象外の骨の扱いが要点。
