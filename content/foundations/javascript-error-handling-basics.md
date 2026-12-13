---
name: 例外処理の基礎(JavaScript)
category: プログラミング言語
subcategory: JavaScript
summary: throwでErrorを投げ、try/catch/finallyで受け止めて後始末までを分けて書く仕組み。
operationSteps:
  - label: "異常を検出する"
    note: "Number('x')がNaNになることを確かめる"
  - label: "tryの中で呼んでthrowする"
    note: "TypeErrorを投げ、関数の残りは実行されない"
  - label: "catchで受け止める"
    note: "e.nameとe.messageで内容を読む"
  - label: "finallyが必ず動く"
    note: "成功でも失敗でも後始末を通る"
  - label: "処理を続けられる"
    note: "例外を境に、流れが分岐する"
visual:
  kind: graph
  directed: true
  question: throwされると、流れはどこへ分岐する?
  legend:
  - key: normal
    label: 通常の流れ
    tone: blue
    mark: →
  - key: thrown
    label: 例外
    tone: pink
    mark: 投
  - key: done
    label: 必ず通る
    tone: green
    mark: ✓
  nodes:
  - id: call
    label: tryで呼ぶ
    x: 12
    y: 50
  - id: detect
    label: NaNを検出
    x: 34
    y: 50
  - id: thr
    label: throw
    x: 56
    y: 22
  - id: ret
    label: return n
    x: 56
    y: 82
  - id: catch
    label: catch
    x: 78
    y: 22
  - id: fin
    label: finally
    x: 90
    y: 58
  - id: cont
    label: 続行
    x: 90
    y: 90
  edges:
  - from: call
    to: detect
  - from: detect
    to: thr
  - from: detect
    to: ret
  - from: thr
    to: catch
  - from: catch
    to: fin
  - from: fin
    to: cont
  steps:
  - short: 検出
    nodes:
      call: normal
      detect: normal
    edges:
      call>detect: normal
    focus:
    - detect
    notes:
      detect: Number('x') = NaN
    verdict: Number('x')はNaNになり、異常として検出される
  - short: throw
    nodes:
      thr: thrown
      ret: thrown
    edges:
      detect>thr: thrown
    focus:
    - thr
    - ret
    notes:
      ret: 実行されない
    verdict: TypeErrorをthrowするとreturnには進まず、外へ抜ける
  - short: catch
    nodes:
      catch: normal
    edges:
      thr>catch: normal
    focus:
    - catch
    notes:
      catch: TypeError not a number
    verdict: catchが受け止め、e.nameとe.messageで内容を表示する
  - short: finally
    nodes:
      fin: done
    edges:
      catch>fin: done
    focus:
    - fin
    notes:
      fin: done
    verdict: finallyは例外があっても必ず実行され、doneが表示される
  - short: 続行
    nodes:
      cont: done
    edges:
      fin>cont: done
    focus:
    - cont
    verdict: ○ 表示はTypeErrorの行、doneの順で、プログラムは止まらずに続く
  summary: throwで異常を知らせ、catchで受け止め、finallyで必ず後始末を通す。
tips:
  - 文字列でなくErrorオブジェクトをthrowすると、nameやスタックが残って追いやすい。
  - catchで握りつぶさず、処理できない例外は再throwして上位へ判断を渡す。
  - 非同期処理の例外はtry/catchだけでは捕まらないため、awaitと組み合わせて使う。
---

## 概要

例外は、処理が続けられない事態を呼び出し元へ知らせる仕組み。`throw` で投げられた値は最も近い `catch` まで伝わり、`finally` は成功・失敗・`return` のいずれでも最後に実行される。

## 基礎文法

```javascript
function parseAge(text) {
  const n = Number(text);
  if (Number.isNaN(n)) {
    throw new TypeError("not a number");
  }
  return n;
}
try {
  console.log(parseAge("x"));
} catch (e) {
  console.log(e.name, e.message); // TypeError not a number
} finally {
  console.log("done");            // done
}
```

- `e instanceof TypeError` のように、種類で分岐できる
- `catch` の引数は省略でき、`catch { ... }` と書ける
- 自前のエラーは `class MyError extends Error {}` で作れる

## つまずきやすい点

- 文字列や数値を `throw` することもできるが、`name` やスタックが残らないため追いにくい
- `catch` で何もしないと、失敗が静かに隠れて原因が分からなくなる
- `setTimeout` のような非同期コールバックの中で起きた例外は、外側の `try/catch` では捕まらない

## 実装例(コード)

```javascript
function divide(a, b) {
  if (b === 0) throw new RangeError("0では割れない");
  return a / b;
}
try {
  console.log(divide(10, 2)); // 5
  console.log(divide(10, 0));
} catch (e) {
  console.log(e.name, e.message); // RangeError 0では割れない
}
```
