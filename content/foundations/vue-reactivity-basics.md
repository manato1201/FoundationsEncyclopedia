---
name: リアクティビティの基礎(Vue)
category: Framework
subcategory: Web(Next.js等)
summary: refやreactiveで作った値の変更をVueが検知し、画面を自動で更新する仕組み。テンプレートとスクリプトでの書き方の違いも扱う。
operationSteps:
- label: refで値を作る
  note: countをリアクティブな値として宣言する
- label: テンプレートに表示する
  note: '{{ count }}と書くと現在の値が出る'
- label: イベントで書き換える
  note: クリックでcountを増やす
- label: 変更が検知される
  note: Vueが値の変更に気づき、関係する表示を更新する
- label: 画面が追いつく
  note: 新しい値が表示される
visual:
  kind: trace
  language: vue
  question: countを書き換えると、画面はどう追いつく?
  code: |-
    <script setup>
    import { ref } from "vue";

    const count = ref(0);
    function inc() {
      count.value++;
    }
    </script>

    <template>
      <button @click="inc">{{ count }} 回押された</button>
    </template>
  panes:
  - vars
  vars:
  - id: count
    label: count
  - id: screen
    label: ボタンの表示
  steps:
  - line: 4
    set:
      count: '0'
    short: refで作る
    verdict: ○ ref(0)でリアクティブな値を作る
  - line: 11
    set:
      screen: '"0 回押された"'
    short: 表示する
    verdict: ○ テンプレートでは .value は不要
  - line: 6
    set:
      count: '1'
    short: 書き換える
    verdict: ○ スクリプト側は count.value で触る
  - line: 6
    set:
      count: 1(変更を検知)
    short: 検知される
    verdict: ○ Vueが変更に気づき更新を予約する
  - line: 11
    set:
      screen: '"1 回押された"'
    short: 画面が追いつく
    verdict: ○ 表示が新しい値になる
tips:
- スクリプト内では.value、テンプレートではそのまま書く
- オブジェクトはreactive、単一の値はref、と使い分けを決める
- リアクティブな値を分割代入すると追跡が切れる場合があるので注意する
---

## 概要

Vueでは`ref`や`reactive`で作った値を書き換えると、Vueが変更を検知して関係する表示を自動で更新する。これを**リアクティビティ**と呼ぶ。「値を変えれば画面が追いつく」のがVueの中心的な考え方である。

## 仕組み

- `ref(0)`は、値を持つ入れ物を作る。スクリプト内では`count.value`で読み書きする
- テンプレート内では自動でほどかれるため、`{{ count }}`とそのまま書ける
- オブジェクト全体をリアクティブにする場合は`reactive`を使う
- 値が変わると、その値を読んでいた表示や計算が更新対象になる

## 具体例(コード)

```vue
<script setup>
import { ref } from "vue";

const count = ref(0);
function inc() {
  count.value++;
}
</script>

<template>
  <button @click="inc">{{ count }} 回押された</button>
</template>
```

Reactのstateが「更新関数を呼んで再描画を予約する」方式なのに対し、Vueは「値そのものの変更を検知する」方式である。どちらも最終的には、値から画面が決まるという点は同じである。

## よくある誤解

- 「普通の変数を書き換えても画面が変わる」— `ref`/`reactive`で作った値でなければ検知されない
- 「テンプレートでも.valueが要る」— テンプレートでは自動でほどかれる
- 「reactiveなオブジェクトを分割代入しても追跡される」— 取り出した値が素の値になると、変更が伝わらない場合がある

## まとめ

Vueでは値をリアクティブな入れ物に入れ、書き換えを検知して画面を更新する。`.value`の有無など、書く場所による違いを押さえることが第一歩である。
