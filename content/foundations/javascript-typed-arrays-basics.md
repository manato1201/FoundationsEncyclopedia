---
name: TypedArrayとArrayBufferの基礎
category: プログラミング言語
subcategory: JavaScript
summary: "バイト列を型付きの数値配列として読み書きする仕組み。整数型では範囲外の値が折り返す。"
operationSteps:
  - label: "Uint8Arrayを作る"
    note: "各要素は0〜255の1バイトで、初期値は0"
  - label: "範囲内の値を入れる"
    note: "200はそのまま入る"
  - label: "256を入れると0に折り返す"
    note: "範囲を超えた分は切り捨てられる"
  - label: "-1を入れると255になる"
    note: "符号なしとして解釈し直される"
  - label: "共有と複製を区別する"
    note: "subarrayは共有、sliceは複製"
visual:
  kind: bars
  question: "Uint8Arrayに256や-1を入れると、値はどうなる?"
  max: 255
  unit: ""
  scaleLabel: "要素の値(0〜255)"
  legend:
    - { key: wrapped, label: "折り返した", tone: amber, mark: "折" }
    - { key: copied, label: "複製しても元は不変", tone: green, mark: "複" }
  bars:
    - { id: b0, label: "bytes[0]" }
    - { id: b1, label: "bytes[1]" }
    - { id: b2, label: "bytes[2]" }
  steps:
    - values: { b0: 0, b1: 0, b2: 0 }
      labels: { b0: "0", b1: "0", b2: "0" }
      verdict: "new Uint8Array(3)は0で初期化された3要素"
    - values: { b0: 200 }
      labels: { b0: "200" }
      focus: [b0]
      verdict: "bytes[0] = 200は範囲内なのでそのまま入る"
    - values: { b1: 0 }
      labels: { b1: "256 → 0" }
      state: { b1: wrapped }
      focus: [b1]
      verdict: "bytes[1] = 256は範囲を超え、0に折り返す"
    - values: { b2: 255 }
      labels: { b2: "-1 → 255" }
      state: { b2: wrapped }
      focus: [b2]
      verdict: "bytes[2] = -1は符号なしとして255になる"
    - labels: { b0: "200", b1: "0", b2: "255" }
      state: { b0: copied }
      focus: [b0, b1, b2]
      verdict: "○ sliceは複製なので書き換えても元は不変。subarrayは同じ領域を共有する"
  summary: "整数型の要素は型の範囲に収まるよう折り返し、共有か複製かはメソッドで決まる。"
tips:
  - "整数型(Uint8ClampedArrayを除く)の範囲外代入は折り返す。範囲チェックは入れる前に行う。"
  - "subarrayは元の領域を共有しsliceは複製する。書き換えの影響範囲を先に確かめる。"
  - "バイト順が関わる読み書きはDataViewでエンディアンを明示し、環境任せにしない。"
---

## 概要

`ArrayBuffer`は原則固定長(サイズ変更可能なものもある)のバイト列そのもので、`Uint8Array`などのTypedArrayは、その領域を「決まった型の数値の並び」として読み書きする見方(view)。画像・音声・通信データなど、バイト単位のデータを扱う場面で使う。通常の配列と違い、要素の型と範囲が固定されている。整数型(`Uint8ClampedArray`を除く)では範囲外の代入が折り返し、浮動小数点型では丸めや`Infinity`になる。

## 基礎文法

```javascript
const bytes = new Uint8Array(3);
bytes[0] = 200;
bytes[1] = 256; // 範囲外は折り返して0
bytes[2] = -1;  // 符号なしとして255
console.log([...bytes], bytes.byteLength); // [200, 0, 255] 3
console.log(Float64Array.BYTES_PER_ELEMENT); // 8
```

- 型は`Int8Array`・`Uint16Array`・`Float32Array`などがあり、要素1つ分のバイト数が決まっている
- `byteLength`は領域全体のバイト数、`length`は要素数
- `DataView`は、位置と型とバイト順(エンディアン)を指定して読み書きする見方

## 実装例(コード)

```javascript
const buf = new ArrayBuffer(4);
const view = new DataView(buf);
view.setUint16(0, 0x1234, false); // falseはビッグエンディアン
console.log([...new Uint8Array(buf)]);        // [18, 52, 0, 0]
console.log(view.getUint16(0, false));        // 4660
console.log(view.getUint16(0, true));         // 13330(読み方で値が変わる)

const arr = new Uint8Array([1, 2, 3, 4]);
const sub = arr.subarray(1, 3);
sub[0] = 99;
console.log([...arr]); // [1, 99, 3, 4](subarrayは共有)
const copy = arr.slice(1, 3);
copy[0] = 7;
console.log([...arr]); // [1, 99, 3, 4](sliceは複製なので不変)
```

## よくある誤解

- 範囲外の代入は例外にならない。`Uint8Array`に256を入れると0、-1を入れると255に折り返す。範囲チェックは自分で行う
- `subarray`は複製ではなく、同じ領域への別の見方。書き換えると元の配列にも影響する。複製が要るなら`slice`
- 同じバイト列でも、型やバイト順の読み方で値が変わる。外部データを読むときは形式の指定に合わせる

## まとめ

TypedArrayはバイト列への型付きの見方で、Uint8ClampedArrayを除く整数型の要素は型の範囲に折り返す。共有(`subarray`)と複製(`slice`)、バイト順(`DataView`)を明示することが、バイト列処理の基本になる。
