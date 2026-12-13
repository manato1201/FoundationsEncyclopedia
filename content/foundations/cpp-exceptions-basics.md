---
name: 例外とスタック巻き戻し
category: プログラミング言語
subcategory: C++
summary: throwで例外を投げると、catchまでの関数の実行が巻き戻され、その途中でローカル変数のデストラクタが呼ばれる。RAIIと組み合わせると後始末が保証される。
operationSteps:
  - label: "tryの中で処理を始める"
    note: "Guard オブジェクトを作る"
  - label: "throwで例外を投げる"
    note: "std::runtime_error を投げる"
  - label: "スタックが巻き戻される"
    note: "ローカル変数のデストラクタが呼ばれる"
  - label: "catchで受け止める"
    note: "例外の種類ごとに処理を分ける"
  - label: "後始末が保証される"
    note: "cleanup が先に出力されてから catch に入る"
visual:
  kind: tree
  mode: stack
  question: 例外が投げられると、後始末はいつ実行される?
  valueLabel: 出力
  legend:
  - key: done
    label: 実行済み
    tone: green
    mark: ✓
  - key: thrown
    label: 例外
    tone: pink
    mark: 投
  items:
  - id: make
    label: ① Guard g を作る
    note: tryの中。後始末をデストラクタに任せる
  - id: thr
    label: ② throw runtime_error
    note: 通常の実行は中断
  - id: dtor
    label: ③ ~Guard() 実行
    note: スタック巻き戻しの途中
  - id: caught
    label: ④ catchで受け止める
    note: 例外の種類ごとに処理を分ける
  steps:
  - short: 開始
    run:
    - make
    state:
      make: done
    verdict: tryの中でGuardを作り、後始末をデストラクタに任せる
  - short: throw
    run:
    - thr
    state:
      thr: thrown
    verdict: throwで通常の実行が中断され、catchへ向けて巻き戻しが始まる
  - short: 巻き戻し
    run:
    - dtor
    state:
      dtor: done
    values:
      dtor: cleanup
    verdict: catchより先に~Guard()が呼ばれ、cleanupが出力される
  - short: catch
    run:
    - caught
    state:
      caught: done
    values:
      caught: 'caught: bad'
    verdict: 'その後でcatchに入り、caught: badが出力される'
  - short: 保証
    run:
    - dtor
    - caught
    callout:
      value: cleanup → caught
      label: 出力の順
    verdict: ○ 例外でも後始末が先に実行される。RAIIで保証される
  summary: 例外の巻き戻しではローカル変数のデストラクタが呼ばれる。RAIIと組み合わせると後始末が保証される。
tips:
  - デストラクタから例外を投げると、巻き戻し中は std::terminate で異常終了する。
  - catch は const 参照で受けると、コピーとオブジェクトの切り捨てを避けられる。
  - 通常の制御フローに例外を使わず、回復可能な失敗には戻り値や optional を検討する。
---

## 概要

例外(exception)は、異常を`throw`で投げ、対応する`catch`で受け止める仕組み。投げた地点から`catch`までの関数の実行が巻き戻され、その途中でローカル変数のデストラクタが呼ばれるため、RAIIと組み合わせると後始末が保証される。

## 基礎文法

```cpp
#include <iostream>
#include <stdexcept>

struct Guard {
    ~Guard() { std::cout << "cleanup\n"; }
};

int main() {
    try {
        Guard g;
        throw std::runtime_error("bad");
    } catch (const std::exception& e) {
        std::cout << "caught: " << e.what() << "\n";
    }
}
// 出力: cleanup / caught: bad の順
```

- `std::exception`を基底とする標準例外を使うのが慣習
- `catch`は具体的な型から順に書き、最後に基底型で受ける
- `catch (...)`は全ての例外を受け止めるが、内容は分からない

## つまずきやすい点

- デストラクタから例外が漏れると、巻き戻し中は`std::terminate`で異常終了する
- 例外を値で`catch`するとコピーと切り捨てが起きる。const参照で受ける
- 生ポインタで確保した資源は巻き戻しで解放されない。スマートポインタで持つ

## 実装例(コード)

```cpp
#include <memory>

auto p = std::make_unique<int>(42);
// 例外が起きても p のデストラクタで解放される
```
