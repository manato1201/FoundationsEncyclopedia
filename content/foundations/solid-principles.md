---
name: SOLID原則の基礎
category: IT知識
subcategory: ソフトウェア工学・開発プロセス
masteryBadge: advanced
summary: 変更に強く、理解しやすいオブジェクト指向設計を目指すための5つの原則の頭文字。
operationSteps:
  - label: "S: 単一責任かを確認する"
    note: 1つのクラスが1つの責務(変更する理由)だけを持っているか
  - label: "O: 拡張に開かれているか確認する"
    note: 既存コードを変更せずに機能を追加できるか
  - label: "L: 置換可能か確認する"
    note: サブクラスは親クラスと置き換えても正しく動くか
  - label: "I: 不要な依存を強制していないか確認する"
    note: クライアントが使わないメソッドへの依存を強いていないか
  - label: "D: 抽象に依存しているか確認する"
    note: 上位モジュールが下位の実装ではなくインターフェースに依存しているか
visual:
  kind: compare
  question: 5つの原則は、それぞれ何を防ぐ?
  columns:
    - id: bad
      label: 原則に反する例
      tag: BEFORE
      tone: pink
      units:
        count: 1
        cols: 1
        label: 1つの大きな塊
    - id: good
      label: 原則に沿う例
      tag: AFTER
      tone: green
      units:
        count: 6
        cols: 3
        label: 分けた部品
  steps:
    - short: S 単一責任
      cells:
        bad:
          lit: 1
          order: all
          mark: poor
          text: 注文クラスが保存も送信も表示もする
        good:
          lit: 3
          order: row
          mark: good
          text: 責務ごとにクラスを分ける
          note: 変更する理由は1つ
      verdict: 'S: 1つのクラスは1つの責務だけを持つ'
    - short: O 開放閉鎖
      cells:
        bad:
          lit: 1
          order: all
          mark: poor
          text: 種類が増えるたびifを書き足す
        good:
          lit: 4
          order: row
          mark: good
          text: 新しいクラスを足して拡張する
          note: 既存コードは変更しない
      verdict: 'O: 拡張には開き、修正には閉じる'
    - short: L 置換可能
      cells:
        bad:
          lit: 1
          order: all
          mark: poor
          text: 親では成功する入力で、サブクラスだけ例外を投げる
        good:
          lit: 4
          order: row
          mark: good
          text: 親と置き換えても正しく動く
      verdict: 'L: サブクラスは親クラスと置き換えても正しく動作する'
    - short: I インターフェース分離
      cells:
        bad:
          lit: 1
          order: all
          mark: poor
          text: 使わないメソッドまで実装させる
        good:
          lit: 5
          order: row
          mark: good
          text: 使う分だけの小さな口に分ける
      verdict: 'I: 使わないメソッドへの依存を強制しない'
    - short: D 依存性逆転
      cells:
        bad:
          lit: 1
          order: all
          mark: poor
          text: 具体的なローダーを直接知る
        good:
          lit: 6
          order: row
          mark: good
          text: ContentLoaderという抽象に依存
          note: 実装は差し替え可能
      verdict: '○ D: 上位モジュールは実装でなく抽象に依存する'
  summary:
    title: SOLIDの5原則
    columns:
      - 原則
      - 防ぐこと
    rows:
      - label: S
        cells:
          - 単一責任
          - 責務の混在
      - label: O
        cells:
          - 開放閉鎖
          - 既存コードの書き換え
      - label: L
        cells:
          - 置換可能
          - 置き換えで壊れる
      - label: I
        cells:
          - 分離
          - 不要な依存の強制
      - label: D
        cells:
          - 依存性逆転
          - 実装への直接依存
    note: 厳密に適用しすぎると細分化や過剰な抽象化になる。粒度は規模と変更頻度で決める。
tips:
  - クラスを変更する理由を数え、2つ以上あれば分割を検討するとよい
  - 将来の変更に備えた抽象化は、実際に変更が必要になってから入れると過剰にならない
  - 原則の名前より、どの変更を楽にしたいかを先に言語化すると判断しやすい
---

## 概要

SOLIDは、オブジェクト指向設計における5つの原則の頭文字を取った呼び名。それぞれ単独のルールというより、「変更に強く、責務が明確なコード」を目指すための考え方の集合として提唱されている。

## 基礎文法

- **S: 単一責任の原則**: 1つのクラスは1つの責務(変更する理由)だけを持つべき
- **O: 開放閉鎖の原則**: 拡張には開かれ、修正には閉じているべき(既存コードを変更せずに機能を追加できる設計)
- **L: リスコフの置換原則**: サブクラスは、親クラスと置き換えても正しく動作するべき
- **I: インターフェース分離の原則**: クライアントが使わないメソッドへの依存を強制すべきでない
- **D: 依存性逆転の原則**: 上位のモジュールは下位の実装ではなく、抽象(インターフェース)に依存すべき

## つまずきやすい点

- 「単一責任の原則」を字義通りに厳密に適用しすぎると、クラスが過度に細分化され、逆に全体像を把握しづらくなることがある。「1つの責務」の粒度は、プロジェクトの規模や変更の頻度に応じて現実的なバランスを取る必要がある
- 「開放閉鎖の原則」を最初から完璧に満たそうとして、将来起きるかどうか分からない変更に備えた過剰な抽象化(不要なインターフェースの導入等)をしてしまうと、かえってコードの理解を難しくすることがある。実際に変更が必要になったタイミングでリファクタリングする、という判断も有効
- SOLIDはあくまでオブジェクト指向の文脈で語られることが多い原則だが、その根底にある考え方(責務の分離、抽象への依存)は、関数型プログラミングやモジュール設計など、オブジェクト指向以外のパラダイムにも部分的に応用できる

## 実装例(コード)

```typescript
// 依存性逆転の原則の例: 具体的な実装ではなく、抽象(インターフェース)に依存する
interface ContentLoader {
  getAllMeta(): ContentMeta[];
}

class FoundationsCatalog {
  constructor(private loader: ContentLoader) {} // 具体的なローダーの実装を知らない
}
```
