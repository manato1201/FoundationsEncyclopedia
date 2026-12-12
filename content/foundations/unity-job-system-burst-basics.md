---
name: Job SystemとBurstの基礎(Unity)
category: ツール別
subcategory: Unity
summary: 処理を小さな仕事(Job)に分けて複数のコアで並列に動かし、Burstで高速な機械語にする。
operationSteps:
  - label: 並列にできる処理を見つける
    note: たくさんの要素に、同じ計算をする処理が向いている
  - label: データをNativeArrayに入れる
    note: Jobが扱うデータは、管理対象のオブジェクトではなく、NativeArrayなどの専用の入れ物に入れる
  - label: Jobを定義する
    note: 構造体(IJob・IJobParallelForなど)に、処理を書く
  - label: Jobを予約して実行する
    note: IJobParallelForをScheduleすると、要素を分担して複数のワーカースレッドで並列に実行される(IJob単体は1スレッド)
  - label: 完了を待って結果を使う
    note: Completeで完了を待ってから、結果を読む。使い終わったNativeArrayは解放する
visual:
  kind: compare
  question: 要素16個の計算は、1つのコアと複数コアでどう進む?
  columns:
    - id: single
      label: メインスレッド
      tag: 1 CORE
      tone: amber
      units:
        count: 16
        cols: 4
        label: 要素(1つずつ処理)
    - id: job
      label: Job+Burst
      tag: PARALLEL
      tone: cyan
      units:
        count: 16
        cols: 4
        label: 要素(分担して処理)
  steps:
    - short: 向く処理
      cells:
        single:
          lit: 4
          order: row
          text: 同じ計算を順に実行
        job:
          lit: 0
          order: all
          text: まだ使っていない
      verdict: たくさんの要素に同じ計算をする処理が、並列化に向いている
    - short: データを入れる
      cells:
        single:
          lit: 8
          order: row
          text: 通常の配列やクラス
        job:
          lit: 0
          order: row
          text: NativeArrayに入れる
          note: 専用の入れ物
      verdict: Jobへ渡すデータはNativeArrayなど専用の入れ物に入れる
    - short: Jobを定義
      cells:
        single:
          lit: 12
          order: row
          text: for文で回す
        job:
          lit: 0
          order: row
          text: IJobParallelForのExecute
          note: 要素ごとに呼ばれる
      verdict: 処理は構造体に書く。Burstを使うなら値型中心の書き方になる
    - short: 予約して実行
      cells:
        single:
          lit: 16
          order: row
          mark: fair
          text: 16個を1人で終える
        job:
          lit: 16
          order: all
          mark: good
          text: 複数コアで分担
          note: Burstが高速な機械語へ
      verdict: ○ IJobParallelForをScheduleで予約すると、ワーカースレッドが分担して並列に実行する
    - short: 完了を待つ
      cells:
        single:
          lit: 16
          order: all
          text: 結果はその場で使える
        job:
          lit: 16
          order: all
          mark: good
          text: Complete後に読む
          note: NativeArrayはDispose
      verdict: △ Completeで待ってから結果を読む。解放し忘れはメモリリークになる
  summary: 分担できる計算を複数コアへ配り、Burstで機械語を速くする。軽い処理では段取りの方が重くなる。
tips:
  - NativeArrayは使い終わったらDisposeまで対にして書き、解放し忘れを防ぐとよい
  - 処理が軽いときはJob化の段取りが勝つので、測ってから並列化するか決めるとよい
  - Burstを使うJobでは、クラスや文字列など管理対象の型が使える範囲を確かめる
---

## 概要

**C# Job System**は、処理を**Job**という小さな単位に分けて、複数のCPUコアで並列に実行する仕組み。**Burst**は、Jobのコードを高速な機械語に変換するコンパイラ。多くの要素に同じ計算をする処理で、大きな高速化が期待できる。

## 基礎文法

| 要素                | 役割                              |
| ------------------- | --------------------------------- |
| Job                 | 並列に実行する処理の単位(構造体)  |
| NativeArray         | Jobと受け渡すための、専用の配列   |
| Schedule / Complete | Jobの予約と、完了待ち             |
| Burst               | Jobを高速な機械語にコンパイルする |

## つまずきやすい点

- Jobの中では、通常のクラスや文字列などの管理対象の型は、使える範囲が限られる(特にBurstを使うとき)。値型のデータで扱う
- NativeArrayは、使い終わったら自分で解放する(`Dispose`)。解放し忘れると、メモリリークになる
- 処理が軽いときは、Jobにするオーバーヘッドのほうが大きく、かえって遅くなる。重い処理だけに使う

## 実装例(コード)

```csharp
using Unity.Burst;
using Unity.Collections;
using Unity.Jobs;

[BurstCompile]
public struct DoubleJob : IJobParallelFor
{
    public NativeArray<float> values;

    public void Execute(int index)
    {
        values[index] *= 2f;  // 要素ごとに並列に実行される
    }
}
```
