---
name: "カーネルモードとユーザーモードの基礎"
category: IT知識
subcategory: "OS・アーキテクチャ"
summary: "CPUが持つ特権レベルの区別。通常のアプリは制限のあるユーザーモードで動き、ハードウェアやメモリ管理を直接触れるのはカーネルモードのOSだけ。"
operationSteps:
  - label: "アプリがユーザーモードで動く"
    note: "ディスクなどを直接触れない制限の中で動く"
  - label: "ファイル読み取りをシステムコールで依頼する"
    note: "この遷移でカーネルモードへ切り替わる"
  - label: "カーネルが権限を確認して読み取る"
    note: "権限と引数を検証してから処理する"
  - label: "結果を渡してユーザーモードへ戻る"
    note: "アプリの実行がそのまま続く"
visual:
  kind: zones
  question: "アプリがファイルを読むとき、処理はどこへ移る?"
  legend:
    - { key: user, label: "ユーザーモード", tone: blue, mark: "用" }
    - { key: kernel, label: "カーネルモード", tone: pink, mark: "核" }
    - { key: hw, label: "ハードウェア", tone: gray, mark: "機" }
  zones:
    - { id: userland, label: "ユーザー空間", note: "アプリの領域" }
    - { id: kernelland, label: "カーネル空間", note: "OSの領域・特権あり" }
    - { id: hardware, label: "ハードウェア", note: "ディスクなど" }
  items:
    - { id: app, label: "アプリ" }
    - { id: request, label: "読み取り要求" }
    - { id: check, label: "権限チェック" }
    - { id: buf, label: "カーネルのバッファ" }
    - { id: disk, label: "ディスク" }
    - { id: data, label: "ファイルのデータ" }
    - { id: result, label: "結果データ" }
  steps:
    - place: { app: userland, request: userland, check: null, buf: null, disk: hardware, data: hardware, result: null }
      state: { app: user, request: user, disk: hw, data: hw }
      zoneFocus: [userland]
      verdict: "アプリは制限のあるユーザーモードで動き、ディスクを直接触れない"
    - place: { request: kernelland, check: kernelland }
      state: { request: kernel, check: kernel }
      highlight: [request, check]
      zoneFocus: [kernelland]
      verdict: "システムコールで特権境界を越え、カーネルモードへ依頼が渡る"
    - place: { data: kernelland, buf: kernelland }
      state: { data: kernel, buf: kernel }
      highlight: [check, disk, data, buf]
      verdict: "カーネルが権限を確認し、ディスクからデータをバッファへ読み取る"
    - place: { result: userland, request: null, check: null }
      state: { result: user }
      highlight: [app, result]
      zoneFocus: [userland]
      verdict: "○ 結果をアプリへ渡し、ユーザーモードへ戻って実行が続く"
  summary: "アプリは直接ハードウェアを触れない。特権の要る操作は必ずカーネル経由になる。"
tips:
  - "アプリが暴走しても他のプロセスやOSを壊しにくいのは、この分離のおかげ"
  - "システムコールはモード遷移を伴うため、細かく繰り返すとコストになる"
  - "権限エラーは、カーネル側の確認で弾かれた結果として返ってくる"
---

## 概要

現代のCPUには特権レベルの区別があり、通常のアプリが動くユーザーモードと、OSのカーネルが動くカーネルモードに分かれる。ユーザーモードでは、ディスクやネットワーク装置への直接アクセス、他プロセスのメモリの読み書きなどは禁止され、試みると例外が発生してOSに止められる。

## 仕組み

- アプリは自分のメモリ空間の中でだけ自由に読み書きできる
- ファイル入出力やネットワーク通信など特権の要る操作は、システムコールでカーネルへ依頼する
- システムコールの実行時にCPUがカーネルモードへ遷移し、カーネルが権限や引数を検証してから処理する
- 処理が終わると結果を返し、ユーザーモードへ戻ってアプリの実行が続く

## つまずきやすい点

- 「管理者権限で実行」とカーネルモードは別物。管理者権限のアプリもユーザーモードで動き、カーネルへ依頼する形は変わらない
- システムコールは関数呼び出しより高コストで、1バイトずつ読み書きするような細かい呼び出しは遅くなる。まとめて読み書きするバッファリングが効く理由の1つ
- カーネルモードで動くコード(ドライバなど)のバグはOS全体を落としうるため、ユーザーモードのアプリより影響範囲が大きい

## 実装例(コード)

```c
#include <fcntl.h>
#include <unistd.h>

int main(void) {
    // open / read / close はいずれもシステムコールで、カーネルへ依頼する
    int fd = open("data.txt", O_RDONLY);
    if (fd < 0) return 1;
    char buf[4096];
    ssize_t n = read(fd, buf, sizeof(buf));
    close(fd);
    return n < 0 ? 1 : 0;
}
```

`read` のたびにモード遷移が起きるため、上のように4096バイト単位でまとめて読む形が基本になる。
