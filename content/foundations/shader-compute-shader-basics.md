---
name: コンピュートシェーダーの基礎
category: プログラミング言語
subcategory: シェーダー言語
masteryBadge: advanced
summary: 描画パイプラインを介さず、GPUを汎用的な並列計算装置として使うためのシェーダーステージ。
operationSteps:
  - label: "計算用のバッファを用意する"
    note: "入出力のデータを、GPUのメモリへ置く"
  - label: "コンピュートシェーダーを書く"
    note: "1つのスレッドが行う処理を、書く"
  - label: "スレッドグループの数を決める"
    note: "並列に動かす、スレッドの数を決める"
  - label: "Dispatchで実行する"
    note: "GPUへ、計算を依頼する"
  - label: "結果を読み出す"
    note: "バッファの中の結果を、使う、または読み出す"
visual:
  kind: grid
  question: 64個のパーティクルに重力を足す計算は、どう並列に進む?
  legend:
    - key: buf
      label: バッファの要素
      tone: blue
      mark: ・
    - key: run
      label: スレッドが計算中
      tone: amber
      mark: 計
    - key: done
      label: 更新済み
      tone: green
      mark: ✓
  rows:
    - '0'
    - '1'
    - '2'
    - '3'
    - '4'
    - '5'
    - '6'
    - '7'
  cols:
    - '0'
    - '1'
    - '2'
    - '3'
    - '4'
    - '5'
    - '6'
    - '7'
  rowLabel: スレッド
  colLabel: Positions[64] を8×8に並べた図
  steps:
    - short: バッファ用意
      cells:
        0,0: buf
        0,1: buf
        0,2: buf
        0,3: buf
        0,4: buf
        0,5: buf
        0,6: buf
        0,7: buf
        1,0: buf
        1,1: buf
        1,2: buf
        1,3: buf
        1,4: buf
        1,5: buf
        1,6: buf
        1,7: buf
        2,0: buf
        2,1: buf
        2,2: buf
        2,3: buf
        2,4: buf
        2,5: buf
        2,6: buf
        2,7: buf
        3,0: buf
        3,1: buf
        3,2: buf
        3,3: buf
        3,4: buf
        3,5: buf
        3,6: buf
        3,7: buf
        4,0: buf
        4,1: buf
        4,2: buf
        4,3: buf
        4,4: buf
        4,5: buf
        4,6: buf
        4,7: buf
        5,0: buf
        5,1: buf
        5,2: buf
        5,3: buf
        5,4: buf
        5,5: buf
        5,6: buf
        5,7: buf
        6,0: buf
        6,1: buf
        6,2: buf
        6,3: buf
        6,4: buf
        6,5: buf
        6,6: buf
        6,7: buf
        7,0: buf
        7,1: buf
        7,2: buf
        7,3: buf
        7,4: buf
        7,5: buf
        7,6: buf
        7,7: buf
      values:
        0,0: y=10
        0,1: y=10
        7,7: y=10
      callout:
        value: 64 要素
      verdict: 入出力のPositions[64]をGPUメモリへ置く
    - short: シェーダーを書く
      cells:
        0,0: run
      values:
        0,0: id.x=0
      focus:
        - 0,0
      verdict: 書くのは1スレッド分の処理。id.xで自分の要素を知る
    - short: グループ数を決める
      focus:
        - 0,0
        - 0,1
        - 0,2
        - 0,3
        - 0,4
        - 0,5
        - 0,6
        - 0,7
      callout:
        value: 64 スレッド
      verdict: '[numthreads(64,1,1)]で1グループ64スレッドと決める'
    - short: Dispatch
      cells:
        0,0: done
        0,1: done
        0,2: done
        0,3: done
        0,4: done
        0,5: done
        0,6: done
        0,7: done
        1,0: done
        1,1: done
        1,2: done
        1,3: done
        1,4: done
        1,5: done
        1,6: done
        1,7: done
        2,0: done
        2,1: done
        2,2: done
        2,3: done
        2,4: done
        2,5: done
        2,6: done
        2,7: done
        3,0: done
        3,1: done
        3,2: done
        3,3: done
        3,4: done
        3,5: done
        3,6: done
        3,7: done
        4,0: done
        4,1: done
        4,2: done
        4,3: done
        4,4: done
        4,5: done
        4,6: done
        4,7: done
        5,0: done
        5,1: done
        5,2: done
        5,3: done
        5,4: done
        5,5: done
        5,6: done
        5,7: done
        6,0: done
        6,1: done
        6,2: done
        6,3: done
        6,4: done
        6,5: done
        6,6: done
        6,7: done
        7,0: done
        7,1: done
        7,2: done
        7,3: done
        7,4: done
        7,5: done
        7,6: done
        7,7: done
      values:
        0,0: y−9.8Δt
        0,1: y−9.8Δt
        7,7: y−9.8Δt
      callout:
        value: 64 並列
      verdict: ○ Dispatchで64要素が同時に更新される。1つずつ回さない
    - short: 結果を使う
      focus:
        - 0,0
        - 7,7
      verdict: 結果はGPU側でそのまま描画に使うと速い。CPUへ読み戻すと同期で重くなる
  summary: バッファを用意し、1スレッド分の処理を書き、Dispatchで全要素を並列に更新する。
tips:
  - numthreadsは32や64の倍数にすると、ハードウェアの都合で無駄なスレッドが出にくい
  - 結果の読み戻しは同期で重くなりやすいので、本当に必要か設計段階で確かめる
  - 同じ場所へ複数スレッドが書くときは、アトミック操作か書き込み先の分離で競合を避ける
---

## 概要

コンピュートシェーダーは、頂点シェーダー・フラグメントシェーダーのような描画パイプラインの一部ではなく、GPUの並列計算能力を任意の計算に使うための独立したシェーダーステージ。パーティクルシミュレーション、ポストエフェクト、地形生成のような「大量のデータに同じ計算を並列に適用したい」処理に向く。

## 基礎文法

```hlsl
// HLSLでのコンピュートシェーダーの例
RWStructuredBuffer<float3> Positions; // 読み書き可能なバッファ

[numthreads(64, 1, 1)] // 1グループあたり64スレッド
void CSMain(uint3 id : SV_DispatchThreadID) {
    Positions[id.x] += float3(0, -9.8, 0) * _DeltaTime; // 各要素を並列に更新
}
```

```csharp
// C#側(Unity)からのディスパッチ例
computeShader.SetBuffer(kernel, "Positions", positionsBuffer);
computeShader.Dispatch(kernel, particleCount / 64, 1, 1);
```

## つまずきやすい点

- `[numthreads(x, y, z)]`で指定するスレッドグループのサイズは、GPUのハードウェア特性(ワープ/ウェーブサイズ)に合わせて64や32の倍数にするのが一般的。適当な値にすると一部のスレッドが無駄になる
- CPU側からGPUのバッファへ結果を読み戻す(`GetData`等)処理は、GPUの計算完了を待つ同期処理になりやすく、フレームレートに直結する重い操作になりがち。読み戻しが本当に必要かどうかを設計段階で見極める必要がある
- 通常の描画シェーダーと異なり、コンピュートシェーダーは「同じデータへの複数スレッドからの同時書き込み」が起きうる。競合を避けるにはアトミック操作や、書き込み先を分離する設計が必要になる

## 実装例(コード)

```hlsl
// アトミック加算で複数スレッドからの同時書き込みを安全に行う例
RWStructuredBuffer<int> Counter;

[numthreads(64, 1, 1)]
void CSMain(uint3 id : SV_DispatchThreadID) {
    InterlockedAdd(Counter[0], 1);
}
```
