---
name: useTransitionの基礎(React)
category: Framework
subcategory: Web(Next.js等)
summary: 緊急でない状態更新を後回しにし、入力などの即時反応を優先させるフック。重い一覧の絞り込みでも入力が固まらなくなる。
operationSteps:
  - label: 入力欄に文字を打つ
    note: 入力値の更新は即時に反映したい
  - label: 重い絞り込みが始まる
    note: そのままでは入力まで遅れる
  - label: 更新をtransitionに包む
    note: 緊急でない更新として後回しにする
  - label: isPendingで表示を出す
    note: 旧表示のまま処理中と分かる
  - label: 新しい結果に切り替わる
    note: 入力は止まらず結果だけ遅れて届く
visual:
  kind: timeline
  question: 入力と重い絞り込みが重なったとき、どちらを先に描く?
  duration: 10
  tick: 2
  unit: 時間(模式)
  tracks:
    - { id: input, label: 入力欄, tone: blue }
    - { id: list, label: 一覧表示, tone: green }
  spans:
    - { id: typing, from: 0, to: 6, label: 入力が即時反映, track: input, tone: blue, hidden: true }
    - { id: oldlist, from: 0, to: 7, label: 旧一覧を表示中(isPending), track: list, tone: amber, hidden: true }
    - { id: newlist, from: 7, to: 10, label: 新しい絞り込み結果, track: list, tone: green, hidden: true }
  events:
    - { id: key, t: 1, label: キー入力, track: input, hidden: true }
    - { id: start, t: 2, label: transition開始, track: list, hidden: true }
    - { id: done, t: 7, label: 計算完了, track: list, hidden: true }
  steps:
    - short: 入力
      reveal: [typing, key]
      playhead: 1
      focus: [key]
      verdict: 入力値の更新は緊急として即時に描画する
    - short: 重い処理
      reveal: [oldlist]
      playhead: 2
      focus: [oldlist]
      verdict: 絞り込み結果の更新は重く、そのままだと入力を塞ぐ
    - short: 包む
      reveal: [start]
      playhead: 3
      focus: [start]
      verdict: startTransitionで包むと後回し可能な更新になる
    - short: 処理中表示
      playhead: 5
      focus: [oldlist, typing]
      verdict: ○ isPendingの間は旧一覧を出しつつ入力は止まらない
    - short: 完了
      reveal: [newlist, done]
      playhead: 8
      focus: [newlist]
      verdict: 計算が終わると新しい結果へ切り替わる
  summary: 緊急な更新を優先し、重い更新はtransitionで後回しにする。
tips:
  - 入力値そのものはtransitionに包まない。遅れてよい絞り込み条件の更新を包む
  - isPendingで薄く表示するなど、旧表示が古いことを利用者に伝える
  - 計算自体が速くなるわけではない。優先順位を変えて体感を守る仕組み
---

## 概要

`useTransition` は、状態更新に「緊急」と「後回し可能」の区別を付けるフックである。検索入力のように、打った文字は即座に見せたいが、重い絞り込み結果は少し遅れてもよい場面で、入力の反応を優先させる。Client Componentで使う。

## 基礎文法

```tsx
import { memo, useState, useTransition } from "react";

const Results = memo(function Results(
  { items, query }: { items: string[]; query: string },
) {
  const filtered = items.filter((item) => item.includes(query));
  return (
    <ul>
      {filtered.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
});

function Search({ items }: { items: string[] }) {
  const [keyword, setKeyword] = useState("");
  const [query, setQuery] = useState("");
  const [isPending, startTransition] = useTransition();

  const onChange = (value: string) => {
    setKeyword(value); // 緊急: 入力欄へ即時反映
    startTransition(() => {
      // 後回し可能: 絞り込みに使う値の更新
      setQuery(value);
    });
  };

  return (
    <>
      <input value={keyword} onChange={(e) => onChange(e.target.value)} />
      <div style={{ opacity: isPending ? 0.5 : 1 }}>
        <Results items={items} query={query} />
      </div>
    </>
  );
}
```

`startTransition` の中で行った更新は、緊急の更新より後に処理される。重い計算そのものをコールバックの中で実行するとその場で走ってしまうため、絞り込みに使う値の更新を包み、絞り込みは `memo` 化した子の中で行う。緊急描画では子の props(`items` / `query`)が変わらないので、重い絞り込みは走らない。その間 `isPending` が真になるため、旧表示を薄くするなどして「更新中」であることを示せる。なお `items` の参照が親の再描画ごとに変わる場合は `memo` が効かない。

## つまずきやすい点

- 入力値そのものをtransitionに包むと、打った文字の表示まで遅れる。包むのは遅れてよい絞り込み条件の更新である
- 計算量そのものは減らない。重い処理自体の最適化や、件数を減らす工夫とは別問題である
- 似た用途に `useDeferredValue` があり、値の遅延版を受け取る形で書ける。更新の起点を包めるかどうかで選ぶ

## よくある誤解

「useTransitionで処理が速くなる」わけではない。優先順位を変えて、利用者が触っている部分の反応を守る仕組みである。

## まとめ

緊急な入力は即時、重い結果は `startTransition` で後回し、`isPending` で処理中を示す。これが体感の固まりを防ぐ型である。
