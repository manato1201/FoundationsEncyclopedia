---
name: アジャイル開発の基礎
category: IT知識
subcategory: ソフトウェア工学・開発プロセス
masteryBadge: review
summary: 大きな計画を最初に固めるのではなく、短い期間で作っては見直す反復を繰り返す開発手法の総称。
operationSteps:
  - label: スプリント計画
    note: このスプリントで何を作るかを決める
  - label: デイリースクラム
    note: 毎日短時間で進捗と障害を共有する
  - label: 開発
    note: 実際にコードを書く
  - label: スプリントレビュー
    note: 完成したものをステークホルダーに見せる
  - label: 振り返り(レトロスペクティブ)
    note: 次のスプリントに向けて改善点を話し合う
visual:
  kind: zones
  question: 選んだタスクは、2週間のスプリントでどこまで進む?
  legend:
    - key: todo
      label: 未着手
      tone: gray
      mark: ・
    - key: selected
      label: 今スプリントで作る
      tone: blue
      mark: 選
    - key: blocked
      label: 障害で止まっている
      tone: amber
      mark: '!'
    - key: doing
      label: 開発中
      tone: cyan
      mark: ▶
    - key: done
      label: 完成
      tone: green
      mark: ○
    - key: carry
      label: バックログへ戻す
      tone: pink
      mark: →
  zones:
    - id: backlog
      label: バックログ
      note: 作りたいものの一覧
    - id: sprint
      label: 今スプリント
      note: 1〜4週間で作る分
    - id: doing
      label: 開発中
    - id: done
      label: 完成・レビュー
  items:
    - id: login
      label: ログイン
    - id: search
      label: 検索
    - id: notify
      label: 通知
    - id: payment
      label: 決済(大きい)
    - id: fix
      label: 表示崩れ修正
  steps:
    - short: 計画
      place:
        login: sprint
        search: sprint
        fix: sprint
        payment: backlog
        notify: backlog
      state:
        login: selected
        search: selected
        fix: selected
        payment: todo
        notify: todo
      zoneFocus:
        - sprint
      verdict: ○ 2週間で終わる3件だけ選ぶ。大きい決済は分割してから入れる
    - short: デイリー
      state:
        search: blocked
      highlight:
        - search
      verdict: △ 検索は外部APIの仕様待ちで止まっている、と毎日共有して障害を表に出す
    - short: 開発
      place:
        login: doing
        fix: doing
      state:
        login: doing
        fix: doing
      zoneFocus:
        - doing
      verdict: ログインと表示崩れ修正を実際に作る。検索は障害が解けるまで着手しない
    - short: レビュー
      place:
        login: done
        fix: done
        search: sprint
      state:
        login: done
        fix: done
        search: carry
      zoneFocus:
        - done
      verdict: ○ 完成した2件を見せる。終わらなかった検索は完成扱いにしない
    - short: 振り返り
      place:
        search: backlog
      highlight:
        - search
      verdict: 検索の見積もりが甘かったと振り返り、次は外部依存を先に確かめる
  summary: 短いスプリントで計画・開発・レビュー・振り返りを繰り返し、終わらなかったものはバックログに戻して再評価し、次に活かす。
tips:
  - スプリントに入れる前に、外部APIや他チームへの依存がないか確かめると止まりにくい
  - 終わらなかったタスクは完成扱いにせず、理由を振り返りで1つ言語化するとよい
  - 会議の名前より、誰に何を見せて何を決める場かを先に決めると形式化を防げる
---

## 概要

アジャイル開発は、要件や設計を最初に全て固めてから開発する「ウォーターフォール」型の開発とは対照的に、短い期間(スプリント、通常1〜4週間)で「計画→開発→レビュー→振り返り」を繰り返しながら、少しずつ機能を作り上げていく開発手法の総称。Scrum、Kanbanなど複数の具体的な手法(フレームワーク)が含まれる。

## 基礎文法

Scrumでの典型的なサイクル(スプリント):

1. **スプリント計画**: このスプリントで何を作るかを決める
2. **デイリースクラム**: 毎日短時間で進捗と障害を共有する
3. **開発**: 実際にコードを書く
4. **スプリントレビュー**: 完成したものをステークホルダーに見せる
5. **振り返り(レトロスペクティブ)**: 次のスプリントに向けて改善点を話し合う

## つまずきやすい点

- 「アジャイル=計画を立てない」という誤解が起きやすいが、実際には「長期の詳細計画を最初に固定しない」のであって、短期的な計画(スプリント単位)は綿密に立てる。無計画とアジャイルは異なる
- スプリントの期間内に収まらない大きすぎるタスクを見積もると、そのスプリントの計画自体が崩れやすい。タスクを適切な粒度に分割する技術(見積もり、バックログの整理)がアジャイル開発の実務では重要になる
- チームの成熟度が低い段階でセレモニー(会議)だけを形式的に導入すると、「アジャイルごっこ」になり、本来の目的(変化への迅速な対応、継続的な改善)を達成できないことがある。手法そのものよりも、その背景にある価値観(顧客との協調、変化への対応)を理解することが重要とされる

## 実装例(コード)

このエントリは開発プロセスの整理が主題のため、コード例の代わりに上記のサイクル図で仕組みを説明しています。
