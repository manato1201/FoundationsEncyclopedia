---
name: Helmの基礎
category: IT知識
subcategory: コンテナ・仮想化
summary: Kubernetesのマニフェストをチャートとして束ね、値を差し替えて環境ごとに展開できるパッケージ管理。
operationSteps:
  - label: チャートのテンプレートを用意する
    note: マニフェストの雛形と、差し替え可能な値を分ける
  - label: valuesで環境ごとの値を渡す
    note: イメージのタグや台数などを環境別に指定する
  - label: レンダリング結果を確認して適用する
    note: helm templateでYAMLを見てから、installやupgradeで展開する
  - label: リリース履歴から前の版へ戻す
    note: 問題があれば、残った履歴から選んで戻せる
visual:
  kind: zones
  question: 同じチャートで、開発と本番をどう分ける?
  legend:
    - { key: chart, label: チャート, tone: blue, mark: 雛 }
    - { key: values, label: 値の差し替え, tone: amber, mark: 値 }
    - { key: applied, label: 適用済み, tone: green, mark: ○ }
  zones:
    - { id: dev, label: 開発者, note: 用意する側 }
    - { id: helm, label: Helm, note: テンプレートを展開 }
    - { id: k8s, label: Kubernetes, note: クラスタ }
  items:
    - { id: chart, label: "チャート(雛形+既定値)" }
    - { id: vals, label: "values(本番: 台数多め)" }
    - { id: manifest, label: "YAML(レンダリング済み)" }
    - { id: prev, label: "前の版のリリース" }
  steps:
    - short: チャート
      place: { chart: helm, vals: dev, manifest: null, prev: null }
      state: { chart: chart }
      highlight: [chart]
      verdict: マニフェストの雛形と既定値を、チャートとして束ねてHelmへ渡す
    - short: 値の差し替え
      place: { vals: helm }
      state: { vals: values }
      highlight: [vals]
      verdict: 環境ごとの違いはvaluesに切り出し、雛形は共通に保つ
    - short: 確認と適用
      place: { manifest: k8s }
      state: { manifest: applied }
      highlight: [manifest]
      zoneFocus: [k8s]
      verdict: ○ レンダリングしたYAMLを確認してから適用する。リリースとして履歴が残る
    - short: 戻す
      place: { prev: k8s, manifest: null }
      state: { prev: applied }
      highlight: [prev]
      verdict: ○ 問題があれば、リリース履歴から前の版を選んで再適用できる
  summary: 雛形はチャート、環境差はvalues。履歴が残り、前の版へ戻す操作もできる。
tips:
  - 適用前にレンダリング結果を見て、意図しない値が入っていないか確かめる。
  - 秘密情報はvaluesに平文で置かず、別の管理手段と組み合わせる。
  - チャートの版とアプリの版を分け、どちらが変わったか追えるようにする。
---

## 概要

Helmは、Kubernetesのマニフェスト一式を**チャート**というパッケージにまとめ、値の差し替えや版管理をできるようにするツールである。DeploymentやService、ConfigMapなどを環境ごとにコピーして書き換える代わりに、雛形を1つ持ち、環境差を値として渡せる。

## 仕組み

- チャート: テンプレート(雛形)と既定の値、メタ情報を束ねたもの
- values: イメージのタグ、台数、ホスト名など、差し替える値の集まり
- リリース: チャートをクラスタに展開した実体。版の履歴が残る

展開時にはテンプレートとvaluesが合成されて通常のYAMLになり、それがKubernetesに適用される。`helm template`で、適用前に生成されるYAMLだけを確認できる。

## つまずきやすい点

- よくある誤解: 「Helmがクラスタの中で動き続ける」。Helmは主に手元やCIからマニフェストを生成・適用する道具で、適用後のPodの面倒を見るのはKubernetes側である。
- テンプレートの条件分岐を増やしすぎると、生成結果が読みにくくなる。複雑な分岐はvaluesの設計で吸収できないか先に考える。
- valuesファイルにパスワードなどを平文で書いてリポジトリに置くと漏えいの原因になる。秘密情報は別の仕組みで渡す。

## 実装例(コード)

```bash
# 生成されるYAMLを事前に確認する
helm template myapp ./chart -f values-prod.yaml

# 展開し、履歴を確認する
helm install myapp ./chart -f values-prod.yaml
helm history myapp

# 前の版へ戻す
helm rollback myapp 1
```

## まとめ

Helmは、雛形(チャート)と環境差(values)を分けてKubernetesの展開を管理する道具である。適用前のレンダリング確認と、リリース履歴による戻しが運用上の要点になる。
