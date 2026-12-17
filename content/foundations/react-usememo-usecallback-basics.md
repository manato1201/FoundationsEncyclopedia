---
name: useMemoとuseCallbackの基礎(React)
category: Framework
subcategory: Web(Next.js等)
summary: 計算結果や関数の参照を依存が変わるまで再利用するフック。重い計算の繰り返しや、子コンポーネントの無駄な再描画を避けるために使う。
operationSteps:
  - label: 親が再描画される
    note: そのたびに計算や関数生成が走る
  - label: useMemoで計算を包む
    note: 依存が同じなら前回の結果を返す
  - label: 依存が変わらない再描画
    note: 重い計算は実行されない
  - label: useCallbackで関数を包む
    note: 関数の参照が安定し、子へ渡せる
  - label: 依存が変わると再計算する
    note: 新しい値で結果と関数が作り直される
visual:
  kind: compare
  question: 親が何度も再描画されると、重い計算は何回走る?
  approx: 点灯数は計算回数×5の模式
  columns:
    - { id: nomemo, label: 包まない場合, tag: EVERY RENDER, tone: pink, units: { count: 25, cols: 5, label: 計算回数×5 } }
    - { id: memo, label: "useMemo / useCallbackあり", tag: CACHED, tone: green, units: { count: 25, cols: 5, label: 計算回数×5 } }
  steps:
    - short: 初回描画
      cells:
        nomemo: { lit: 5, order: all, text: "計算1回" }
        memo: { lit: 5, order: all, text: "計算1回" }
      verdict: 初回はどちらも計算が1回走る
    - short: 包む
      cells:
        nomemo: { lit: 10, order: all, text: "計算2回" }
        memo: { lit: 5, order: all, mark: good, text: "1回のまま再利用" }
      verdict: useMemoで包むと、依存が同じ間は結果を再利用する
    - short: 再描画
      cells:
        nomemo: { lit: 15, order: all, text: "計算3回" }
        memo: { lit: 5, order: all, mark: good, text: "1回のまま" }
      verdict: ○ 親が再描画されても、依存不変なら計算は増えない
    - short: 関数も包む
      cells:
        nomemo: { lit: 20, order: all, text: "計算4回・関数も毎回" }
        memo: { lit: 5, order: all, mark: good, text: "関数の参照も安定" }
      verdict: useCallbackは関数の参照を安定させ、子の再描画を抑える
    - short: 依存変化
      cells:
        nomemo: { lit: 25, order: all, text: "計算5回" }
        memo: { lit: 10, order: all, text: "ここで2回目" }
      verdict: 依存が変わったときだけ再計算され、結果が更新される
  summary: 依存が変わるまで再利用する。付ける場所は計測してから決める。
tips:
  - 軽い計算にuseMemoを付けても速くならない。重い計算や参照の安定が要る場所に絞る
  - 依存配列に漏れがあると古い結果を返し続ける。lintで検出できるようにする
  - useCallback単体では子は止まらない。子側のmemo化と組み合わせて効く
---

## 概要

`useMemo` は計算結果を、`useCallback` は関数そのものを、依存配列の値が変わるまで再利用するフックである。親コンポーネントが再描画されるたびに重い計算を繰り返したり、新しい関数参照が子へ渡って子の再描画を招いたりする場面で使う。Client Componentで使う。

## 基礎文法

```tsx
import { useCallback, useMemo } from "react";

function Report({ items, keyword }: { items: Item[]; keyword: string }) {
  // keywordかitemsが変わったときだけ絞り込みを再計算する
  const filtered = useMemo(
    () => items.filter((item) => item.name.includes(keyword)),
    [items, keyword],
  );

  // 関数の参照を安定させ、memo化した子へ渡す
  const handleSelect = useCallback((id: string) => {
    console.log("selected", id);
  }, []);

  return <List items={filtered} onSelect={handleSelect} />;
}
```

`useCallback(fn, deps)` は、概念的には `useMemo(() => fn, deps)` と同じ仕組みである。違いは、値そのものを返すか、関数を返すかだけである。

## つまずきやすい点

- 軽い計算に付けても、依存比較のコストと釣り合わず速くならない。まず計測し、重い場所に絞る
- 依存配列に書き忘れた値があると、古い結果や古い値を掴んだ関数を返し続ける
- `useCallback` だけでは子の再描画は止まらない。子が `React.memo` などで「propsが同じなら再描画しない」ようになっていて初めて効く
- 毎回新しいオブジェクトや配列をpropsで渡すと、関数の参照を安定させても子は再描画される
- 再利用は性能上の最適化であり、Reactがキャッシュを破棄して再計算する場合もある。正しさを再利用の有無に依存させない

## よくある誤解

「全部にuseMemoを付ければ速くなる」わけではない。再利用の判定自体にもコストがあり、付けすぎるとコードも読みにくくなる。効果が見える場所に限定するのが原則である。

## まとめ

重い計算はuseMemo、子へ渡す関数の参照安定はuseCallback。依存配列を正確に書き、計測に基づいて付ける場所を選ぶ。
