---
name: "ADR(アーキテクチャ決定記録)の基礎"
category: "IT知識"
subcategory: "ソフトウェア工学・開発プロセス"
summary: "重要な技術的決定を、背景・選択肢・決定・影響とセットで短く記録する文書。後から「なぜこうなっているか」を追えるようにする。"
operationSteps:
  - label: "決めるべき問いを書く"
    note: "何を決めるのかを1文にする"
  - label: "背景と制約を書く"
    note: "当時の前提条件を残す"
  - label: "選択肢と比較を書く"
    note: "採用しなかった案と理由も残す"
  - label: "決定と影響を書く"
    note: "引き受ける不利益も明記する"
  - label: "覆すときは新しいADRで置き換える"
    note: "古い記録は消さずに置換を明示する"
visual:
  kind: zones
  question: "決定の記録は、どう生まれてどう置き換わる?"
  legend:
    - { key: proposed, label: "提案中", tone: amber, mark: "提" }
    - { key: accepted, label: "採用", tone: green, mark: "○" }
    - { key: superseded, label: "置換済み", tone: gray, mark: "旧" }
  zones:
    - { id: draft, label: "下書き・議論", note: "プルリクエスト等" }
    - { id: record, label: "記録置き場", note: "リポジトリ内" }
    - { id: archive, label: "置換済み", note: "消さずに残す" }
  items:
    - { id: adr1, label: "ADR-0001 DB選定" }
    - { id: adr2, label: "ADR-0002 認証方式" }
    - { id: adr9, label: "ADR-0009 DB再選定" }
  steps:
    - short: "問い"
      place: { adr1: draft, adr2: record, adr9: null }
      state: { adr1: proposed, adr2: accepted }
      zoneFocus: [draft]
      verdict: "「どのDBを使うか」を問いとして下書きにする"
    - short: "背景"
      highlight: [adr1]
      verdict: "当時の規模・チームの習熟度など、前提を書き残す"
    - short: "比較"
      highlight: [adr1]
      verdict: "採用しなかった案と、その理由も比較として残す"
    - short: "決定"
      place: { adr1: record }
      state: { adr1: accepted }
      zoneFocus: [record]
      verdict: "○ 決定と、引き受ける不利益を明記して記録置き場へ"
    - short: "置換"
      place: { adr1: archive, adr9: record }
      state: { adr1: superseded, adr9: accepted }
      highlight: [adr1, adr9]
      verdict: "前提が変わったら新しいADRで置き換え、古い記録は消さない"
  summary: "決定の理由と前提を残し、覆すときは履歴ごと置き換える。"
tips:
  - "採用しなかった案の理由を書くと、同じ議論の蒸し返しを防げる"
  - "1つのADRには1つの決定だけを書き、長くなったら分割すると探しやすい"
  - "コードと同じリポジトリに置くと、変更と一緒にレビューできる"
---

## 概要

ADR(Architecture Decision Record)は、重要な技術的決定を短い文書として記録する形式。決定そのものだけでなく、背景・制約・検討した選択肢・影響を残すことで、後から参加した人が「なぜこうなっているのか」「前提が変わった今も有効か」を判断できるようにする。

## 仕組み

典型的な構成は次のとおり。

| 項目 | 内容 |
| --- | --- |
| タイトル | ADR-0001 のような連番と、決定の要約 |
| ステータス | 提案中 / 採用 / 置換済み など |
| 背景 | 決める必要が生じた状況と制約 |
| 選択肢 | 検討した案と比較 |
| 決定 | 選んだ案 |
| 影響 | 得られる利点と、引き受ける不利益 |

記録はコードと同じリポジトリ(例: `docs/adr/`)に置き、プルリクエストでレビューすることが多い。

## つまずきやすい点

- 決定だけを書いて背景を省くと、前提が変わったときに見直すべきかどうか判断できない
- 古いADRを書き換えてしまうと、決定の履歴が消える。覆すときは新しいADRを作り、古い方を「ADR-0009に置換」と明示する
- 些細な決定まで全部記録すると埋もれる。後から覆す費用が高い決定に絞る

## 操作例

```markdown
# ADR-0001: メインDBにPostgreSQLを使う

- ステータス: 採用
- 背景: 同時接続は数十程度。チームはSQLに習熟している
- 選択肢: PostgreSQL / MySQL / ドキュメントDB
- 決定: PostgreSQLを使う
- 影響: 既存の知見を活かせる。水平分割が必要になったら再検討する
```
