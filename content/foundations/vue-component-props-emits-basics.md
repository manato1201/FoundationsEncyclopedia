---
name: propsとemitの基礎(Vue)
category: Framework
subcategory: Web(Next.js等)
summary: 親から子へはpropsで値を渡し、子から親へはemitで出来事を知らせる、一方向のデータの流れ。子がpropsを直接書き換えないことが要点である。
operationSteps:
- label: 親が値を渡す
  note: propsで子の表示に必要な値を渡す
- label: 子が表示する
  note: 子は受け取った値をそのまま描く
- label: 子で操作が起きる
  note: ボタンが押され、子がemitで知らせる
- label: 親が状態を変える
  note: 親が自分の状態を更新する
- label: 新しいpropsが届く
  note: 更新された値が子へ渡り、表示が変わる
visual:
  kind: sequence
  question: 子で起きた操作は、どう親へ伝わり、表示に戻る?
  legend:
  - key: down
    label: props(下向き)
    tone: blue
  - key: up
    label: emit(上向き)
    tone: amber
  actors:
  - id: parent
    label: 親コンポーネント
  - id: child
    label: 子コンポーネント
  messages:
  - id: m1
    from: parent
    to: child
    label: 'props: count=0'
    key: down
  - id: m2
    from: child
    to: child
    label: 0 と表示
  - id: m3
    from: child
    to: parent
    label: 'emit: increment'
    key: up
  - id: m4
    from: parent
    to: parent
    label: count を 1 に更新
  - id: m5
    from: parent
    to: child
    label: 'props: count=1'
    key: down
  steps:
  - send:
    - m1
    short: 値を渡す
    verdict: ○ データは親から子へ下向きに流れる
  - send:
    - m2
    short: 子が表示
    verdict: ○ 子は受け取った値を描くだけ
  - send:
    - m3
    short: emitで知らせる
    verdict: ○ 子は書き換えず、出来事だけ知らせる
  - send:
    - m4
    short: 親が更新
    verdict: ○ 状態の持ち主である親が変える
  - send:
    - m5
    short: 新しいprops
    verdict: ○ 更新がpropsとして子に戻る
tips:
- propsは読み取り専用として扱い、子から直接書き換えない
- 子から親へは値ではなく出来事(emit)を送る
- 双方向に見える書き方も、内部はpropsとemitの組であることが多い
---

## 概要

Vueのコンポーネント間では、データは親から子へ**props**で下向きに流れ、子から親へは**emit**で出来事を上向きに知らせる。この一方向の流れにより、状態の持ち主が常に1箇所に定まる。

## 仕組み

- 親はテンプレートで`:count="count"`のように値を渡す
- 子は`defineProps`で受け取り、表示に使う。propsは書き換えない
- 子で操作が起きたら`emit("increment")`のように出来事を送る
- 親がイベントを受けて自分の状態を変えると、新しいpropsが子へ届く

## 具体例(コード)

```vue
<!-- 子: CounterButton.vue -->
<script setup>
defineProps({ count: { type: Number, required: true } });
const emit = defineEmits(["increment"]);
</script>

<template>
  <button @click="emit('increment')">{{ count }} 回</button>
</template>
```

```vue
<!-- 親 -->
<script setup>
import { ref } from "vue";
import CounterButton from "./CounterButton.vue";
const count = ref(0);
</script>

<template>
  <CounterButton :count="count" @increment="count++" />
</template>
```

入力欄のように双方向に見える`v-model`も、内部ではpropsとemitの組み合わせとして扱える。

## よくある誤解

- 「子からpropsを書き換えれば親にも伝わる」— propsは読み取り専用として扱い、変更はemit経由にする
- 「emitで新しい値を送って親に代入させるのが常に正解」— 出来事を送り、どう変えるかは親が決める方が役割が分かれる
- 「深い階層へはpropsをバケツリレーするしかない」— 深い場合はprovide/injectやストアを検討する

## まとめ

propsは下向き、emitは上向き。この一方向の流れを守ると、状態の持ち主が明確になり、変更の追跡がしやすくなる。
