---
name: モノレポとポリレポの違い
category: IT知識
subcategory: バージョン管理
summary: 複数のプロジェクトを1つのリポジトリに置くか、プロジェクトごとに分けるかという構成の選択。横断変更のしやすさと権限・規模の管理がトレードオフになる。
operationSteps:
  - label: 構成を比べる
    note: 1リポジトリに全部か、プロジェクトごとに分けるか
  - label: 横断変更を考える
    note: 共通ライブラリと利用側を同時に変える場面
  - label: 権限と公開範囲を見る
    note: 一部だけ見せたい・公開したい場合
  - label: CIとビルド範囲を見る
    note: 変更に関係する部分だけ実行できるか
  - label: 条件で選ぶ
    note: 結合の強さとチーム構成で決める
visual:
  kind: compare
  question: プロジェクト群は、1つのリポジトリと複数、どちらに置く?
  columns:
    - { id: mono, label: モノレポ, tag: MONOREPO, tone: cyan, units: { count: 6, cols: 3, label: プロジェクト } }
    - { id: poly, label: ポリレポ, tag: POLYREPO, tone: violet, units: { count: 6, cols: 3, label: プロジェクト } }
  steps:
    - short: 構成
      cells:
        mono: { lit: 6, order: all, text: 1つのリポジトリに全部 }
        poly: { lit: 6, order: row, text: プロジェクトごとに分離 }
      verdict: 置き場所の単位が違うだけで、コード自体は同じである
    - short: 横断変更
      cells:
        mono: { lit: 6, order: all, mark: good, text: 1コミットで全部直せる }
        poly: { lit: 2, order: row, mark: fair, text: 版上げと追随が別々 }
      verdict: ○ 共通部品と利用側の同時変更はモノレポが速い
    - short: 権限
      cells:
        mono: { lit: 6, order: all, mark: fair, text: 全体が見えてしまう }
        poly: { lit: 2, order: row, mark: good, text: リポジトリ単位で制限 }
      verdict: 一部だけ公開・制限したい場合はポリレポが素直である
    - short: CI範囲
      cells:
        mono: { lit: 3, order: diagonal, mark: fair, text: 影響範囲の判定が要る }
        poly: { lit: 2, order: row, mark: good, text: そのプロジェクトだけ実行 }
      verdict: △ モノレポは変更影響の絞り込み仕組みが前提になる
    - short: 選択
      cells:
        mono: { lit: 6, order: all, mark: good, text: 結合が強い製品群向き }
        poly: { lit: 6, order: row, mark: good, text: 独立性が高い製品群向き }
      verdict: どちらが正解ではなく、結合の強さと運用体制で選ぶ
  summary: 横断変更の速さか、独立性と権限の分けやすさかで選ぶ。
tips:
  - モノレポではsparse-checkoutや影響範囲CIなど、規模対策の道具が前提になる
  - ポリレポでは共通ライブラリの版管理と追随の遅れが運用コストになる
  - 後からの移行は履歴の扱いが重い。最初の構成選びで将来の結合度を見積もる
---

## 概要

複数のプロジェクト(アプリ、共通ライブラリ、ツールなど)を置く場所の選び方として、1つのリポジトリに全部入れる **モノレポ** と、プロジェクトごとにリポジトリを分ける **ポリレポ** がある。どちらも広く使われており、正解は製品同士の結合の強さとチームの運用体制で変わる。

## 仕組み

```text
モノレポの例
repo/
  apps/web/      アプリ
  apps/api/      サーバー
  packages/ui/   共通UIライブラリ

ポリレポの例
web-repo/        アプリ
api-repo/        サーバー
ui-repo/         共通UIライブラリ(版を付けて配布)
```

モノレポでは共通ライブラリの変更と利用側の追随を1つのコミット・1つのプルリクエストで完結でき、版のずれが起きにくい。一方でリポジトリが大きくなり、[sparse-checkout](/foundations/git-sparse-checkout-basics)で展開範囲を絞ったり、変更の影響範囲だけCIを実行したりする仕組みが要る。

ポリレポでは権限・公開範囲・リリース周期をプロジェクトごとに分けやすく、1つが壊れても他へ波及しにくい。一方で共通ライブラリは版を付けて配布し、利用側が追随するまでの間、版のばらつきが生まれる。

## つまずきやすい点

- モノレポで「全部入り」にしても、フォルダ構成と依存の向きを決めないと、どこからでも参照し合う密結合になる
- ポリレポで共通部品をコピーして増やすと、修正の横展開漏れが起きる。版管理されたライブラリとして配布する
- アクセス権限を細かく分けたい要件がある場合、モノレポではリポジトリ単位の権限では足りないことがある

## よくある誤解

「モノレポは大きな会社向け、ポリレポは小さいチーム向け」とは限らない。決め手は規模そのものより、プロジェクト同士を同時に変える頻度である。

## まとめ

同時変更が多いならモノレポ、独立性と権限分離が重要ならポリレポ。選んだ側の運用コスト(影響範囲CIか、版の追随か)を引き受ける前提で決める。
