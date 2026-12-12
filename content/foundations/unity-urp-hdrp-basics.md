---
name: URP/HDRPの違い
category: ツール別
subcategory: Unity
summary: 描画パフォーマンス重視のURPと、視覚品質重視のHDRP。Unityが提供する2つのScriptable Render Pipeline。
operationSteps:
  - label: "目的を決める"
    note: "対応する機材と、求める見た目を考える"
  - label: "URPを選ぶ場合"
    note: "軽く、幅広い機材に向く。モバイルなどに使われる"
  - label: "HDRPを選ぶ場合"
    note: "高品質な表現ができるが、高い性能が要る"
  - label: "プロジェクトに導入する"
    note: "選んだレンダーパイプラインを設定する"
  - label: "機能の対応を確認する"
    note: "使いたい機能が、選んだものに対応しているかを確認する"
visual:
  columns:
    - id: urp
      label: URP
      tag: UNIVERSAL
      tone: green
      units:
        cols: 6
        count: 12
        label: 対応できる機材の広さ(イメージ)
    - id: hdrp
      label: HDRP
      tag: HIGH DEFINITION
      tone: violet
      units:
        cols: 6
        count: 12
        label: 対応できる機材の広さ(イメージ)
  kind: compare
  question: URPとHDRPは、対応する機材と見た目がどう違う?
  steps:
    - cells:
        hdrp:
          lit: 0
          text: 対応機材と見た目を考える
        urp:
          lit: 0
          text: 対応機材と見た目を考える
      short: 目的を決める
      verdict: 先に対応する機材と求める見た目を決める。後からの切り替えは互換性がなく非常に手間がかかる
    - cells:
        hdrp:
          lit: 4
          mark: poor
          note: モバイル等は対応対象外
          order: row
          text: 高い性能が要る
        urp:
          lit: 11
          mark: good
          note: モバイルなど
          order: row
          text: 軽く幅広い機材に向く
      short: URPを選ぶ場合
      verdict: ○ URPは軽量でモバイルを含む幅広いプラットフォームに対応する
    - cells:
        hdrp:
          lit: 4
          mark: good
          note: 高性能PC・コンソール
          text: 物理ベースの高度なライティング
        urp:
          lit: 11
          mark: fair
          text: 描画品質は標準的
      short: HDRPを選ぶ場合
      verdict: ○ HDRPは高品質な表現ができるが、対応できる機材は高性能なものに限られる
    - cells:
        hdrp:
          lit: 4
          text: 選んだパイプラインを設定
        urp:
          lit: 11
          text: 選んだパイプラインを設定
      short: プロジェクトに導入
      verdict: プロジェクト初期に選んで設定する。Built-in向けのシェーダーやアセットはそのまま動かないことが多い
    - cells:
        hdrp:
          lit: 4
          mark: fair
          note: 最新のドキュメントで確認
          text: 使いたい機能の対応を確認
        urp:
          lit: 11
          mark: fair
          note: 高品質化の範囲は広がっている
          text: 使いたい機能の対応を確認
      short: 機能の対応を確認
      verdict: △ 単純な棲み分けで決めず、使いたい機能が対応しているかを最新のドキュメントで確かめる
  summary:
    columns:
      - 対象
      - 描画品質
      - パフォーマンス
    note: 切り替えは互換性がなく手間がかかるので、プロジェクト初期に決める。
    rows:
      - cells:
          - モバイル・幅広い機材
          - 標準的
          - ○ 軽量
        label: URP
      - cells:
          - 高性能PC・コンソール
          - ○ 物理ベースの高度なライティング
          - △ 相応の性能を要求
        label: HDRP
    title: URPとHDRP
tips:
  - URPかHDRPかは、対象プラットフォームと求める品質を踏まえてプロジェクト初期に決めるとよい
  - アセットストアの素材を使う前に、対応するパイプラインを確かめてから取り込むとよい
  - 棲み分けの常識だけで決めず、開始時点の最新のドキュメントで対応範囲を確かめる
---

## 概要

Unityは、旧来の固定的な描画パイプライン(Built-in Render Pipeline)に代わり、用途に応じてカスタマイズ可能な「Scriptable Render Pipeline(SRP)」という仕組みを提供している。その代表的な実装がURP(Universal Render Pipeline、幅広いプラットフォームでの性能重視)とHDRP(High Definition Render Pipeline、高品質なビジュアル重視)の2つ。

## 基礎文法

| 観点           | URP                              | HDRP                           |
| -------------- | -------------------------------- | ------------------------------ |
| 対象           | モバイル、幅広いプラットフォーム | 高性能PC、コンソール           |
| 描画品質       | 標準的                           | 物理ベースの高度なライティング |
| パフォーマンス | 軽量                             | 相応の性能を要求する           |

## つまずきやすい点

- プロジェクトを一度作成した後にURPとHDRPを切り替えるのは、[シェーダーノード](/foundations/blender-shading-nodes-basics)やマテリアルの互換性がないため非常に手間がかかる。プロジェクトの初期段階で、対象プラットフォームと求める品質を踏まえてどちらを使うか決めておくことが重要
- Built-in Render Pipeline向けに作られたシェーダーやアセットは、URP/HDRPではそのまま動作しないことが多い。既存プロジェクトの移行や、アセットストアの素材を使う際は、対応するパイプラインを事前に確認する必要がある
- 「URPは軽量だからモバイル、HDRPは高品質だからPC」という単純な棲み分けだけでなく、実際にはURPでも十分に高品質な表現が可能な範囲が年々広がっている。プロジェクト開始時点での最新のUnityのドキュメントを確認するのが実務的

## 実装例(コード)

このエントリはレンダーパイプラインの選択・比較が主題のため、コード例の代わりに上記の比較表で違いを整理しています。
