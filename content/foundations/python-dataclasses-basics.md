---
name: dataclassの基礎(Python)
category: プログラミング言語
subcategory: Python
summary: "@dataclassを付けると、値を持つクラスの__init__や__repr__や等価比較が自動で作られる。"
operationSteps:
  - label: "フィールドを型注釈で並べる"
    note: "@dataclassを付け、属性名と型を書く"
  - label: "インスタンスを作る"
    note: "自動生成された__init__が値を入れる"
  - label: "表示と等価比較が自動で効く"
    note: "__repr__と__eq__がフィールド同士で比べる"
  - label: "可変の既定値はfactoryで作る"
    note: "listの既定値はfield(default_factory=list)"
  - label: "インスタンスごとに別々に持つ"
    note: "片方へ追加しても、もう片方は空のまま"
visual:
  kind: zones
  question: "a.tagsへ追加すると、b.tagsとa==bはどうなる?"
  legend:
    - { key: def, label: "定義したフィールド", tone: violet, mark: "定" }
    - { key: field, label: "入った値", tone: blue, mark: "値" }
    - { key: empty, label: "空のlist", tone: green, mark: "空" }
    - { key: filled, label: "['a']入り", tone: amber, mark: "a" }
  zones:
    - { id: a, label: "aの箱", note: "Point(1, 2)" }
    - { id: b, label: "bの箱", note: "Point(1, 2)" }
  arrows: false
  items:
    - { id: ax, label: "a.x = 1" }
    - { id: ay, label: "a.y = 2" }
    - { id: atags, label: "a.tags" }
    - { id: bx, label: "b.x = 1" }
    - { id: by, label: "b.y = 2" }
    - { id: btags, label: "b.tags" }
  steps:
    - short: "定義"
      place: { ax: a, ay: a, atags: a }
      state: { ax: def, ay: def, atags: def }
      zoneFocus: [a]
      verdict: "@dataclassを付け、x・y・tagsの3フィールドを型注釈で並べるだけでよい"
    - short: "生成"
      state: { ax: field, ay: field, atags: empty }
      highlight: [ax, ay, atags]
      verdict: "自動生成された__init__が値を入れ、tagsは空のlistになる"
    - short: "比較"
      place: { bx: b, by: b, btags: b }
      state: { bx: field, by: field, btags: empty }
      highlight: [bx, by, btags]
      callout: { value: "a == b は True", label: "全フィールドが同じ" }
      verdict: "bも同じ値で作ると、__eq__がフィールド同士を比べてTrueになる"
    - short: "追加"
      state: { atags: filled }
      highlight: [atags, btags]
      verdict: "default_factoryが呼び出しごとに新しいlistを作るので、aとbのtagsは別々"
    - short: "結果"
      highlight: [btags, atags]
      callout: { value: "a == b は False", label: "b.tagsは空のまま" }
      verdict: "○ a.tagsへ追加してもb.tagsは空のまま。tagsが違うためa == bはFalseになる"
  summary: "dataclassは値の入れ物の定型コードを自動生成し、可変の既定値はdefault_factoryで分ける。"
tips:
  - listやdictの既定値は直接書けず、field(default_factory=list)の形にする必要がある。
  - 変更させたくない値の入れ物は@dataclass(frozen=True)にして、代入を禁止できる。
  - 順序比較まで欲しいときはorder=Trueを足し、全フィールドの順で比べさせる。
---

## 概要

`@dataclass` は、値を保持するだけのクラスに必要な `__init__`、`__repr__`、`__eq__` を、フィールド定義から自動生成するデコレータ。手書きの定型コードが減り、表示と比較の意味がフィールドの並びと一致する。

## 基礎文法

```python
from dataclasses import dataclass, field

@dataclass
class Point:
    x: int
    y: int
    tags: list = field(default_factory=list)

a = Point(1, 2)
b = Point(1, 2)
print(a)       # Point(x=1, y=2, tags=[])
print(a == b)  # True
a.tags.append('a')
print(a.tags, b.tags, a == b)  # ['a'] [] False
```

- 既定値のあるフィールドは、既定値のないフィールドより後ろに置く
- `frozen=True` で属性への再代入を禁止できる(`eq=True`の既定では、全フィールドがハッシュ可能な場合に限りハッシュ可能にもなる)
- 型注釈は必須で、注釈のないクラス変数はフィールドにならない

## つまずきやすい点

- `tags: list = []` と書くと、全インスタンスで同じリストを共有する事故を防ぐため、定義時にエラーになる
- `__eq__` はクラスが同じで全フィールドが等しいときにTrueになる。1つでも違えばFalse
- メソッドを足すことはできるが、振る舞いが主役のクラスまでdataclassにする必要はない

## 実装例(コード)

```python
from dataclasses import dataclass

@dataclass(frozen=True)
class Size:
    width: int
    height: int

    @property
    def area(self):
        return self.width * self.height

s = Size(3, 4)
print(s.area)  # 12
# s.width = 9  # frozenなのでFrozenInstanceErrorになる
```
