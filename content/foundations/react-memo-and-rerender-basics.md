---
name: 再描画とメモ化の基礎(React)
category: Framework
subcategory: Web(Next.js等)
summary: 親が描き直されると子も描き直される既定の動きと、memo・useMemo・useCallbackによる省略の考え方。測ってから使う最適化である。
operationSteps:
- label: 親の状態が変わる
  note: 親コンポーネントが再描画される
- label: 子も描き直される
  note: 既定では、propsが同じ子も関数が呼び直される
- label: memoで子を守る
  note: propsが変わっていない子は描き直しを省略できる
- label: 参照が変わると効かない
  note: 毎回作るオブジェクトや関数は「変わった」と判定される
- label: 測ってから使う
  note: 重い計算や大きな一覧など、効く場所にだけ使う
visual:
  kind: compare
  question: 親が初回を含めて8回描画されるとき、子は何回描画される?
  columns:
  - id: plain
    label: 既定
    tag: DEFAULT
    tone: amber
    units:
      count: 8
      cols: 4
      label: 子の描画回数(親は初回含め8回)
  - id: memo
    label: memoあり
    tag: MEMO
    tone: green
    units:
      count: 8
      cols: 4
      label: 子の描画回数(親は初回含め8回)
  steps:
  - cells:
      plain:
        lit: 0
        text: 親の状態が変わる
      memo:
        lit: 0
        text: 親の状態が変わる
    short: 親が変わる
    verdict: ○ きっかけは親の再描画
  - cells:
      plain:
        lit: 8
        order: all
        text: 子も毎回呼び直される
      memo:
        lit: 0
        text: 次の段で
    short: 子も描き直し
    verdict: △ 既定ではpropsが同じでも子が動く
  - cells:
      plain:
        lit: 8
        order: all
        text: 子も毎回呼び直される
      memo:
        lit: 1
        order: all
        mark: good
        text: propsが同じ間は省略
    short: memoで守る
    verdict: ○ memoはprops比較で省略する
  - cells:
      plain:
        lit: 8
        order: all
        text: 子も毎回呼び直される
      memo:
        lit: 8
        order: all
        mark: fair
        text: 新しい参照だと毎回変わる
    short: 参照の罠
    verdict: △ オブジェクトや関数の作り直しで効かなくなる
  - cells:
      plain:
        lit: 8
        order: all
        mark: fair
        text: 軽い子なら問題にならない
      memo:
        lit: 1
        order: all
        mark: good
        text: 重い子にだけ使う
    short: 測って使う
    verdict: ○ 計測して効く場所にだけ入れる
tips:
- 再描画は関数が呼び直されることで、DOMの書き換えとは別物と捉える
- memoを使う前に、propsの参照が安定しているか確かめる
- 最適化は計測してから入れ、体感に効く場所に絞る
---

## 概要

Reactでは親コンポーネントが再描画されると、既定では子コンポーネントの関数も呼び直される。**memo**はpropsが変わっていない子の描き直しを省略する仕組みで、`useMemo`は計算結果、`useCallback`は関数の参照を保つために使う。

## 仕組み

- 再描画は「関数が呼び直され、新しいJSXが作られる」ことであり、DOMの書き換えは差分だけに起きる
- `memo`で包んだ子は、propsの浅い比較で変わっていなければ描き直しを省略できる
- 親が毎回新しいオブジェクトや関数をpropsに渡すと、参照が変わり「変わった」と判定される
- `useMemo`/`useCallback`は、その参照を安定させるための道具である

## 具体例(コード)

```tsx
import { memo, useCallback, useState } from "react";

const Row = memo(function Row({ name, onSelect }: {
  name: string;
  onSelect: (name: string) => void;
}) {
  return <li><button onClick={() => onSelect(name)}>{name}</button></li>;
});

export function List() {
  const [tick, setTick] = useState(0);
  const onSelect = useCallback((name: string) => {
    console.log(name);
  }, []);
  return (
    <div>
      <button onClick={() => setTick(tick + 1)}>更新 {tick}</button>
      <ul><Row name="りんご" onSelect={onSelect} /></ul>
    </div>
  );
}
```

`onSelect`の参照が安定しているため、親が描き直されても`Row`は省略できる。逆に`onSelect={(n) => ...}`とその場で書くと、毎回新しい関数になりmemoが効かない。

## よくある誤解

- 「再描画=画面全体の書き換え」— DOMへの反映は差分だけであり、多くの場合は十分に速い
- 「memoを付ければ必ず速くなる」— props比較のコストや参照の不安定さで、効果が無いこともある
- 「全部のコンポーネントに付けるべき」— 軽い部品では管理コストだけが増える

## まとめ

再描画の既定の動きを知ったうえで、重い子や大きな一覧など計測で効くと分かった場所にだけmemo化を入れる。参照の安定が前提条件である。
