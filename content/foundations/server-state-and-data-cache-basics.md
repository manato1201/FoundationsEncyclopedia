---
name: サーバー状態とデータキャッシュの基礎
category: Framework
subcategory: Web(Next.js等)
summary: サーバーから取得したデータをキャッシュし、古さの許容範囲と再取得のタイミングを管理する考え方。表示の速さと新しさの両立を狙う。
operationSteps:
- label: データを取得する
  note: 初回はサーバーから取得してキャッシュに入れる
- label: 新しい間は再利用する
  note: 鮮度の期限内は、通信せずキャッシュを表示する
- label: 期限を過ぎて古くなる
  note: 期限を過ぎたデータは「古いかもしれない」扱いになる
- label: 裏で再取得する
  note: 古い表示を見せながら、裏で新しいデータを取り直す
- label: 更新したら無効化する
  note: 書き換え後はキャッシュを無効にして取り直す
visual:
  kind: timeline
  duration: 90
  unit: 秒(例)
  tick: 15
  approx: 時間は説明のための例
  question: キャッシュしたデータは、いつ再取得される?
  tracks:
    - { id: cache, label: キャッシュ, tone: green }
    - { id: net, label: 通信, tone: blue }
  spans:
    - { id: fresh, from: 0, to: 30, label: 新しい, track: cache, tone: green }
    - { id: stale, from: 30, to: 50, label: 古いかも, track: cache, tone: amber, hidden: true }
    - { id: fresh2, from: 50, to: 70, label: 新しい, track: cache, tone: green, hidden: true }
    - { id: invalid, from: 70, to: 80, label: 無効化, track: cache, tone: amber, hidden: true }
    - { id: fresh3, from: 80, to: 90, label: 新しい, track: cache, tone: green, hidden: true }
  events:
    - { id: fetch1, t: 0, label: 取得, track: net }
    - { id: fetch2, t: 50, label: 再取得, track: net, hidden: true }
    - { id: invalidate, t: 70, label: 無効化, track: net, hidden: true }
  steps:
    - playhead: 0
      focus: [fetch1]
      short: 取得する
      verdict: ○ 初回はサーバーから取得してキャッシュに入れる
    - playhead: 15
      focus: [fresh]
      short: 再利用する
      callout: { value: 通信なし, label: 鮮度の期限内 }
      verdict: ○ 期限内は通信せずキャッシュを表示できる
    - playhead: 40
      reveal: [stale]
      focus: [stale]
      short: 古くなる
      verdict: △ 期限を過ぎたら古さを受け入れるか決める
    - playhead: 50
      reveal: [fetch2, fresh2]
      focus: [fetch2, fresh2]
      short: 裏で再取得
      callout: { value: 裏で再取得, label: 表示は止めない }
      verdict: ○ 古い表示を見せながら、裏で新しいデータを取り直す
    - playhead: 85
      reveal: [invalidate, invalid, fresh3]
      focus: [invalidate, fresh3]
      short: 無効化する
      callout: { value: 取り直し済み, label: 書き換え後は無効化 }
      verdict: ○ 書き換え後はキャッシュを無効にして取り直し、表示を揃える
  summary: 新しい間は再利用し、古くなったら裏で再取得、書き換えたら無効化して取り直す。
tips:
- 鮮度の期限はデータの性質で決め、一律に長くしない
- 書き換えの後は関係するキャッシュを無効化して取り直す
- 古い表示を見せる場合は、読み込み中であることを分かるようにする
---

## 概要

サーバーから取得したデータは、ブラウザ側にキャッシュして再利用できる。ただし原本はサーバーにあるため、キャッシュは時間とともに古くなる。**鮮度の期限**と**再取得のタイミング**を管理するのが、サーバー状態の扱いの中心である。

## 仕組み

- 初回取得の結果をキー(取得条件)ごとにキャッシュする
- 鮮度の期限内は通信せず、キャッシュをそのまま表示する
- 期限を過ぎたら、古い表示を見せながら裏で再取得する方式がよく使われる
- データを書き換えた後は、関係するキャッシュを無効化して取り直す
- 同じデータを複数箇所で使う場合、取得を1回にまとめる(重複排除)こともできる

## 具体例(コード)

```tsx
// データ取得ライブラリの一般的な形(概念の例)
const { data, isLoading, isFetching } = useQuery({
  queryKey: ["items", category],
  queryFn: () => fetchItems(category),
  staleTime: 30_000, // 30秒間は新しいものとして再利用する(例)
});
```

`isLoading`(初回で表示するものが無い)と`isFetching`(裏で取り直し中)を分けると、画面のちらつきを抑えた表示ができる。具体的なAPI名はライブラリごとに異なる。

## よくある誤解

- 「キャッシュすれば常に速くて正しい」— 古いデータを表示する期間が生まれる。許容範囲を決める必要がある
- 「書き換えたら画面の値を直接直せばよい」— 他の画面のキャッシュとずれる。無効化して揃える方が安全である
- 「期限は長いほどよい」— 在庫や残高のように新しさが重要なデータでは短くする

## まとめ

サーバーのデータは写しとしてキャッシュし、鮮度の期限・再取得・無効化を設計する。速さと新しさのどちらを優先するかは、データの性質で決める。
