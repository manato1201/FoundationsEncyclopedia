---
name: "propsの基礎(React)"
category: "Framework"
subcategory: "Web(Next.js等)"
summary: "親コンポーネントから子へ値を渡す仕組み。propsは読み取り専用で、データは上から下へ一方向に流れる。"
operationSteps:
  - label: "子が受け取るpropsを決める"
    note: "名前と型を決める"
  - label: "親から値を渡す"
    note: "属性のように書く"
  - label: "子はpropsで表示する"
    note: "受け取った値をそのまま使う"
  - label: "親の値が変わると再描画される"
    note: "新しいpropsで子が描き直される"
  - label: "子から親へは関数で知らせる"
    note: "コールバックをpropsで渡す"
visual:
  kind: tree
  mode: tree
  question: "値は、コンポーネントの木をどう流れる?"
  valueLabel: "propsの値"
  legend:
    - { key: down, label: "上から下へ", tone: blue, mark: "下" }
    - { key: up, label: "関数で通知", tone: amber, mark: "上" }
  items:
    - { id: page, label: "Page", tag: "親" }
    - { id: list, label: "ItemList", parent: page }
    - { id: item, label: "Item", parent: list }
    - { id: button, label: "DeleteButton", parent: item }
  steps:
    - short: "決める"
      values: { item: "title: string" }
      focus: [item]
      verdict: "Itemが受け取るpropsの名前と型を先に決める"
    - short: "渡す"
      state: { list: down, item: down }
      values: { page: "title='pen'", item: "title='pen'" }
      focus: [page, item]
      verdict: "○ 親が属性のように書いて値を渡す"
    - short: "表示"
      values: { item: "penと表示" }
      focus: [item]
      verdict: "子は受け取ったpropsを表示するだけ。書き換えはしない"
    - short: "再描画"
      values: { page: "title='note'", item: "title='note'" }
      focus: [page, item]
      verdict: "親の値が変わると、新しいpropsで子が描き直される"
    - short: "通知"
      state: { button: up }
      values: { button: "onDelete()を呼ぶ" }
      focus: [button, page]
      verdict: "○ 子から親へは、propsで渡された関数を呼んで知らせる"
  summary: "データはpropsで上から下へ、出来事はコールバックで下から上へ。"
tips:
  - "propsを子で書き換えたくなったら、その値は親のstateに置くべき合図"
  - "深い階層へ何段も渡すpropsが増えたら、Contextの利用を検討するとよい"
  - "型を付けておくと、渡し忘れや名前の打ち間違いをコンパイル時に見つけられる"
---

## 概要

propsは、親コンポーネントから子コンポーネントへ値を渡す仕組み。HTMLの属性のように書いて渡し、子は関数の引数として受け取る。propsは読み取り専用として扱い、子が書き換えることはしない(オブジェクトの中身まで自動で凍結されるわけではない)。データの流れは上(親)から下(子)への一方向に保たれる。

## 仕組み

```tsx
type ItemProps = { title: string; onDelete: () => void };

function Item({ title, onDelete }: ItemProps) {
  return (
    <li>
      {title}
      <button onClick={onDelete}>削除</button>
    </li>
  );
}

function Page() {
  return <Item title="pen" onDelete={() => console.log("delete")} />;
}
```

- 値だけでなく、関数もpropsとして渡せる。子はその関数を呼ぶことで親に出来事を知らせる
- 親が再描画されて新しいpropsが渡ると、子も新しい値で描き直される
- コンポーネントの内側に書いた子要素は `children` という名前のpropsで渡る

状態そのものは[useStateの基礎](/foundations/react-usestate-basics)のように親側で持ち、propsはその受け渡しに使う。

## つまずきやすい点

- propsを直接書き換えようとすると、Reactの描画の前提が崩れる。変えたい値はstateとして持ち主を決める
- 中間のコンポーネントが使わないpropsを何段も中継する状態(propsのバケツリレー)になると、変更の影響範囲が広がる
- propsの名前や型の食い違いは、TypeScriptの型で早めに検出できるようにしておく

## 実装例(コード)

```tsx
function Greeting({ name = "guest" }: { name?: string }) {
  return <p>hello, {name}</p>;
}

// <Greeting /> は hello, guest、<Greeting name="A" /> は hello, A
```
