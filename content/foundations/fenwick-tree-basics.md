---
name: Fenwick木(BIT)の基礎
category: IT知識
subcategory: データ構造・計算量
summary: 各位置に「末尾のゼロの数で決まる長さ」の部分和を持たせ、先頭からの合計と1点加算をO(log n)で済ませる配列。
operationSteps:
  - label: 配列を用意する
    note: 値3、1、4、1、5、9、2、6を1始まりの添字で持つ
  - label: 部分和を担当分けする
    note: 位置iは長さiの最下位ビット分の区間の合計を担当する
  - label: 先頭からの合計を求める
    note: 位置6から担当区間を跳びながら足すと、先頭6個の合計になる
  - label: 区間合計を引き算で得る
    note: 先頭6個から先頭2個を引くと、3番目から6番目の合計になる
  - label: 1点に加算する
    note: 位置を最下位ビット分ずつ進めながら、関係する担当だけ直す
visual:
  kind: trace
  question: 部分和の担当分けで、先頭からの合計はどう求まる?
  language: python
  code: |
    a = [3, 1, 4, 1, 5, 9, 2, 6]
    bit = [0] * 9
    def add(i, d):
        while i < 9:
            bit[i] += d
            i += i & -i
    def prefix(i):
        s = 0
        while i > 0:
            s += bit[i]
            i -= i & -i
        return s
    for i, v in enumerate(a, 1):
        add(i, v)
    print(prefix(6) - prefix(2))
  vars:
    - { id: bit, label: bit(担当区間の合計) }
    - { id: p6, label: prefix(6) }
    - { id: p2, label: prefix(2) }
    - { id: ans, label: "区間[3,6]の合計" }
  panes: [vars, output]
  steps:
    - short: 配列を用意
      line: 1
      set: { bit: "[0, 0, 0, 0, 0, 0, 0, 0, 0]" }
      verdict: 添字は1始まり。0番は使わないのがFenwick木の約束
    - short: 担当分け
      line: 14
      set: { bit: "[0, 3, 4, 4, 9, 5, 14, 2, 31]" }
      verdict: bit[6]=14は5+9、bit[4]=9は先頭4個の合計を担当
    - short: 先頭6個
      line: 15
      set: { p6: "23" }
      verdict: prefix(6)はbit[6]とbit[4]を足す。14+9=23
    - short: 引き算
      line: 15
      set: { p2: "4", ans: "19" }
      output: "19"
      verdict: ○ 23-4=19。3番目から6番目(4+1+5+9)と一致する
    - short: 1点加算
      line: 3
      verdict: addはiを最下位ビット分進め、関係する担当だけを直す
  summary: 担当区間の長さを最下位ビットで決めることで、合計も加算もO(log n)段で済む。
tips:
  - 添字は1始まりが前提。0を渡すと無限ループになる実装が多いので注意する
  - 逆演算のある合計などに向く構造で、区間最小値には不向き。用途でセグメント木と分ける
  - セグメント木より実装が短く定数も小さい。合計だけなら第一候補になる
---

## 概要

Fenwick木(Binary Indexed Tree、BIT)は、先頭からの合計(累積和)と1点への加算を両方O(log n)で処理する配列上の構造。セグメント木より実装が短いのが魅力。

## 仕組み

- 位置iは「iの最下位ビット(i & -i)の長さ」の区間の合計を担当する。例えば位置6(110)は長さ2、位置4(100)は長さ4
- 先頭i個の合計は、iから最下位ビット分ずつ引いて担当区間を集めると得られる
- 1点加算は、iに最下位ビット分ずつ足して、その点を含む担当だけを直す
- 区間[l, r]の合計は prefix(r) - prefix(l-1) で得られる

```python
a = [3, 1, 4, 1, 5, 9, 2, 6]
bit = [0] * 9

def add(i, d):
    while i < 9:
        bit[i] += d
        i += i & -i

def prefix(i):
    s = 0
    while i > 0:
        s += bit[i]
        i -= i & -i
    return s

for i, v in enumerate(a, 1):
    add(i, v)
print(bit)                    # [0, 3, 4, 4, 9, 5, 14, 2, 31]
print(prefix(6) - prefix(2))  # 19
```

## つまずきやすい点

- 添字は1始まり。0始まりの配列と混ぜると担当区間がずれる
- 引き算で区間を切り出せるのは合計のような逆演算のある場合だけ。任意の区間の最小値には向かない(先頭からの最小値なら扱える)
- 「累積和の高速版」ではなく、更新と問いを両立させる構造。更新がなければ普通の累積和で十分

## まとめ

Fenwick木は最下位ビットで担当区間を決める巧妙な配列。合計の区間問いと点更新が両方要る場面の定番。
