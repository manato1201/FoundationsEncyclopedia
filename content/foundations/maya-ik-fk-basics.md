---
name: IK/FKの基礎
category: DCC
subcategory: Maya
masteryBadge: advanced
summary: 関節を末端から動かすか、根本から動かすか。キャラクターアニメーションの制御方法の基本的な違い。
operationSteps:
  - label: FK(Forward Kinematics)で親から順に回転させる
    note: 肩を回すと肘・手首も連動して動く、根本から末端への制御方式
  - label: IK(Inverse Kinematics)ハンドルを末端に配置する
    menuPath: Skeleton > IK Handle Tool
    note: 手首の位置を直接指定すると、肩・肘の角度が自動的に逆算される
  - label: IK/FKを切り替えるコントローラーを設定する
    note: シーンによって使い分けられるよう、両方の制御を用意しておく
  - label: アニメーションの意図に応じて使い分ける
    note: 歩行やリーチ動作(到達位置を決めるならIK)、腕を大きく振る動作(FK)など性質で選ぶ
visual:
  kind: graph
  question: 手を目標に固定したいとき、肩と肘の角度は誰が決める?
  directed: true
  legend:
    - key: fk
      label: FKで回す関節
      tone: amber
      mark: FK
    - key: ik
      label: IKで逆算
      tone: cyan
      mark: IK
    - key: goal
      label: 目標位置
      tone: pink
      mark: ★
  nodes:
    - id: sh
      label: 肩
      x: 15
      'y': 50
    - id: el
      label: 肘
      x: 45
      'y': 35
    - id: wr
      label: 手首
      x: 72
      'y': 55
    - id: tg
      label: 目標
      x: 90
      'y': 80
      hidden: true
  edges:
    - from: sh
      to: el
    - from: el
      to: wr
    - from: wr
      to: tg
      hidden: true
  steps:
    - short: FKで回す
      nodes:
        sh: fk
        el: fk
      notes:
        sh: 回転30°
        el: 回転-20°
      verdict: FKは肩→肘の順に回す。手首は連動して弧を描く
    - short: IKハンドル
      nodes:
        sh: ik
        el: ik
        wr: ik
        tg: goal
      notes:
        wr: 目標へ
        tg: 地面の点
      verdict: IKは手首の位置を指定すると、肩と肘の角度が自動で逆算される
    - short: 切替を用意
      focus:
        - sh
        - el
        - wr
      verdict: 両方の制御を用意し、切り替え時に姿勢を引き継ぐ仕組みも付ける
    - short: 使い分ける
      nodes:
        wr: goal
      verdict: ○ 足の固定はIK、腕を振る弧の動きはFKと、性質で選ぶ
  summary: FKは根本から回す、IKは末端の位置から逆算する。固定はIK、弧の動きはFK。
tips:
  - 手を物体に固定したい場面はIK、大きく振る弧の動きはFKと先に決めるとよい
  - 切替時に姿勢が飛ばないよう、IK/FKマッチングの仕組みを用意して確かめる
  - IKで弧の動きを作ると不自然になりやすいので、再生して軌道を確認する
---

## 概要

IK(Inverse Kinematics、逆運動学)とFK(Forward Kinematics、順運動学)は、関節の連なり(ジョイントチェーン)を制御する2つの異なる方式。FKは根本(肩)から末端(手首)へ順番に回転を指定していくのに対し、IKは末端(手首)の位置を直接指定すると、それに至るまでの関節の角度が自動的に逆算される。

## 操作手順(OperationSteps)

frontmatterの`operationSteps`に記載した4手順が、詳細ページのCSSステップアニメーションと連動して表示されます。

## つまずきやすい点

- FKは「関節ごとの回転」を直接キーフレームで打つため、腕を大きく振るような弧を描く動きの表現が得意だが、手を特定の位置(地面や物体)に正確に固定したい場合は、根本からの角度計算が煩雑になる
- IKは末端の位置を直接指定できるため、足を地面に固定したまま歩く動作や、手を特定の物体に置く動作の表現が得意だが、自然な弧を描くような動きの表現はFKよりやや不自然になりやすい
- IKとFKを同じジョイントチェーンで切り替え可能にするには、両方の制御機構をリグに組み込み、切り替え時に現在の姿勢を保ったまま引き継ぐ処理(IK/FKマッチング)が必要になる。この仕組みを用意していないと、切り替えた瞬間にポーズが不自然に飛んでしまう
