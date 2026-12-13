---
name: "ウォーターフォールモデルの基礎"
category: "IT知識"
subcategory: "ソフトウェア工学・開発プロセス"
summary: "要件定義から運用まで工程を順に進め、前工程の成果物を確定させてから次へ進む開発モデル。手戻りの費用が工程の進み具合で大きく変わる。"
operationSteps:
  - label: "要件定義で作るものを決める"
    note: "何を作るかを文書で確定させる"
  - label: "設計で作り方を決める"
    note: "画面・データ・モジュール構成を決める"
  - label: "実装する"
    note: "設計書どおりにコードを書く"
  - label: "テストで要件と照合する"
    note: "要件定義の内容を満たすか確かめる"
  - label: "納品・運用し、変更は改修として扱う"
    note: "後からの変更は影響範囲を調べて見積もる"
visual:
  kind: timeline
  question: "工程はどう並び、変更の申し出はいつ来ると重い?"
  approx: "工程の長さは模式"
  duration: 10
  tick: 1
  unit: "工程の進み具合(模式)"
  tracks:
    - { id: phase, label: "工程", tone: blue }
    - { id: change, label: "変更の申し出", tone: pink }
  spans:
    - { id: req, from: 0, to: 2, label: "要件定義", track: phase, tone: blue }
    - { id: design, from: 2, to: 4, label: "設計", track: phase, tone: cyan, hidden: true }
    - { id: impl, from: 4, to: 7, label: "実装", track: phase, tone: green, hidden: true }
    - { id: test, from: 7, to: 9, label: "テスト", track: phase, tone: amber, hidden: true }
    - { id: ops, from: 9, to: 10, label: "運用", track: phase, tone: violet, hidden: true }
  events:
    - { id: early, t: 1, label: "要件段階の変更", track: change, hidden: true }
    - { id: late, t: 8, label: "テスト段階の変更", track: change, hidden: true }
  steps:
    - short: "要件定義"
      reveal: [early]
      focus: [req, early]
      playhead: 1
      verdict: "○ この段階の変更は文書の直しで済むことが多い"
    - short: "設計"
      reveal: [design]
      focus: [design]
      playhead: 3
      verdict: "要件を画面・データ・モジュールの設計へ落とす"
    - short: "実装"
      reveal: [impl]
      focus: [impl]
      playhead: 5.5
      verdict: "設計が確定している前提でコードを書く"
    - short: "テスト"
      reveal: [test, late]
      focus: [test, late]
      playhead: 8
      verdict: "× ここで要件が変わると設計・実装・テストのやり直しが連鎖する"
    - short: "運用"
      reveal: [ops]
      focus: [ops]
      playhead: 9.5
      verdict: "納品後の変更は改修として影響範囲と費用を見積もる"
  summary: "工程を順に確定させる代わりに、後工程での要件変更ほど手戻りが大きくなる。"
tips:
  - "要件が法令や契約で固定される案件では、工程ごとの検収が進捗の証拠になる"
  - "変更依頼を受けたら、まず影響する工程を数えてから費用と納期を答えるとよい"
  - "途中で試作品を見せる場を入れると、要件の取り違えを早い工程で見つけられる"
---

## 概要

ウォーターフォールモデルは、要件定義→設計→実装→テスト→運用と工程を順に進め、前工程の成果物(要件定義書、設計書など)を確定させてから次へ進む開発モデル。滝(ウォーターフォール)のように上から下へ流れることからこの名がある。[アジャイル開発](/foundations/agile-basics)が短い反復で見直すのに対し、こちらは最初に全体を決めることが前提になりやすい。

## 仕組み

| 工程 | 成果物 | 確定させること |
| --- | --- | --- |
| 要件定義 | 要件定義書 | 何を作るか |
| 設計 | 基本設計書・詳細設計書 | どう作るか |
| 実装 | ソースコード | 設計どおりの動作 |
| テスト | テスト結果 | 要件を満たすか |
| 運用 | 稼働中のシステム | 障害対応と改修 |

工程ごとにレビューと承認を挟み、承認済みの成果物が次工程の入力になる。進捗は「どの工程まで承認済みか」で測れるため、契約や検収の単位にしやすい。

## つまずきやすい点

- 要件が途中で変わる案件に当てはめると、後工程ほど手戻りが連鎖する。テスト段階の変更は設計・実装・テストの全てに波及しうる
- 動くものを顧客が初めて見るのがテスト工程になりやすく、要件の取り違えの発見が遅れる
- 「工程を戻ってはいけない」という絶対の規則ではなく、戻る費用が高いという性質の問題。実際の運用では試作品や部分的な先行開発を挟むことが多い

## 操作例

変更依頼を受けたときの進め方の例。

1. 変更が要件・設計・実装・テストのどの成果物に触れるかを洗い出す
2. 触れる成果物ごとに修正工数を見積もり、合計と納期への影響を出す
3. 承認を得てから、上流の成果物から順に直し、テストをやり直す
