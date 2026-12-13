---
name: "スナップショットテストの基礎"
category: Framework
subcategory: テスト・CI
summary: "出力の全体を保存しておき、次回以降の出力と比べるテスト。意図しない変化に気づくための仕組み。"
operationSteps:
  - label: "初回実行で出力を保存する"
    note: "画面の描画結果やJSON全体をファイルに残す"
  - label: "次回以降は保存済みと比べる"
    note: "同じ出力なら合格する"
  - label: "差分が出たら内容を確認する"
    note: "意図した変更か、事故かを人間が判断する"
  - label: "意図した変更なら保存を更新する"
    note: "差分を確認したうえで新しい基準にする"
visual:
  kind: zones
  question: "出力が変わったとき、差分はどこに出る?"
  arrows: false
  legend:
    - { key: saved, label: "保存済みの基準", tone: blue, mark: "基" }
    - { key: same, label: "一致", tone: green, mark: "○" }
    - { key: diff, label: "差分あり", tone: amber, mark: "差" }
  zones:
    - { id: store, label: "保存済み基準", note: "リポジトリに含める" }
    - { id: run, label: "今回の出力", note: "新しい出力" }
    - { id: diffzone, label: "差分", note: "- 基準 / + 今回" }
  items:
    - { id: b1, label: "見出し: Hello" }
    - { id: b2, label: "ボタン: 送信" }
    - { id: b3, label: "価格: 100円" }
    - { id: o1, label: "見出し: Hello" }
    - { id: o2, label: "ボタン: 送信" }
    - { id: o3same, label: "価格: 100円" }
    - { id: o3diff, label: "価格: 120円" }
    - { id: dminus, label: "- 価格: 100円" }
    - { id: dplus, label: "+ 価格: 120円" }
  steps:
    - short: "初回に保存"
      place: { b1: store, b2: store, b3: store, o1: null, o2: null, o3same: null, o3diff: null, dminus: null, dplus: null }
      state: { b1: saved, b2: saved, b3: saved }
      verdict: "初回の出力を1行ずつ基準として保存し、リポジトリに含める"
    - short: "比べて一致"
      place: { o1: run, o2: run, o3same: run }
      state: { o1: same, o2: same, o3same: same }
      highlight: [b1, b2, b3, o1, o2, o3same]
      verdict: "○ 次回以降、出力が基準と全行同じなら合格する"
    - short: "差分が出る"
      place: { o3same: null, o3diff: run, dminus: diffzone, dplus: diffzone }
      state: { o3diff: diff, dminus: diff, dplus: diff }
      highlight: [b3, o3diff, dminus, dplus]
      verdict: "△ 価格の行だけが差分に出る。正しい変更かは人間が判断する"
    - short: "基準を更新"
      place: { o3diff: store, b3: null, dminus: null, dplus: null }
      state: { o3diff: saved }
      callout: { value: "確認してから更新", label: "盲目的な更新は禁止" }
      highlight: [o3diff]
      verdict: "意図した変更なら、差分を確認したうえで120円を新しい基準にする"
  summary: "変化に気づくための仕組みであり、正しさの判断は人間が行う。差分を見ずに更新すると意味が消える。"
tips:
  - "差分が大きすぎて読めない場合は、対象を小さく分けて保存すると確認しやすい"
  - "日時やランダムなIDなど、毎回変わる値は保存前に固定するか除いておく"
  - "更新したスナップショットは、コードの変更と同じようにレビューで確認する"
---

## 概要

スナップショットテストは、画面の描画結果やJSONなどの出力全体をファイルに保存しておき、次回以降の実行結果と比べるテスト。差分が出れば失敗し、「何かが変わった」ことを知らせる。UIコンポーネントのテストでよく使われる。

## 仕組み

- 初回実行では出力がそのまま保存され、基準になる(CIの--ci等では新規保存せず失敗する場合がある)。保存ファイルはリポジトリに含めて共有する
- 次回以降は、今回の出力と保存済みの基準を比べ、一致すれば合格、差分があれば失敗する
- 意図した変更の場合は、差分を確認したうえで保存を更新し、新しい基準にする
- 期待値を1つずつ書く代わりに全体を比べるため、大きな出力の変化検知に向く

## つまずきやすい点

- 差分を見ずに更新コマンドを実行すると、バグによる変化まで基準になってしまう。確認が本体である
- 基準が大きすぎると差分が読めず、誰も確認しなくなる。対象は小さく分ける
- 日時やランダムな値が含まれると毎回差分が出るため、固定するか除外しておく

## 実装例(コード)

```javascript
// Jestでの例。初回は保存され、次回以降は比べられる
test("ボタンが描画される", () => {
  const { asFragment } = render(<Button label="送信" />);
  expect(asFragment()).toMatchSnapshot();
});
```
