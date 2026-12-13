---
name: equalsとhashCodeの契約
category: プログラミング言語
subcategory: Java
summary: equalsを上書きしたらhashCodeも上書きするのが契約。HashSetやHashMapはhashCodeで置き場所を決め、equalsで同一性を確認する。
operationSteps:
  - label: "座標クラスを作る"
    note: "Point(3, 4) を2つ作る"
  - label: "既定のequalsは参照比較になる"
    note: "中身が同じでも別オブジェクトは等しくない"
  - label: "equalsを値比較に上書きする"
    note: "x と y が同じなら等しいと判定する"
  - label: "hashCodeも揃えて上書きする"
    note: "等しいオブジェクトは同じハッシュ値にする"
  - label: "HashSetで重複が除かれる"
    note: "同じ座標は1つだけ残る"
visual:
  kind: zones
  question: "HashSet は、重複をどう見分ける?"
  legend:
    - { key: stored, label: "格納済み", tone: blue, mark: "格" }
    - { key: dup, label: "重複として除外", tone: pink, mark: "×" }
  zones:
    - { id: outside, label: "追加しようとする値", note: "Point(3, 4) が2つ" }
    - { id: bucket, label: "HashSetのバケット", note: "hashCode で置き場所が決まる" }
  arrows: false
  items:
    - { id: p1, label: "Point(3, 4) 1つ目" }
    - { id: p2, label: "Point(3, 4) 2つ目" }
  steps:
    - { short: "生成", place: { p1: outside, p2: outside }, verdict: "中身が同じ Point(3, 4) を2つ作る" }
    - { short: "既定", highlight: [p1, p2], verdict: "既定の equals は参照比較なので、別オブジェクト同士は等しくない" }
    - { short: "equals", highlight: [p1, p2], verdict: "equals を値比較に上書きすると、同じ座標は等しいと判定される" }
    - { short: "hashCode", place: { p1: bucket }, state: { p1: stored }, zoneFocus: [bucket], verdict: "hashCode も揃えると、等しい2つは同じバケットに入る" }
    - { short: "重複除外", state: { p2: dup }, highlight: [p2], zoneFocus: [bucket], verdict: "○ 2つ目は同じバケットで equals が真になり、重複として追加されず外に残る。格納されるのは1つ" }
  summary: "HashSet は hashCode で置き場所を決め、equals で同一性を確認する。片方だけ上書きすると重複が残ることがある。"
tips:
  - equals を上書きしたら hashCode も必ず上書きする。片方だけでは HashSet で重複が残る。
  - record を使えば equals と hashCode が自動生成され、契約の書き漏れを避けられる。
  - 可変フィールドを hashCode に使うと、格納後に値を変えた要素が見つからなくなる。
---

## 概要

`equals`はオブジェクト同士が等しいかを判定し、`hashCode`はハッシュ表での置き場所を決める数値を返す。「`equals`で等しい2つは、同じ`hashCode`を持つ」という契約があり、片方だけを上書きすると`HashSet`や`HashMap`で不整合が起きる。

## 基礎文法

```java
import java.util.HashSet;
import java.util.Objects;
import java.util.Set;

class Point {
    private final int x;
    private final int y;

    Point(int x, int y) { this.x = x; this.y = y; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Point p)) return false;
        return x == p.x && y == p.y;
    }

    @Override
    public int hashCode() {
        return Objects.hash(x, y);
    }
}

Set<Point> set = new HashSet<>();
set.add(new Point(3, 4));
set.add(new Point(3, 4));
System.out.println(set.size()); // 1
```

- 既定の`equals`は参照比較で、別オブジェクトは中身が同じでも等しくない
- `HashSet`は`hashCode`でバケットを決め、その中で`equals`を比べる
- `record`では両メソッドが自動生成される

## つまずきやすい点

- `equals`だけ上書きすると、`hashCode`が異なるため別バケットに入り、重複が残ることがある
- 格納後にフィールドを書き換えると、`hashCode`が変わって要素が見つからなくなる
- `equals`の対称性・推移性を壊す実装は、コレクションの挙動を予測不能にする

## 実装例(コード)

```java
record Point(int x, int y) {} // equals と hashCode が自動生成される
```
