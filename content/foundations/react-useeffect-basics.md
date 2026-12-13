---
name: "useEffectの基礎(React)"
category: "Framework"
subcategory: "Web(Next.js等)"
summary: "描画の後に外部と同期する処理(購読・タイマー・外部API連携など)を書くためのフック。依存配列とクリーンアップが要になる。"
operationSteps:
  - label: "描画後にしたい処理を書く"
    note: "外部との同期に限る"
  - label: "依存配列を決める"
    note: "どの値が変わったら再実行するか"
  - label: "マウント時に実行される"
    note: "最初の描画の後に走る"
  - label: "依存が変わると再実行される"
    note: "先にクリーンアップが走る"
  - label: "アンマウント時に片付ける"
    note: "購読解除やタイマー停止を書く"
visual:
  kind: timeline
  question: "effectは、描画とクリーンアップの間でどう動く?"
  duration: 10
  tick: 1
  unit: "時間(模式)"
  tracks:
    - { id: render, label: "描画", tone: blue }
    - { id: effect, label: "effect", tone: green }
  spans:
    - { id: sub1, from: 1, to: 5, label: "id=1を購読中", track: effect, tone: green, hidden: true }
    - { id: sub2, from: 6, to: 9, label: "id=2を購読中", track: effect, tone: cyan, hidden: true }
  events:
    - { id: mount, t: 0, label: "マウント", track: render }
    - { id: change, t: 5, label: "idが1→2", track: render, hidden: true }
    - { id: cleanup, t: 5.5, label: "クリーンアップ", track: effect, hidden: true }
    - { id: unmount, t: 9, label: "アンマウント", track: render, hidden: true }
  steps:
    - short: "書く"
      playhead: 0
      focus: [mount]
      verdict: "effectは描画の計算ではなく、外部との同期を書く場所"
    - short: "依存配列"
      playhead: 0.5
      verdict: "依存配列[id]で、idが変わったときだけ再実行すると宣言する"
    - short: "マウント"
      reveal: [sub1]
      focus: [sub1]
      playhead: 2
      verdict: "○ 最初の描画の後にeffectが走り、id=1の購読が始まる"
    - short: "再実行"
      reveal: [change, cleanup, sub2]
      focus: [cleanup, sub2]
      playhead: 6.5
      verdict: "idが変わると、古い購読のクリーンアップ→新しいeffectの順に走る"
    - short: "片付け"
      reveal: [unmount]
      focus: [unmount]
      playhead: 9
      verdict: "アンマウント時にもクリーンアップが走り、購読が残らない"
  summary: "effectは描画後に外部と同期し、依存の変化と終了時にクリーンアップで片付ける。"
tips:
  - "依存配列を省くと描画のたびに実行される。意図がなければ配列を明示する"
  - "購読やタイマーを始めたら、戻り値の関数で必ず止める対を書くとよい"
  - "描画で計算できる値をeffectでstateへ写すと、余分な再描画とずれの元になる"
---

## 概要

`useEffect` は、コンポーネントの描画が終わった後に、外部の仕組みと同期する処理を書くためのフック。購読の開始、タイマーの設定、ブラウザAPIの操作などが対象で、描画そのものの計算はここには書かない。Client Componentで使う。

## 仕組み

```tsx
useEffect(() => {
  const sub = subscribe(id);      // 同期の開始
  return () => sub.unsubscribe(); // クリーンアップ
}, [id]);                          // 依存配列
```

- **依存配列**: ここに書いた値が前回と変わったときに、effectが再実行される。空配列 `[]` ならマウント時だけ、省略すると描画のたびに実行される
- **クリーンアップ**: effectの戻り値の関数。再実行の前とアンマウント時に呼ばれる
- 実行のタイミングは描画の後で、描画中に副作用を起こさないための分離である

## つまずきやすい点

- 依存配列に書き忘れた値があると、古い値を掴んだままのeffectになる。lintのルールで検出できるようにしておく
- クリーンアップを書かないと、購読やタイマーが残って二重に動く不具合になる
- 描画で計算できる値をeffect経由でstateに写すと、再描画が増え、値のずれも起きやすい。計算は描画の中で行う
- 開発時のStrictModeでは、effectがマウント→クリーンアップ→再マウントの順で余分に走ることがある。二重実行に耐えるクリーンアップを書く
- データ取得をeffectで書くこと自体は可能だが、競合やキャッシュの扱いが煩雑になる。Next.jsでは[データフェッチング](/foundations/nextjs-data-fetching-basics)のようにサーバー側で取得する選択肢も検討する

## 実装例(コード)

```tsx
import { useEffect, useState } from "react";

function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  return <p>{now.toLocaleTimeString()}</p>;
}
```
