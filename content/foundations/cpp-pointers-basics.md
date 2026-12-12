---
name: ポインタの基礎
category: プログラミング言語
subcategory: C++
masteryBadge: advanced
summary: メモリ上のアドレスを直接扱う、C++の中核かつ最も難所とされる機能。値の受け渡しの柔軟性と危険性を併せ持つ。
operationSteps:
  - label: 変数のアドレスを知る
    note: 値はメモリ上の場所に置かれている
  - label: ポインタにアドレスを入れる
    note: int* p = arr で先頭要素を指す
  - label: 逆参照で値を読む
    note: '*p で指し先の値を取り出す'
  - label: ポインタ演算で進む
    note: p + 1 は型1個分先。intならsizeof(int)バイト(一般的な環境では4バイト)先
  - label: nullptrで安全を守る
    note: 初期化し、解放後は使わない
visual:
  kind: grid
  question: p + 1 は、メモリのどこを指す?
  legend:
    - key: elem
      label: 配列の要素
      tone: blue
      mark: 値
    - key: pointed
      label: pが指している
      tone: green
      mark: →
    - key: danger
      label: 解放済み・範囲外
      tone: pink
      mark: ×
  rows:
    - pの指し先
    - arr
  cols:
    - arr[0]
    - arr[1]
    - arr[2]
    - 範囲外
  rowLabel: ''
  colLabel: メモリ(左から右へアドレスが増える)
  steps:
    - short: アドレス
      cells:
        1,0: elem
        1,1: elem
        1,2: elem
      values:
        1,0: '10'
        1,1: '20'
        1,2: '30'
      focus:
        - 1,0
      verdict: arr = {10, 20, 30} はメモリに並ぶ。各要素にはアドレスがある
    - short: 格納する
      cells:
        0,0: pointed
        1,0: pointed
      values:
        0,0: p→
      focus:
        - 0,0
        - 1,0
      verdict: int* p = arr で、pには先頭要素arr[0]のアドレスが入る
    - short: 逆参照
      focus:
        - 1,0
      callout:
        value: '*p = 10'
        label: 指し先の値
      verdict: ○ *pはアドレスの先にある値10を取り出す
    - short: p + 1
      cells:
        0,0: elem
        1,0: elem
        0,1: pointed
        1,1: pointed
      values:
        0,0: ''
        0,1: p+1→
      focus:
        - 0,1
        - 1,1
      callout:
        value: '*(p+1) = 20'
        label: int1個分=sizeof(int)バイト(一般に4)先
      verdict: p+1は1バイトでなくint1個分進み、arr[1]の20を指す
    - short: 安全を守る
      cells:
        0,1: elem
        1,1: elem
        1,3: danger
      values:
        0,1: ''
        1,3: 触らない
      focus:
        - 1,3
      callout:
        value: p = nullptr
        label: 無効を表す
      verdict: × 解放済みや範囲外を指すポインタの逆参照は危険。nullptr初期化・解放後のnullptr代入で『無効』を表せるが、ダングリングは判定できない
  summary: ポインタはアドレスを持つ変数。*で値を読み、+1は型1個分進む。野良ポインタとダングリングポインタが主な事故原因。
tips:
  - ポインタは宣言時にnullptrで初期化し、nullptrかどうかで無効を確かめるとよい
  - deleteしたらポインタにもnullptrを入れ、その変数で解放済みを触る事故を防ぐとよい
  - p+1の進み幅は型で決まるので、int*とdouble*で違うことを意識するとよい
---

## 概要

ポインタは、変数の値そのものではなく、その変数が格納されているメモリ上の「アドレス」を保持する変数。[C#のunsafeポインタ](/foundations/csharp-pointers-basics)や[Goのポインタ](/foundations/go-pointers-basics)と異なり、C++のポインタはアドレスに対する加減算(ポインタ演算)まで許可されており、[配列の基礎](/foundations/cpp-arrays-basics)で触れた「配列名はポインタとして扱われる」という性質とも密接に結びついている。

## つまずきやすい点

- 初期化していないポインタ(「野良ポインタ」)を逆参照すると、どこを指しているか分からないメモリ領域にアクセスしてしまい、クラッシュや不正な動作を引き起こす。ポインタは宣言時に`nullptr`で初期化し、`nullptr`かどうかで無効を確認する習慣が重要(ただしダングリングポインタは`nullptr`との比較では判定できない)
- ポインタが指していたメモリが`delete`等で解放された後も、そのポインタ自体は古いアドレスを保持し続ける(ダングリングポインタ)。解放後にそのポインタを使ってしまう「解放済みメモリの使用」は、C++で最も多いバグの原因の1つ
- ポインタ演算(`p + 1`)は「1バイト先」ではなく「指している型1個分先」を意味する。`int*`なら`sizeof(int)`バイト(一般的な環境では4バイト)、`double*`なら`sizeof(double)`バイト(一般に8バイト)進む、という型依存の挙動を理解していないと、意図しないメモリ位置を指してしまう

## 実装例(コード)

```cpp
int arr[3] = {10, 20, 30};
int* p = arr;       // 配列名は先頭要素へのポインタとして扱われる
std::cout << *p << std::endl;     // 10
std::cout << *(p + 1) << std::endl; // 20 (次の要素、+1は「int1個分」進む)
```
