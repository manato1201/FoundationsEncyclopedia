---
name: リージョンとアベイラビリティゾーン
category: IT知識
subcategory: クラウド
summary: クラウドのデータセンターを地理的・物理的に分割する単位。障害時の可用性設計の基礎になる。
operationSteps:
  - label: リージョンを選ぶ
    note: 利用者に地理的・法的に近いリージョンを選択する
  - label: リージョン内の複数AZにサーバーを分散配置する
    note: 電源・ネットワークが独立した複数のデータセンター群に分ける
  - label: 1つのAZで障害が発生する
    note: 停電や火災等、物理的な障害を想定する
  - label: 他のAZが稼働し続け、条件がそろえばサービスを維持する
    note: マルチAZ構成によって単一障害点を避けられる
visual:
  directed: true
  edges:
    - from: tokyo
      hidden: true
      to: az1a
    - from: tokyo
      hidden: true
      to: az1c
    - from: tokyo
      hidden: true
      to: az1d
    - from: az1a
      hidden: true
      to: web1
    - from: az1c
      hidden: true
      to: web2
    - from: az1d
      hidden: true
      to: web3
  kind: graph
  legend:
    - key: region
      label: リージョン
      mark: R
      tone: violet
    - key: ok
      label: 稼働中
      mark: ○
      tone: green
    - key: down
      label: 障害中
      mark: ×
      tone: pink
    - key: link
      label: 所属・振り分け
      mark: —
      tone: blue
  nodes:
    - hidden: true
      id: tokyo
      label: 東京
      x: 50
      'y': 0
    - hidden: true
      id: az1a
      label: AZ-1a
      x: 15
      'y': 38
    - hidden: true
      id: az1c
      label: AZ-1c
      x: 50
      'y': 38
    - hidden: true
      id: az1d
      label: AZ-1d
      x: 85
      'y': 38
    - hidden: true
      id: web1
      label: web-1
      x: 15
      'y': 78
    - hidden: true
      id: web2
      label: web-2
      x: 50
      'y': 78
    - hidden: true
      id: web3
      label: web-3
      x: 85
      'y': 78
  question: AZ-1aで停電が起きると、サービスはどうなる?
  steps:
    - focus:
        - tokyo
      nodes:
        tokyo: region
      short: リージョン
      verdict: 利用者に地理的・法的に近い東京リージョンを選ぶ
    - edges:
        az1a>web1: link
        az1c>web2: link
        az1d>web3: link
        tokyo>az1a: link
        tokyo>az1c: link
        tokyo>az1d: link
      focus:
        - web1
        - web2
        - web3
      nodes:
        az1a: ok
        az1c: ok
        az1d: ok
        web1: ok
        web2: ok
        web3: ok
      short: 分散配置
      verdict: 電源・ネットワークが独立した3つのAZに、サーバーを1台ずつ分ける
    - focus:
        - az1a
        - web1
      nodes:
        az1a: down
        web1: down
      notes:
        az1a: 停電
        web1: 停止
      short: AZ障害
      verdict: × AZ-1aが停電し、web-1は止まる
    - callout:
        label: 残ったサーバー
        value: 2/3台
      focus:
        - web2
        - web3
      nodes:
        az1c: ok
        az1d: ok
      notes:
        web2: 稼働
        web3: 稼働
      short: 継続
      verdict: ○ 他のAZの2台が動き続ける。振り分けと容量が足りていれば、サービスを維持できる
  summary: 1つのAZに集めると、その障害で全体が止まる。複数AZに分けるマルチAZ構成が、単一障害点を避ける基本になる。
tips:
  - サーバーだけでなく、データベースや待機系も同じAZに固まっていないか配置図で確かめるとよい
  - リージョン選びでは距離だけでなく、データを国外に出せない規制がないか先に確かめる
  - AZを1つ止めた想定で、残りの台数で負荷を受け切れるか計算しておく
---

## 概要

主要なクラウド提供者は、世界中のデータセンターを「リージョン」(東京、バージニア北部等の地理的な単位)と、その中の「アベイラビリティゾーン(AZ)」(同一リージョン内の、電源・ネットワークが独立した物理的に離れた複数のデータセンター群)という階層で分けて管理している。

## 基礎文法

```
リージョン: ap-northeast-1(東京)
  ├── アベイラビリティゾーン: ap-northeast-1a
  ├── アベイラビリティゾーン: ap-northeast-1c
  └── アベイラビリティゾーン: ap-northeast-1d
```

- 同一リージョン内のAZ間は低遅延の専用回線で結ばれているが、電源系統やネットワークは独立しているため、1つのAZで障害が起きても他のAZには影響しにくい設計になっている

## つまずきやすい点

- 全てのサーバーを1つのAZだけに集中させると、そのAZで障害(停電、火災等)が起きた際にサービス全体が停止してしまう。複数のAZにまたがってサーバーを配置する「マルチAZ構成」が、高可用性を求めるシステムの基本構成になる
- リージョンをまたいだ通信は、同一リージョン内やAZ間の通信よりも遅延が大きくなる。ユーザーに近いリージョンを選ぶことは、[CDNの基礎](/foundations/cdn-basics)と同様にレイテンシの観点で重要
- 特定のリージョンには、データ保護規制(個人情報を国外に出せない等の法規制)の観点から、意図的に選ばなければならない場合がある。技術的な最適化だけでなく、法的な要件がリージョン選択に影響することもある

## 実装例(コード)

このエントリはクラウドインフラの地理的構成が主題のため、コード例の代わりに上記の階層図で構造を整理しています。
