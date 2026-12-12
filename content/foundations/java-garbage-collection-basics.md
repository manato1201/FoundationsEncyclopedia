---
name: ガベージコレクションの基礎
category: プログラミング言語
subcategory: Java
summary: 到達不能になったオブジェクトを自動的に回収する仕組み。手動でのメモリ解放が不要になる代わりの設計上の注意点がある。
operationSteps:
  - label: "オブジェクトを生成する"
    note: "new で、ヒープにオブジェクトが作られる"
  - label: "参照されなくなる"
    note: "どの変数からも、たどれなくなる(到達不能)"
  - label: "GCが到達不能なものを見つける"
    note: "ルートから、たどれるオブジェクトを調べる"
  - label: "不要なメモリを回収する"
    note: "到達不能なオブジェクトの領域を、解放する"
  - label: "参照を持ち続けない"
    note: "不要な参照が残ると、回収されず、メモリリークの原因になる"
visual:
  kind: zones
  arrows: false
  question: 参照が切れたオブジェクトは、いつ消える?
  legend:
    - key: alive
      label: 参照されている
      tone: green
      mark: ○
    - key: dead
      label: 到達不能
      tone: pink
      mark: ×
    - key: old
      label: 長生き
      tone: violet
      mark: 古
    - key: leak
      label: 参照が残って回収されない
      tone: amber
      mark: 残
  zones:
    - id: root
      label: ルート(変数など)
      note: ここからたどれるかで決まる
    - id: young
      label: Young世代
      note: 新規オブジェクト。Minor GCが頻繁
    - id: old
      label: Old世代
      note: 生き延びた長寿命。GCは低頻度で重い
    - id: gone
      label: 回収済み
      note: メモリが解放された
  items:
    - id: v1
      label: 変数 a
    - id: o1
      label: 短命な弾
    - id: o2
      label: 設定オブジェクト
    - id: o3
      label: 消し忘れた参照先
  steps:
    - short: 生成
      place:
        v1: root
        o1: young
        o2: young
      state:
        v1: alive
        o1: alive
        o2: alive
      zoneFocus:
        - young
      verdict: newで作られたオブジェクトはYoung世代に置かれる
    - short: 到達不能
      place:
        o3: young
      state:
        o1: dead
        o3: leak
      highlight:
        - o1
      zoneFocus:
        - young
      verdict: 変数からたどれなくなった弾は到達不能になるが、即座には消えない
    - short: GCが調べる
      state:
        o2: old
      place:
        o2: old
      highlight:
        - v1
        - o2
      zoneFocus:
        - root
        - old
      verdict: ルートからたどれる設定オブジェクトは生き残り、GCを何度も生き延びるとOld世代へ移る
    - short: 回収
      place:
        o1: gone
      highlight:
        - o1
      zoneFocus:
        - gone
      verdict: ○ 到達不能な弾の領域が解放される。タイミングはGC任せ
    - short: 参照を残さない
      highlight:
        - o3
      zoneFocus:
        - young
      verdict: × 消し忘れた参照が残るオブジェクトは回収されず、メモリリークになる
  summary: GCはルートから到達不能なものをまとめて回収する。参照を持ち続けると回収されずリークになる。
tips:
  - ループ内で毎回オブジェクトを作る処理は、使い回しやプーリングで生成そのものを減らすとよい
  - キャッシュや静的コレクションに溜め続ける参照は、不要になった時点で明示的に外す
  - 応答の遅れが気になるときは、GCの一時停止を疑いG1やZGCなど方式の選択も含めて測る
---

## 概要

Javaのガベージコレクション(GC)は、プログラムからもう参照されなくなった(到達不能な)オブジェクトを自動的に検出し、そのメモリを解放する仕組み。C/C++のように明示的な`free`/`delete`を書く必要がない一方、GCの動作タイミングや挙動を理解していないとパフォーマンス問題の原因が見えにくくなる。

## 基礎文法

Javaのヒープは世代別に管理されることが多い(世代別GC):

- **Young世代**: 新しく生成されたオブジェクトが最初に置かれる領域。ほとんどのオブジェクトはすぐに不要になるという経験則に基づき、頻繁かつ高速にGCが行われる(Minor GC)
- **Old世代**: Young世代のGCを何度も生き延びた、寿命の長いオブジェクトが移動する領域。GCの頻度は低いが、1回のGCにかかる時間は長くなりやすい(Major/Full GC)

## つまずきやすい点

- 「参照が切れたら即座にメモリが解放される」わけではない。GCは一定のタイミングでまとめて到達可能性を再計算するため、解放にはタイムラグがある
- 短命なオブジェクトを大量に生成し続ける実装(ループの中で毎回新しいオブジェクトを作る等)は、Young世代のGC頻度を上げ、全体のスループットを下げる原因になりやすい。ゲームのようにフレームごとの安定性が重要な用途では、オブジェクトの使い回し(プーリング)で生成そのものを減らす対策が有効
- GCの一時停止(Stop-The-World)がアプリケーションの応答性に影響することがある。低遅延が求められる用途では、GCアルゴリズムの選択(G1、ZGC等)や設定のチューニングが必要になる場合がある

## 実装例(コード)

```java
// オブジェクトプールの簡易例: 生成コストとGC負荷を避けるため使い回す
class BulletPool {
    private final Deque<Bullet> pool = new ArrayDeque<>();

    Bullet rent() {
        return pool.isEmpty() ? new Bullet() : pool.pop();
    }

    void giveBack(Bullet bullet) {
        pool.push(bullet);
    }
}
```
