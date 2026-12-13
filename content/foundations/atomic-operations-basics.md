---
name: "アトミック操作の基礎"
category: IT知識
subcategory: "OS・アーキテクチャ"
summary: "読み取り・変更・書き戻しを途中で割り込まれない1つの操作として行う仕組み。複数スレッドが同じカウンタを増やすような場面で、更新の取りこぼしを防ぐ。"
operationSteps:
  - label: "スレッドAがfetch_addを実行する"
  - label: "Aは増加前の値0を受け取る"
  - label: "スレッドBがfetch_addを実行する"
  - label: "Bは増加前の値1を受け取り、最終値は2になる" 
visual:
  kind: zones
  question: "2スレッドが同時に増やしても、取りこぼしが起きないのはなぜ?"
  legend:
    - { key: val, label: "カウンタの値", tone: blue, mark: "値" }
    - { key: lock, label: "実行中・割り込み不可", tone: amber, mark: "排" }
    - { key: got, label: "受け取った旧値", tone: green, mark: "旧" }
  zones:
    - { id: a, label: "スレッドA" }
    - { id: counter, label: "カウンタ", note: "1操作で読んで増やす" }
    - { id: b, label: "スレッドB" }
  arrows: false
  items:
    - { id: c0, label: "0" }
    - { id: c1, label: "1" }
    - { id: c2, label: "2" }
    - { id: locka, label: "Aが実行中" }
    - { id: lockb, label: "Bが実行中" }
    - { id: olda, label: "旧値 0" }
    - { id: oldb, label: "旧値 1" }
  steps:
    - short: "Aが+1"
      place: { c0: counter, locka: counter }
      state: { c0: val, locka: lock }
      highlight: [locka]
      callout: { value: "0→1", label: "カウンタ" }
      verdict: "読む・足す・書くを割り込めない1操作にする。Bは途中に割り込めない"
    - short: "Aへ旧値0"
      place: { c0: null, c1: counter, locka: null, olda: a }
      state: { c1: val, olda: got }
      highlight: [olda, c1]
      verdict: "Aは増加前の0を受け取り、カウンタは1になっている"
    - short: "Bが+1"
      place: { lockb: counter }
      state: { lockb: lock }
      highlight: [lockb]
      callout: { value: "1→2", label: "カウンタ" }
      verdict: "Aの操作が終わってからBの番。2つの操作は重ならない"
    - short: "Bへ旧値1"
      place: { c1: null, c2: counter, lockb: null, oldb: b }
      state: { c2: val, oldb: got }
      highlight: [oldb, c2]
      callout: { value: "2", label: "最終値" }
      verdict: "○ 2回の+1が両方残り、最終値は2。取りこぼしなし"
  summary: "通常の加算は読む・足す・書くの隙間に割り込まれる。アトミック操作はその隙間をなくす。"
tips:
  - "単一カウンタの更新ならロックより軽いことが多いが、競合が激しいと遅くなる"
  - "複数変数をまとめて整合させたい場合は、ロックの方が向く"
  - "アトミックでもメモリ順序の指定を誤ると、他スレッドへの見え方がずれる"
---

## 概要

アトミック操作は、メモリの読み取り・変更・書き戻しを、他のスレッドに割り込まれない不可分な1操作として実行する仕組み。`counter++` のような通常の加算は「読む・1足す・書く」の複数手順に分かれるため、2スレッドが同時に実行すると、両方が同じ旧値を読んで同じ新値を書き、増加が1回分消えることがある。

## 仕組み

- CPUが提供する不可分な命令(比較交換やfetch_addなど)を使い、操作の途中状態を他スレッドに見せない
- fetch_addは「旧値を返しながら加算する」操作で、図のように各スレッドが異なる旧値を受け取る
- ロックと違い、待ち行列を作らずに単一の変数の更新を安全に行える
- ただし複数変数にまたがる整合性(残高と履歴を同時に更新する等)は、単一変数のアトミック操作だけでは守れない

## つまずきやすい点

- 「アトミックなら速い」とは限らない。同じカウンタへ多数のスレッドが集中すると、キャッシュラインの奪い合いで遅くなることがある
- アトミック操作にはメモリ順序(他のメモリ操作が他スレッドからどう見えるか)の指定があり、緩い指定を誤ると更新の見え方がずれる
- 変数自体がアトミック型でないと、通常の読み書きとの競合は未定義動作になりうる(C++など)

## 実装例(コード)

```cpp
#include <atomic>
#include <iostream>
#include <thread>
#include <vector>

int main() {
    std::atomic<int> counter{0};
    std::vector<std::thread> threads;
    for (int t = 0; t < 4; t++) {
        threads.emplace_back([&] {
            for (int i = 0; i < 10000; i++) counter.fetch_add(1);
        });
    }
    for (auto& th : threads) th.join();
    std::cout << counter.load() << std::endl;  // 常に 40000
}
```

4スレッドが各1万回増やしても、合計は常に40000になる。通常の `int` の加算では取りこぼしが起きうる。
