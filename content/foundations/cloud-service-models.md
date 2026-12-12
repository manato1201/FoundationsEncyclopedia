---
name: IaaS/PaaS/SaaSの違い
category: IT知識
subcategory: クラウド
masteryBadge: done
summary: クラウドサービスが「どこまでを提供者が管理し、どこからを利用者が管理するか」で分類する3つのモデル。
operationSteps:
  - label: IaaSはOS以上を自分で管理する
    note: 物理サーバー・ネットワーク・仮想化基盤を提供者が管理する
  - label: PaaSは主にコードを書けば動く
    note: OSや実行環境の管理も提供者が担う
  - label: SaaSはアプリケーションをそのまま使う
    note: 利用者は主にデータの入力・利用と、権限などの設定を行う
  - label: 必要な管理範囲に応じて選ぶ
    note: 手軽さと自由度はトレードオフの関係にある
visual:
  kind: tiers
  question: クラウドの提供者は、どこまで管理してくれる?
  legend:
  - key: saas
    label: SaaS
    tone: green
  - key: paas
    label: PaaS
    tone: blue
  - key: iaas
    label: IaaS
    tone: violet
  scale:
    label: 管理範囲(利用者)
    ticks:
    - 狭い
    - 広い
  columns:
    value: 管理
    extra: 例
  tiers:
  - id: saas
    label: SaaS
    key: saas
    bar: 20
    value: データ
    extra: Gmail他
  - id: paas
    label: PaaS
    key: paas
    bar: 55
    value: コード
    extra: Vercel他
  - id: iaas
    label: IaaS
    key: iaas
    bar: 90
    value: OSから上
    extra: EC2
  gaps:
  - id: toSaas
    after: saas
    label: アプリも提供者
  - id: toPaas
    after: paas
    label: OSも提供者
  steps:
  - short: IaaS
    reveal:
    - iaas
    focus:
    - iaas
    verdict: 提供者は物理・ネットワーク・仮想化基盤まで。OS のパッチやスケーリングの設定は利用者の仕事
  - short: PaaS
    reveal:
    - paas
    focus:
    - paas
    gaps:
    - toPaas
    verdict: OS と実行環境も提供者が持つ。利用者は主にコードを書けば動く
  - short: SaaS
    reveal:
    - saas
    focus:
    - saas
    gaps:
    - toSaas
    verdict: アプリも提供者のもの。利用者は主にデータを入れて使う
  - short: 選ぶ
    focus:
    - saas
    - iaas
    verdict: ○ 上ほど手軽、下ほど自由。自分で管理したい範囲に合わせて選ぶ
  summary:
    columns:
    - IaaS
    - PaaS
    - SaaS
    rows:
    - label: 提供者が管理
      cells:
      - 物理・ネットワーク・仮想化基盤
      - + OS・実行環境
      - アプリ全体
    - label: 利用者が管理
      cells:
      - OS・ミドルウェア・アプリ
      - アプリのコード
      - データの入力・利用
    - label: 手軽さ
      cells:
      - △ 設定が多い
      - ○ 主にコードを書く
      - ○ すぐ使える
    - label: 自由度
      cells:
      - ○ OS から選べる
      - △ 実行環境の範囲内
      - × 機能は提供者しだい
tips:
  - 選ぶ前に、OSのパッチやスケーリング設定を誰がやるかを一覧にして責任の境目を確かめるとよい
  - 手軽さで選んだ後でも、自由度が足りなくなったときに移せるか出口を考えておく
  - 同じアプリでも部分ごとにモデルを変えられるため、全部を1つにそろえなくてよい
---

## 概要

クラウドサービスは、インフラからアプリケーションまでのどの層を提供者が管理するかによって、IaaS・PaaS・SaaSという3つのモデルに分類されることが多い。上に行くほど利用者が管理する範囲は狭くなり、手軽さが増す代わりに自由度は下がる。

## 基礎文法

| モデル | 提供者が管理する範囲                   | 利用者が管理する範囲               | 代表例                         |
| ------ | -------------------------------------- | ---------------------------------- | ------------------------------ |
| IaaS   | 物理サーバー、ネットワーク、仮想化基盤 | OS、ミドルウェア、アプリケーション | AWS EC2、Google Compute Engine |
| PaaS   | 上記に加えOS、実行環境                 | 主にアプリケーションのコード       | Vercel、Heroku                 |
| SaaS   | アプリケーション全体                   | 主にデータの入力・利用と権限設定   | Gmail、Slack                   |

## つまずきやすい点

- 「クラウドだから自動でスケールする」「クラウドだから安全」という誤解が起きやすいが、実際に何が自動化されているかはサービスモデルによって大きく異なる。IaaSではOSのパッチ適用やスケーリングの設定まで利用者側の責任範囲になる
- Next.jsアプリをVercelにデプロイする本図鑑の構成はPaaSに近い。サーバーのプロビジョニングやOSの管理を意識せずに、コードをpushするだけでデプロイできる点がPaaSの利点として現れている
- 「責任共有モデル」という考え方があり、クラウド提供者と利用者のどちらがどのセキュリティ対策に責任を持つかは、選んだサービスモデルによって境界線が変わる。IaaSを使う場合、OSレベルの脆弱性対応は利用者の責任になることが多い

## 実装例(コード)

このエントリはサービス分類の整理が主題のため、コード例の代わりに上記の比較表で違いを説明しています。
