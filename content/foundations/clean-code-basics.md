---
name: 可読性の高いコードを書くための基礎
category: IT知識
subcategory: ソフトウェア工学・開発プロセス
masteryBadge: done
summary: 動くだけでなく、他人(未来の自分を含む)が読んで理解しやすいコードを書くための基本的な習慣。
operationSteps:
  - label: 意図が伝わる名前を選ぶ
    note: "dではなくdaysSinceLastLoginのように、変数名だけで意味が伝わるようにする"
  - label: 関数を小さく保つ
    note: 1つの関数は1つのことだけを行うようにする
  - label: 早期returnでネストを浅くする
    note: 条件を満たさない場合は早めに関数を抜ける
  - label: マジックナンバーを定数に置き換える
    note: "if (age > 18) ではなく if (age > ADULT_AGE) のようにする"
visual:
  kind: compare
  question: 同じ割引率の計算は、書き方で読みやすさがどう変わる?
  columns:
    - id: before
      label: 読みにくい書き方
      tag: BEFORE
      tone: pink
      units:
        count: 8
        cols: 4
        label: 読むときに追う要素
    - id: after
      label: 読みやすい書き方
      tag: AFTER
      tone: green
      units:
        count: 8
        cols: 4
        label: 読むときに追う要素
  steps:
    - short: 名前
      cells:
        before:
          lit: 8
          order: all
          mark: poor
          text: d や x では意味が分からない
          note: 定義まで戻って読む
        after:
          lit: 3
          order: row
          mark: good
          text: daysSinceLastLogin と書く
          note: 名前だけで意味が伝わる
      verdict: ○ 意図が伝わる名前にすると、定義を追わずに読める
    - short: 小さな関数
      cells:
        before:
          lit: 8
          order: all
          mark: poor
          text: 1関数で判定も計算も表示もする
        after:
          lit: 3
          order: row
          mark: good
          text: 1関数は1つのことだけ
          note: 割引率を返すだけに絞る
      verdict: 関数を小さく保つと、直す場所をすぐ特定できる
    - short: 早期return
      cells:
        before:
          lit: 8
          order: diagonal
          mark: poor
          text: ifが3重にネストする
          note: 条件の組み合わせを追う
        after:
          lit: 2
          order: row
          mark: good
          text: 非アクティブなら即return 0
          note: ガード節で浅くする
      verdict: ○ 条件を満たさない場合は早めに抜け、ネストを浅くする
    - short: 定数化
      cells:
        before:
          lit: 6
          order: all
          mark: fair
          text: age > 18 の18は何の数か不明
        after:
          lit: 2
          order: row
          mark: good
          text: age > ADULT_AGE と書く
          note: 意味のある名前の定数
      verdict: マジックナンバーを定数にすると、数の意味と変更箇所が分かる
  summary:
    title: 読む時間を減らす習慣
    columns:
      - 読みにくい
      - 読みやすい
    rows:
      - label: 名前
        cells:
          - × d
          - ○ daysSinceLastLogin
      - label: 関数
        cells:
          - △ 何でもやる
          - ○ 1つのことだけ
      - label: 分岐
        cells:
          - × 深いネスト
          - ○ 早期return
      - label: 数値
        cells:
          - △ 18
          - ○ ADULT_AGE
    note: コメントはコードの言い直しでなく、なぜそうしたかを書く。
tips:
  - 変数名に迷ったら、その値を何に使うかを声に出して読むと名前が決まりやすい
  - 同じコードが3回出てから共通化を検討すると、早すぎる抽象化を避けられる
  - コメントは「何をしているか」でなく「なぜそうしたか」に絞ると保守しやすい
---

## 概要

「動くコード」と「良いコード」は必ずしも一致しない。コードは書く時間より読まれる時間の方が長いことが多く、可読性の高いコードは、バグの発見・修正・機能追加のコストを下げる。特別な理論というより、いくつかの基本的な習慣の積み重ねで実現される。

## 基礎文法

代表的な習慣:

- **意図が伝わる命名**: `d`ではなく`daysSinceLastLogin`のように、変数名だけで意味が伝わるようにする
- **小さな関数**: 1つの関数は1つのことだけを行うようにし、長すぎる関数は分割する
- **早期return**: ネストした`if`文を避け、条件を満たさない場合は早めに関数を抜ける(ガード節)
- **マジックナンバーを避ける**: `if (age > 18)`ではなく`if (age > ADULT_AGE)`のように、意味のある名前を持つ定数にする

## つまずきやすい点

- コメントを書けば可読性が上がるとは限らない。コードの意図が変数名・関数名から読み取れるなら、コメントはむしろ「コードと重複する情報」として保守コストを増やすことがある。コメントは「なぜそうしたか」(WHYの説明)に絞るのが効果的
- 過度な抽象化・共通化は、かえって可読性を下げることがある。「3回同じコードが出てきたら初めて共通化を検討する」というような目安を持ち、早すぎる抽象化を避けるのも重要な判断
- 「きれいなコード」の基準はチームやプロジェクトによって異なりうる。個人の好みだけで判断せず、チームで合意したコーディング規約やLinterの設定に沿って一貫性を保つことが、複数人での開発では特に重要になる

## 実装例(コード)

```typescript
// 早期returnで条件分岐のネストを浅く保つ例
function getDiscountRate(user: User): number {
  if (!user.isActive) return 0;
  if (user.membershipYears < 1) return 0.05;
  return 0.1;
}
```
