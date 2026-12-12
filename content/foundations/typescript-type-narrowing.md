---
name: 型の絞り込み(Type Narrowing)
category: プログラミング言語
subcategory: TypeScript
masteryBadge: done
summary: 条件分岐の中でユニオン型をより具体的な型に絞り込んでいく、TypeScriptの型推論の仕組み。
operationSteps:
  - label: "ユニオン型の値を受け取る"
    note: "string | number のように、複数の型の可能性がある"
  - label: "条件分岐で型を調べる"
    note: "typeof や in、instanceof などで、確認する"
  - label: "分岐の中で型が絞られる"
    note: "その分岐の中では、より具体的な型として扱える"
  - label: "型ガード関数を作る"
    note: "x is T の形で、独自の判定を書ける"
  - label: "安全にプロパティを使う"
    note: "絞り込んだあとは、その型のメンバーを使える"
visual:
  kind: trace
  question: string|numberのidは、分岐の中でどう扱える?
  language: typescript
  code: |-
    function formatId(id: string | number): string {
      if (typeof id === "string") {
        return id.toUpperCase();
      }
      return id.toFixed(0);
    }
    function isFrontmatter(v: unknown): v is { name: string } {
      return typeof v === "object" && v !== null && "name" in v && typeof (v as { name: unknown }).name === "string";
    }
    function process(data: unknown) {
      if (isFrontmatter(data)) {
        console.log(data.name);
      }
    }
  vars:
    - id: id
      label: idの型
    - id: data
      label: dataの型
  panes:
    - vars
  steps:
    - short: 受け取る
      line: 1
      set:
        id: string | number
      verdict: idは文字列か数値のどちらかで、まだ決まっていない
    - short: 型を調べる
      line: 2
      verdict: typeofで、実行時に実際の型を確認する
    - short: 絞られる
      line: 3
      set:
        id: string (この分岐内)
      verdict: ○ 分岐の中ではidはstringとして扱え、toUpperCaseが使える
    - short: 型ガード
      line: 10
      set:
        data: unknown
      verdict: isFrontmatter(data)で判定する前は、dataはunknownのまま
    - short: 安全に使う
      line: 12
      set:
        data: '{ name: string } (絞り込み後)'
      verdict: ○ ガードを通った後はnameへ安全にアクセスできる
  summary: 条件分岐が型を絞り込み、分岐内では具体的な型のメンバーを使える。
tips:
  - 外部から来たunknownなデータは、型ガードを通してからプロパティに触る形にするとよい
  - 分割代入で取り出した値の絞り込みが効かないときは、取り出した変数自体を改めて判定するとよい
  - asで型を偽ると絞り込みの前提が崩れるため、キャストの箇所では実行時の値も確かめる
---

## 概要

型の絞り込み(narrowing)は、`if`文や`typeof`チェックなどの条件分岐を通じて、TypeScriptコンパイラが変数の型をより狭く(具体的に)推論していく仕組み。ユニオン型(`string | number`のような複数の型の組み合わせ)を安全に扱う上で中心的な役割を果たす。

## 基礎文法

```typescript
function formatId(id: string | number): string {
  if (typeof id === "string") {
    return id.toUpperCase(); // ここではidはstringに絞り込まれている
  }
  return id.toFixed(0); // ここではidはnumberに絞り込まれている
}
```

- `typeof`: プリミティブ型の絞り込み
- `instanceof`: クラスインスタンスの絞り込み
- `in`演算子: オブジェクトが特定のプロパティを持つかどうかでの絞り込み
- カスタム型ガード(`is`を使った戻り値型)で独自の絞り込みロジックも定義できる

## つまずきやすい点

- 絞り込みはあくまで静的解析であり、実行時の値を保証するものではない。`as`によるキャストで型を偽ると、実際には合致しない値が紛れ込んでいても検出できなくなる
- 分割代入(destructuring)した変数は元の絞り込み情報を引き継がないことがある。`const { value } = obj;`のように取り出した後は、改めて`value`自体の型ガードが必要になる場合がある
- 配列やオブジェクトのプロパティに対する絞り込みは、その後にコールバック関数の中で使われると失われることがある(TypeScriptがコールバック実行前に値が変わらない保証を持てないため)

## 実装例(コード)

```typescript
function isFoundationsFrontmatter(
  value: unknown,
): value is FoundationsFrontmatter {
  return (
    typeof value === "object" &&
    value !== null &&
    "name" in value &&
    typeof (value as { name: unknown }).name === "string"
  );
}

function process(data: unknown) {
  if (isFoundationsFrontmatter(data)) {
    console.log(data.name); // dataはFoundationsFrontmatterに絞り込まれている
  }
}
```
