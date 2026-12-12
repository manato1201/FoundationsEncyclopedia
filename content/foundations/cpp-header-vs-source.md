---
name: ヘッダファイルとソースファイルの分離
category: プログラミング言語
subcategory: C++
summary: 宣言(.h)と実装(.cpp)を分けるC++の伝統的なファイル構成と、その意図。
operationSteps:
  - label: "宣言を.hファイルに書く"
    note: "関数やクラスの、使い方(宣言)を、ヘッダーに書く"
  - label: "実装を.cppファイルに書く"
    note: "処理の中身は、ソースファイルに書く"
  - label: "使う側がヘッダーをincludeする"
    note: "必要なファイルで、#include して宣言を読み込む"
  - label: "各.cppを別々にコンパイルする"
    note: "ソースファイルごとに、オブジェクトファイルを作る"
  - label: "リンクして1つにまとめる"
    note: "リンカーが、オブジェクトファイルをつないで、実行ファイルを作る"
visual:
  kind: zones
  question: Player.hをincludeすると、何がどこへ運ばれる?
  legend:
    - key: decl
      label: 宣言(使い方)
      tone: blue
      mark: 宣
    - key: impl
      label: 実装(中身)
      tone: green
      mark: 実
    - key: copy
      label: 貼り付けられた宣言
      tone: cyan
      mark: 貼
    - key: obj
      label: オブジェクトファイル
      tone: amber
      mark: o
    - key: exe
      label: 実行ファイル
      tone: violet
      mark: ▶
  zones:
    - id: header
      label: Player.h
      note: 宣言だけ
    - id: source
      label: Player.cpp
      note: 実装
    - id: user
      label: main.cpp
      note: 使う側
    - id: build
      label: ビルド成果物
      note: コンパイルとリンク
  items:
    - id: decl
      label: takeDamage宣言
    - id: impl
      label: hp_ -= amount
    - id: copy1
      label: 宣言のコピー
    - id: copy2
      label: 宣言のコピー
    - id: objP
      label: Player.o
    - id: objM
      label: main.o
    - id: exe
      label: game.exe
  steps:
    - short: 宣言を書く
      place:
        decl: header
      state:
        decl: decl
      zoneFocus:
        - header
      verdict: Player.hにはtakeDamage(int)の宣言とhp_だけ。中身は書かない
    - short: 実装を書く
      place:
        impl: source
        copy1: source
      state:
        impl: impl
        copy1: copy
      highlight:
        - impl
      zoneFocus:
        - source
      verdict: Player.cppがPlayer.hをincludeし、Player::takeDamageの中身を書く
    - short: includeする
      place:
        copy2: user
      state:
        copy2: copy
      highlight:
        - copy2
      zoneFocus:
        - user
      verdict: '#includeは宣言をその場に貼り付ける。main.cppは使い方だけ知ればよい'
    - short: 別々に変換
      place:
        objP: build
        objM: build
      state:
        objP: obj
        objM: obj
      highlight:
        - objP
        - objM
      zoneFocus:
        - build
      verdict: Player.cppとmain.cppは別々にコンパイルされ、.oが2つできる
    - short: リンク
      place:
        exe: build
        objP: null
        objM: null
      state:
        exe: exe
      highlight:
        - exe
      zoneFocus:
        - build
      verdict: ○ リンカーが.o同士をつなぎ、宣言と実装が結び付いて実行ファイルになる
  summary: 宣言は.h、実装は.cpp。includeは宣言の貼り付けで、各.cppを別々にコンパイルしてからリンクする。ガードで二重展開を防ぐ。
tips:
  - ヘッダには#pragma onceを最初に書き、同一ファイル内での二重展開による再定義エラーを防ぐとよい
  - 実装をヘッダに書くとincludeした各ファイルで重複コンパイルされ、変更時の再コンパイル範囲も広がるので、テンプレート等を除き宣言だけに留めるとよい
  - 循環依存になったら前方宣言で足りる箇所を探し、includeを減らすとよい
---

## 概要

C++では、クラスや関数の「宣言」をヘッダファイル(`.h`/`.hpp`)に、「実装」をソースファイル(`.cpp`)に分けて書くのが伝統的な構成。他のファイルから利用する側は、実装の詳細を知らなくてもヘッダをインクルードするだけで宣言(インターフェース)を参照できる。

## 基礎文法

```cpp
// Player.h(宣言)
class Player {
public:
    void takeDamage(int amount);
private:
    int hp_ = 100;
};

// Player.cpp(実装)
#include "Player.h"

void Player::takeDamage(int amount) {
    hp_ -= amount;
}
```

- `#include`は基本的に「ファイルの中身をその場に貼り付ける」プリプロセッサ命令。同じヘッダが複数箇所からインクルードされて二重定義エラーになるのを防ぐため、インクルードガード(`#ifndef`/`#define`または`#pragma once`)を使う

## つまずきやすい点

- ヘッダファイルに実装まで書いてしまうと、そのヘッダをインクルードした全ての`.cpp`ファイルで同じコードが重複コンパイルされ、ビルド時間が伸びる原因になる(テンプレートは例外的にヘッダに実装を書く必要がある、[テンプレートの基礎](/foundations/cpp-templates-basics)参照)
- インクルードガードを書き忘れると、同じヘッダが1つの翻訳単位に複数回展開され「クラスの再定義」エラーになる
- ヘッダ同士が互いをインクルードし合う循環依存が発生すると、コンパイルが通らなくなる。前方宣言(`class Player;`)で実体の詳細を必要としない箇所の依存を減らすのが定石

## 実装例(コード)

```cpp
#ifndef PLAYER_H
#define PLAYER_H

class Player { /* ... */ };

#endif // PLAYER_H
```
