---
name: Blenderモディファイアスタックの適用順
category: DCC
subcategory: Blender
masteryBadge: advanced
summary: スタック内のモディファイアは上から順に適用される。順序を変えるだけで結果が大きく変わる。
operationSteps:
  - label: 片側だけをモデリングする
    note: 元のメッシュは左右の片側だけを作る
  - label: Mirrorモディファイアを追加する
    note: 反対側に鏡像を生成する
  - label: Subdivision Surfaceを下に積む
    note: 全体を分割して滑らかにする
  - label: 順序を入れ替えて比べる
    note: ドラッグで並び替えると、同じ組み合わせでも結果が変わる
  - label: 確定は最後に行う
    note: Applyすると非破壊性が失われるため、順序調整は確定前に済ませる
visual:
  kind: tree
  mode: stack
  question: MirrorとSubdivisionの順を逆にすると、継ぎ目はどうなる?
  valueLabel: その段の結果
  legend:
    - key: good
      label: 継ぎ目が滑らか
      tone: green
      mark: ○
    - key: bad
      label: 継ぎ目が不自然
      tone: pink
      mark: ×
  items:
    - id: base
      label: 元のメッシュ
      note: 片側だけ
    - id: mirror
      label: Mirror
      note: 鏡像を生成
    - id: subdiv
      label: Subdivision Surface
      note: 分割して滑らかに
  steps:
    - short: 片側を作る
      run:
        - base
      values:
        base: 片側だけの形
      verdict: 元のメッシュは左右の片側だけを作る。反対側はまだ無い
    - short: Mirror追加
      run:
        - mirror
      values:
        mirror: 左右がそろった形
      verdict: Mirrorが反対側に鏡像を生成し、左右対称の形になる
    - short: Subdivを積む
      run:
        - subdiv
      state:
        subdiv: good
      values:
        subdiv: 継ぎ目も滑らか
      verdict: ○ 上から順に適用されるので、鏡像ができてから全体が滑らかになり、継ぎ目も自然に処理される
    - short: 順序を逆にする
      order:
        - base
        - subdiv
        - mirror
      run:
        - subdiv
        - mirror
      state:
        mirror: bad
        subdiv: bad
      values:
        subdiv: 片側だけ滑らかに
        mirror: 継ぎ目に分割線
      verdict: × Subdivisionを先にすると、ミラー境界の継ぎ目が滑らかに処理されず分割線が不自然に見える
    - short: 確定は最後
      order:
        - base
        - mirror
        - subdiv
      state:
        mirror: good
        subdiv: good
      values:
        mirror: 左右がそろった形
        subdiv: 継ぎ目も滑らか
      verdict: ○ 順序を戻し、確定する場合は上のMirrorから順にApplyする。Applyすると非破壊性が失われるので、調整は確定前に済ませる
  summary: スタックは上から順に計算される。Mirror→Subdivisionの順で継ぎ目が滑らかになる。
tips:
  - 形が崩れたら、モディファイアの値より先にスタックの並び順を疑う
  - Applyは最後の手段にする。順序や値の調整は非破壊のうちに済ませる
  - 重いときは作業中に一部のモディファイアを無効化して、表示を軽くする
---

## 概要

Blenderのモディファイアは、メッシュに対して非破壊的に効果を積み重ねられる仕組み。重要なのは、モディファイアスタックの**上から下へ順番に適用される**という点で、同じモディファイアの組み合わせでも並び順が変わると最終的な形状が変わる。

## 基礎文法

代表的な組み合わせ例(Mirror → Subdivision Surfaceの順):

1. 元のメッシュ(片側だけをモデリング)
2. Mirrorモディファイア適用 — 反対側に鏡像を生成
3. Subdivision Surfaceモディファイア適用 — 全体を分割して滑らかにする

この順序を逆にする(Subdivision Surfaceを先に適用)と、ミラー境界の継ぎ目が滑らかに処理されず、分割線が不自然に見えることがある。

## つまずきやすい点

- モディファイアスタックの順序は「見た目のリスト順」がそのまま「計算される順序」であるため、ドラッグで並び替えるだけで結果が変わることを意識していないと原因不明の形状崩れに悩まされる
- モディファイアを適用(Apply)して確定させると非破壊性が失われるため、順序調整は確定前に行うのが安全
- 複数のモディファイアを重ねるとビューポートの表示負荷が増える。作業中は一部を無効化(モンキーアイコンのオフ)しておくと快適に編集できる

## 実装例(コード)

このエントリはCSSステップアニメーション(モディファイアスタックを上から順に適用していく様子)で可視化されています。詳細ページの可視化ペインを参照してください。
