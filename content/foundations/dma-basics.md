---
name: DMA(ダイレクトメモリアクセス)の基礎
category: IT知識
subcategory: OS・アーキテクチャ
summary: デバイスとメモリの間のデータ転送を、CPUを介さずに専用機構へ任せる仕組み。CPUは転送の指示と完了通知だけを受け持つ。
operationSteps:
  - label: CPUが転送内容を設定する
    note: 転送先アドレスと長さをDMA機構へ伝える
  - label: DMA機構がデバイスへ読み出しを要求する
    note: CPUは別の仕事に移れる
  - label: データがデバイスから運ばれる
    note: CPUのレジスタを経由しない
  - label: メモリへ直接書き込まれる
    note: バス経由で主記憶へ届く
  - label: 完了が通知される(多くは割り込み)
    note: CPUは結果を受け取って後処理をする
visual:
  kind: sequence
  question: 大量のデータ転送で、CPUは何をしなくて済む?
  legend:
    - { key: setup, label: 設定・指示, tone: blue }
    - { key: transfer, label: データ転送, tone: green }
    - { key: irq, label: 完了通知, tone: amber }
  actors:
    - { id: cpu, label: CPU }
    - { id: dma, label: DMA機構 }
    - { id: device, label: デバイス }
    - { id: memory, label: メモリ }
  messages:
    - { id: m1, from: cpu, to: dma, label: 転送先と長さを設定, key: setup }
    - { id: m2, from: dma, to: device, label: 読み出し要求, key: setup }
    - { id: m3, from: device, to: dma, label: データ, key: transfer }
    - { id: m4, from: dma, to: memory, label: 直接書き込み, key: transfer }
    - { id: m5, from: dma, to: cpu, label: 完了割り込み, key: irq }
  steps:
    - send: [m1]
      verdict: CPUの仕事は最初に転送の指示を出すところまで
    - send: [m2]
      verdict: DMA機構がデバイスとのやり取りを引き受ける
    - send: [m3]
      state: { dma: transfer }
      verdict: データはCPUのレジスタを通らずに運ばれる
    - send: [m4]
      state: { memory: transfer }
      verdict: ○ 転送中もCPUは別の処理を進められる
    - send: [m5]
      state: { cpu: irq }
      verdict: 終わったら割り込みで知らされ、CPUが後処理をする
  summary: DMAは転送そのものを肩代わりし、CPUを設定と完了処理だけに解放する。
tips:
  - 転送量が小さい場合は、設定の手間の方が高くつくこともある
  - デバイスが触れるメモリ範囲はIOMMUで制限されることがある
  - 完了通知に割り込みを使えば、CPUは待ち続けなくてよい
---

## 概要

DMA(Direct Memory Access)は、ストレージやネットワークカードなどのデバイスと主記憶の間で、CPUを介さずにデータを転送する仕組み。CPUは転送先アドレスと長さを設定するだけで、実際のデータの移動はデバイス側や専用のDMA機構が担い、完了は多くの場合割り込みで通知される(ポーリングで確認する方式もある)。

対比される方式は、CPUが1ワードずつ読み書きして運ぶPIO(Programmed I/O)。大量転送ではCPUが運搬に張り付いてしまうため、高速なデバイスではDMAが前提になる。

## 仕組み

- ドライバは、転送に使うメモリ領域を確保し、そのアドレスと長さをデバイスへ伝える。連続した転送をまとめて指示するディスクリプタの列を使う方式も一般的
- デバイスはバスの主導権を持ってメモリへ直接読み書きする。仮想化環境やセキュリティの観点から、IOMMUがデバイスから見えるアドレス変換とアクセス範囲の制限を行う
- 転送先のメモリは、途中で解放されたり移動したりしないよう、カーネルが固定(ピン留め)して管理する
- キャッシュとの整合性はアーキテクチャにより扱いが異なり、ドライバ側で明示的な同期が必要な環境もある

## つまずきやすい点

- 「DMAならCPU負荷ゼロ」ではない。転送の準備、完了割り込みの処理、データの後処理はCPUの仕事として残る。小さな転送を細かく繰り返すと、設定と割り込みの回数が支配的になる
- デバイスがメモリへ直接書けるということは、設定を誤ると任意のメモリを壊しうるということでもある。IOMMUによる制限は、仮想マシンへデバイスを直接渡す場面などで重要になる
- ユーザープログラムが直接DMAを操作することは通常なく、ドライバとカーネルを介して使われる。利用者側からは「読み書きの待ち時間が減る」形で恩恵を受ける

## 実装例(コード)

この章はハードウェアとドライバの内部機構が主題のため、利用者側のコード例の代わりに観察方法を示す。

```bash
cat /proc/interrupts | head   # デバイスからの割り込み回数を確認できる
```

ストレージやネットワークの転送が増えたときに、対応する割り込み回数が増える様子から、転送と完了通知の関係を観察できる。ただし割り込み回数自体はDMA転送量を直接示すものではない。

## まとめ

DMAはデータの運搬をCPUから切り離す仕組みで、高速デバイスの前提技術。CPUは設定と完了処理に専念でき、転送中は別の仕事を進められる。
