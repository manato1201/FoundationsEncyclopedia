---
name: computedとwatchの基礎(Vue)
category: Framework
subcategory: Web(Next.js等)
summary: 値から導かれる計算はcomputed、変更に反応して処理を走らせるのはwatch。使い分けを間違えると二重管理になる。
operationSteps:
- label: 元の値を置く
  note: 単価と個数をリアクティブな値にする
- label: computedで合計を作る
  note: 合計は元の値から自動で計算される
- label: 個数を変える
  note: 個数が3から4に変わる
- label: 合計が再計算される
  note: 依存が変わった後の最初のアクセスで計算し直す
- label: watchで副作用を走らせる
  note: 合計の変化を記録するなど、表示以外の処理に使う
visual:
  kind: graph
  directed: true
  question: 個数を変えると、合計と記録はどう動く?
  legend:
  - key: changed
    label: 変わった
    tone: amber
  - key: derived
    label: 再計算された
    tone: blue
  - key: effect
    label: 副作用
    tone: violet
  nodes:
  - id: price
    label: 単価
    x: 12
    y: 25
  - id: qty
    label: 個数
    x: 12
    y: 75
  - id: total
    label: 合計
    x: 52
    y: 50
  - id: log
    label: 記録
    x: 88
    y: 50
  edges:
  - from: price
    to: total
  - from: qty
    to: total
  - from: total
    to: log
  steps:
  - notes:
      price: 500円
      qty: 3個
    focus:
    - price
    - qty
    short: 元の値を置く
    verdict: ○ 単価500円・個数3個
  - nodes:
      total: derived
    notes:
      total: 1500円
    focus:
    - total
    short: computedで合計
    verdict: ○ 合計は導出値として自動計算
  - nodes:
      qty: changed
    notes:
      qty: 4個
    focus:
    - qty
    short: 個数を変える
    verdict: ○ 個数が3から4へ
  - notes:
      total: 2000円
    edges:
      qty>total: derived
    focus:
    - total
    short: 再計算
    verdict: ○ 依存が変わり、表示やwatchで読まれたときに計算し直す
  - nodes:
      log: effect
    notes:
      log: 2000円を記録
    edges:
      total>log: effect
    focus:
    - log
    short: watchで記録
    verdict: ○ 副作用はwatchの担当
tips:
- 表示に使う導出値はcomputedにし、手で同期しない
- watchは通信や記録など、表示以外の副作用に使う
- computedの中で元の値を書き換えるような副作用を起こさない
---

## 概要

Vueで「値から導かれる値」を作るのが**computed**、「値の変更に反応して処理を走らせる」のが**watch**である。合計金額のような導出値をwatchで手作業同期すると、二重管理になりやすい。

## 仕組み

- computedの結果はキャッシュされ、依存する値が変わった後の最初のアクセスで再計算される
- computedは読み取り専用として扱い、中で副作用を起こさない
- watchは変更前後の値を受け取り、通信・記録・タイマーなどの副作用に使う
- 「表示のための計算か、表示以外の処理か」で使い分ける

## 具体例(コード)

```vue
<script setup>
import { ref, computed, watch } from "vue";

const price = ref(500);
const qty = ref(3);
const total = computed(() => price.value * qty.value);

watch(total, (next) => {
  console.log("合計が変わった:", next);
});
</script>

<template>
  <p>合計: {{ total }}円</p>
  <button @click="qty++">1個追加</button>
</template>
```

個数を増やすと`total`が自動で再計算され、watchがその変化を記録する。合計を別の`ref`に持って手で更新する必要はない。

## よくある誤解

- 「watchで合計を更新すればよい」— 同期漏れの原因になる。導出値はcomputedに任せる
- 「computedは毎回計算される」— 依存が変わらなければキャッシュされた結果が返る
- 「watchは初期表示でも必ず走る」— 既定では変更時に走る。必要ならオプションで指定する

## まとめ

導出値はcomputed、副作用はwatch。この使い分けで、値の二重管理と同期漏れを避けられる。
