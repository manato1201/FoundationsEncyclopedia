---
name: 動的リンクと共有ライブラリの基礎
category: IT知識
subcategory: OS・アーキテクチャ
summary: ライブラリを実行ファイルへ埋め込まず、起動時に共有ライブラリ(.so)を読み込んで結びつける方式。複数プロセスで実体を共有できる。
operationSteps:
  - label: カーネルが動的ローダーを起動する
    note: 実行ファイルに記録されたインタプリタが呼ばれる
  - label: 依存する共有ライブラリを読み込む
    note: 必要な.soをメモリへ対応付ける
  - label: シンボルのアドレスを解決する
    note: 関数名と実体の対応を結びつける
  - label: プログラムがライブラリ関数を呼ぶ
    note: 解決済みのアドレスへ飛ぶ(遅延束縛では初回呼び出し時に解決される)
  - label: 結果を受け取って処理を続ける
    note: ライブラリの実体は他プロセスと共有されうる
visual:
  kind: sequence
  question: 起動したプログラムは、ライブラリ関数をどう見つける?
  legend:
    - { key: load, label: 読み込み, tone: blue }
    - { key: resolve, label: アドレス解決, tone: violet }
    - { key: call, label: 呼び出し, tone: green }
  actors:
    - { id: kernel, label: カーネル }
    - { id: loader, label: 動的ローダー }
    - { id: lib, label: 共有ライブラリ }
    - { id: app, label: プログラム }
  messages:
    - { id: m1, from: kernel, to: loader, label: ローダーを起動, key: load }
    - { id: m2, from: loader, to: lib, label: .soを対応付け, key: load }
    - { id: m3, from: loader, to: app, label: シンボル解決, key: resolve }
    - { id: m4, from: app, to: lib, label: greet()を呼ぶ, key: call }
    - { id: m5, from: lib, to: app, label: helloを返す, key: call }
  steps:
    - send: [m1]
      verdict: 実行ファイルには、まず動的ローダーを呼ぶ指示が記録されている
    - send: [m2]
      state: { lib: load }
      verdict: 依存する.soが探され、仮想空間へ対応付けられる
    - send: [m3]
      state: { app: resolve }
      verdict: 関数名が実際のアドレスへ結びつけられる
    - send: [m4]
      state: { app: call }
      verdict: ○ 呼び出しは解決済みのアドレスへ飛ぶ(遅延束縛が有効な関数は初回呼び出し時に解決される)
    - send: [m5]
      state: { lib: call }
      verdict: ライブラリのコード部分は、他プロセスと物理ページを共有できる
  summary: 動的リンクは起動時にライブラリを結びつけ、共有と差し替えを可能にする。
tips:
  - 依存関係はlddコマンドで、実際に読まれる.soまで確認できる(信頼できない実行ファイルへの使用には注意)
  - ライブラリの差し替えは、再リンクなしに次回起動する利用者へ効く(実行中のプロセスは再起動まで旧版を使い続ける)
  - 実行時に見つからない.soは、起動直後のエラーとして現れる
---

## 概要

動的リンクは、ライブラリのコードを実行ファイルへ埋め込まず、プログラムの起動時に共有ライブラリ(Linuxでは `.so` ファイル)を読み込んで結びつける方式。結びつけを行うのが動的ローダーで、Linuxでは `ld-linux` などが担う。

対比される静的リンクは、ビルド時にライブラリを取り込む方式。単体で完結する代わりに、実行ファイルが大きくなり、ライブラリの修正を取り込むには再ビルドが要る。

## 仕組み

- 実行ファイルには、必要なライブラリ名と、使うシンボル(関数や変数)の一覧が記録されている。ローダーは探索パスから `.so` を見つけ、メモリへ対応付けてアドレスを解決する
- ライブラリのコード部分は読み取り専用として対応付けられるため、同じライブラリを使う複数プロセスで物理ページを共有できる
- 関数呼び出しの解決を、実際に初めて呼ぶ時点まで遅らせる遅延束縛という仕組みも使われる
- 実行中にライブラリを読み込む `dlopen` は、プラグイン機構の土台になっている

## つまずきやすい点

- 「共有ライブラリが見つからない」「必要なバージョンがない」という起動時エラーは、ビルドした環境と実行環境の差で起きる。`ldd` で実際に解決されるパスを確認するのが切り分けの第一歩
- ライブラリを差し替えれば利用側の再ビルドなしに、次回起動時から修正が効く反面、互換性を壊す更新は全利用者に影響する。バージョン付きのファイル名やSONAMEはこの管理のための仕組み
- 探索パスを環境変数で変える方法は便利だが、意図しないライブラリを読ませる危険もある。配布物ではrpath等の明示的な指定が使われる

## 実装例(コード)

```c
// greet.c
const char *greet(void) { return "hello"; }
```

```bash
gcc -shared -fPIC -o libgreet.so greet.c
gcc main.c -L. -lgreet -Wl,-rpath,'$ORIGIN' -o app
./app        # hello
ldd ./app    # libgreet.so がどこから読まれるか表示される
```

`main.c` は `greet` を宣言して呼ぶだけのプログラムで、実体は起動時に `libgreet.so` から結びつけられる。

## まとめ

動的リンクは、ライブラリの共有と差し替えを可能にする代わりに、実行環境への依存を持ち込む。依存関係は `ldd` で確認し、配布時は対象環境で解決できるかを確かめる。
