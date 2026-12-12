---
name: セマンティックバージョニングの基礎
category: IT知識
subcategory: バージョン管理
summary: MAJOR.MINOR.PATCHという3つの数値に「何が変わったか」の意味を持たせるバージョン番号の付け方の規約。
operationSteps:
  - label: バグ修正だけならPATCHを上げる
    menuPath: "1.4.2 -> 1.4.3"
    note: 後方互換性を保ったバグ修正のみの変更
  - label: 機能追加ならMINORを上げる
    menuPath: "1.4.2 -> 1.5.0"
    note: 後方互換性を保ったまま機能を追加した変更
  - label: 破壊的変更ならMAJORを上げる
    menuPath: "1.4.2 -> 2.0.0"
    note: 既存の使い方が動かなくなる可能性がある変更
  - label: 利用者がバージョン番号から影響範囲を判断する
    note: 番号を見ただけで、更新しても安全かどうかをある程度予測できる
visual:
  kind: compare
  question: 1.4.2の次は、変更の種類でどう上がる?
  legend:
    - key: digit
      label: 上がる桁
      tone: blue
      mark: ↑
  columns:
    - id: patch
      label: PATCH
      tag: バグ修正
      tone: green
      units:
        count: 3
        cols: 3
        label: MAJOR.MINOR.PATCH
    - id: minor
      label: MINOR
      tag: 機能追加
      tone: amber
      units:
        count: 3
        cols: 3
        label: MAJOR.MINOR.PATCH
    - id: major
      label: MAJOR
      tag: 破壊的変更
      tone: pink
      units:
        count: 3
        cols: 3
        label: MAJOR.MINOR.PATCH
  steps:
    - short: PATCH
      cells:
        patch:
          lit: 3
          mark: good
          text: 1.4.2 → 1.4.3
          note: 互換性を保つ修正
        minor:
          lit: 2
          text: MINORは据え置き
        major:
          lit: 1
          text: MAJORは据え置き
      verdict: ○ バグ修正だけならPATCHを上げて1.4.3。利用者は安心して更新できる
    - short: MINOR
      cells:
        patch:
          lit: 0
          text: PATCHは0に戻る
        minor:
          lit: 2
          mark: good
          text: 1.4.2 → 1.5.0
          note: 互換性を保つ追加
        major:
          lit: 1
          text: MAJORは据え置き
      verdict: ○ 互換性を保った機能追加ならMINORを上げて1.5.0、下の桁は0に戻る
    - short: MAJOR
      cells:
        patch:
          lit: 0
          text: PATCHは0に戻る
        minor:
          lit: 0
          text: MINORも0に戻る
        major:
          lit: 1
          mark: poor
          text: 1.4.2 → 2.0.0
          note: 既存の使い方が壊れうる
      verdict: △ 破壊的変更ならMAJORを上げて2.0.0。利用者は移行の確認が要る
    - short: 利用者の判断
      cells:
        patch:
          lit: 3
          mark: good
          text: ^1.4.2/~1.4.2の範囲で更新可
        minor:
          lit: 2
          mark: fair
          text: ^1.4.2なら自動更新の範囲
        major:
          lit: 1
          mark: poor
          text: ^1.4.2/~1.4.2の範囲外。手で確認
      verdict: 基準が1.4.2なら、番号を見るだけで更新して安全かどうかをある程度予測できる
  summary:
    columns:
      - PATCH
      - MINOR
      - MAJOR
    rows:
      - label: 変更
        cells:
          - バグ修正
          - 機能追加
          - 破壊的変更
      - label: 互換性
        cells:
          - ○ 保つ
          - ○ 保つ
          - × 壊れうる
tips:
  - 作者が規約を守るとは限らないので、ロックファイルで実際のバージョンを固定しておくとよい。
  - 1.x以上では^はMAJORが変わらない範囲（0.xではより狭い）、~はMINORが変わらない範囲と確かめる。
  - 0.x.x系はMINOR更新でも破壊的変更が入りうるので、更新前に変更履歴を確かめるとよい。
---

## 概要

セマンティックバージョニング(SemVer)は、`1.4.2`のような`MAJOR.MINOR.PATCH`の3部構成でバージョン番号を管理する規約。それぞれの数値の増加が「どんな変更が含まれるか」を意味的に表現するため、利用者はバージョン番号を見ただけで更新の影響範囲を予測できる。

## 基礎文法

- **MAJOR**: 後方互換性を壊す変更(既存の使い方が動かなくなる可能性がある)
- **MINOR**: 後方互換性を保ったまま機能を追加した変更
- **PATCH**: 後方互換性を保ったままバグ修正のみを行った変更

```json
{
  "dependencies": {
    "next": "16.2.10", // 完全一致(このバージョンに固定)
    "react": "^19.2.4", // MAJORが変わらない範囲での自動更新を許可
    "eslint": "~9.0.0" // PATCHの範囲での自動更新のみを許可
  }
}
```

## つまずきやすい点

- SemVerは「規約」であり、パッケージの作者が正しく守っているとは限らない。MINORバージョンの更新のつもりが実は破壊的変更を含んでいた、という事故は珍しくなく、`package-lock.json`のようなロックファイルで実際にインストールされるバージョンを固定しておくことが重要になる
- `^`(キャレット)と`~`(チルダ)の意味の違いを混同しやすい。`^19.2.4`はメジャーバージョンが変わらない範囲(`19.x.x`)、`~9.0.0`はマイナーバージョンが変わらない範囲(`9.0.x`)を許容するという違いがある
- 0.x.x系(メジャーバージョンが0)のパッケージは、SemVerの慣習上「まだ安定版に達していない」という扱いになり、MINORバージョンの更新でも破壊的変更が入ることが許容されている

## 実装例(コード)

```bash
# npmでSemVerに沿ったバージョンを上げるコマンド
npm version patch   # 1.4.2 -> 1.4.3
npm version minor    # 1.4.2 -> 1.5.0
npm version major    # 1.4.2 -> 2.0.0
```
