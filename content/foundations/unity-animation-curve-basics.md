---
name: AnimationCurveの基礎(Unity)
category: ツール別
subcategory: Unity
summary: AnimationCurveは、時間に対する値の変化を曲線で表すデータ。移動の緩急や減衰をInspectorで調整できる。
operationSteps:
  - label: AnimationCurveの項目を用意する
    note: スクリプトに公開し、Inspectorで曲線を編集できるようにする
  - label: キーを置いて曲線の形を決める
    note: 開始・中間・終了にキーを置き、値の推移を形で指定する
  - label: 経過割合でEvaluateする
    note: 0〜1の進行度を渡すと、その時点の曲線の値が返る
  - label: 値を位置や大きさへ反映する
    note: 返った値を移動量やスケールへ掛けて、緩急のある動きにする
  - label: 曲線を調整して動きを確認する
    note: コードを変えずにInspectorの曲線だけで勢いと止まり方を詰める
visual:
  kind: timeline
  question: 進行度0.5のとき、曲線の値はいくつになる?
  duration: 1
  tick: 0.25
  unit: 進行度
  tracks:
    - { id: curve, label: "曲線の値", curve: true, range: [0, 1], tone: blue }
  steps:
    - short: 項目を用意
      playhead: 0
      verdict: AnimationCurveをInspectorに公開する。まだ曲線の形は決まっていない
    - short: キーを置く
      keys: { curve: [{ t: 0, v: 0, label: "0" }, { t: 1, v: 1, label: "1" }] }
      playhead: 0
      verdict: 開始に値0、終了に値1のキーを置く。間は曲線で補間される
    - short: Evaluateする
      playhead: 0.5
      verdict: 進行度0.5でEvaluateすると、曲線の中間の値が返る。直線なら0.5になる
    - short: 動きへ反映
      keys: { curve: [{ t: 0, v: 0, label: "0" }, { t: 0.5, v: 0.8, label: "0.8" }, { t: 1, v: 1, label: "1" }] }
      interp: { curve: ease }
      playhead: 0.5
      verdict: 中間のキーを0.8へ上げると、前半で一気に進み、後半はゆっくり近づく動きになる
    - short: 調整して確認
      playhead: 1
      verdict: ○ コードは進行度を渡すだけ。勢いと止まり方は曲線の形で調整できる
  summary: AnimationCurveは進行度から値を返す曲線データ。動きの緩急をコードと分離できる。
tips:
  - 進行度は経過時間を所要時間で割って0〜1にそろえてからEvaluateへ渡す
  - 値が想定と違うときは、キーの位置と接線の形をInspectorで確かめる
  - 同じ曲線を複数の動きで共有すると、緩急の統一感を保ちやすい
---

## 概要

**AnimationCurve**は、横軸を時間(または進行度)、縦軸を値とする曲線データ。スクリプトに公開するとInspectorでキーを置いて形を編集でき、コードからは `Evaluate(進行度)` でその時点の値を取り出せる。

アニメーションクリップとは別物で、移動の緩急、ジャンプの高さの推移、ダメージ表示の減衰など、「値の変化の形」だけを切り出して扱うための道具である。[Animator Controller](/foundations/unity-animator-controller-basics)が状態遷移を扱うのに対し、こちらは単一の数値の推移を扱う。

## 仕組み

| 要素 | 意味 |
| --- | --- |
| キー | 曲線上の点。位置(進行度)と値を持つ |
| Evaluate(t) | 進行度tにおける曲線の値を返す |
| 接線 | キー前後の曲がり方。勢いの付き方を決める |
| 進行度 | 経過時間を所要時間で割った0〜1の値として渡すのが定番 |

## 具体例

UIパネルが画面外から滑り込む動きでは、進行度0.5の時点で8割進んでいると、勢いよく入って静かに止まる印象になる。上の図のように中間のキーを0.8へ上げるだけで、コードを変えずにこの緩急が作れる。逆に中間を低くすれば、ゆっくり動き出して最後に加速する形になる。

## つまずきやすい点(よくある誤解)

- 時間そのものではなく進行度を渡す設計にしないと、所要時間を変えるたびに曲線も直すことになる
- キーの外側(進行度が0未満・1超)の扱いは設定で変わるため、範囲をそろえて渡す
- 曲線の値は単なる数値で、位置や大きさへの変換はコード側の責任になる
- アニメーションクリップのキーとは別管理であり、再生や状態遷移の機能は持たない

## 実装例(コード)

```csharp
using UnityEngine;

public class SlideIn : MonoBehaviour
{
    [SerializeField] AnimationCurve curve; // Inspectorで形を決める
    [SerializeField] float duration = 0.5f;
    float elapsed;
    Vector3 startPos;
    Vector3 endPos;

    void Start()
    {
        startPos = transform.position + Vector3.left * 3f;
        endPos = transform.position;
    }

    void Update()
    {
        elapsed += Time.deltaTime;
        float t = Mathf.Clamp01(elapsed / duration); // 進行度0〜1
        float v = curve.Evaluate(t);                 // 曲線の値
        transform.position = Vector3.Lerp(startPos, endPos, v);
    }
}
```

## まとめ

AnimationCurveは「進行度→値」の変換を曲線として外出しする仕組み。コードは進行度を渡すだけにし、緩急の調整はInspectorの曲線に任せる分業が効く。
