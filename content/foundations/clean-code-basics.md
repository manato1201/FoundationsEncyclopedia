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
    note: "if (age >= 18) ではなく if (age >= ADULT_AGE) のようにする"
visual:
  kind: trace
  question: 書き方で、コードの読みやすさはどう変わる?
  language: javascript
  code: |
    // × const d = 12; 何の日数か不明
    const daysSinceLastLogin = 12;
    const user = { active: true, member: true };
    // × 判定・計算・表示を1関数でやる
    function discountRate(user) {
      return user.member ? 0.1 : 0;
    }
    const rate = discountRate(user);
    // × ifを3重に重ねる
    function price(user, base) {
      if (!user.active) return 0;
      return base * (1 - discountRate(user));
    }
    const total = price(user, 1000);
    // × if (age >= 18) 18は何の数?
    const ADULT_AGE = 18;
    const age = 20;
    const adult = age >= ADULT_AGE;
  vars:
  - id: days
    label: daysSinceLastLogin
  - id: rate
    label: rate(割引率)
  - id: active
    label: user.active
  - id: adultAge
    label: ADULT_AGE
  - id: adult
    label: adult
  panes: [vars]
  steps:
  - short: 名前
    line: 2
    set:
      days: "12"
    verdict: ○ 意図が伝わる名前にすると、定義を追わずに読める
  - short: 小さな関数
    line: 8
    set:
      rate: "0.1"
    verdict: 関数を小さく保つと、直す場所をすぐ特定できる
  - short: 早期return
    line: 11
    set:
      active: "true"
    verdict: ○ 条件を満たさない場合は早めに抜け、ネストを浅くする
  - short: 定数化
    line: 18
    set:
      adultAge: "18"
      adult: "true"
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
- **マジックナンバーを避ける**: `if (age >= 18)`ではなく`if (age >= ADULT_AGE)`のように、意味のある名前を持つ定数にする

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
