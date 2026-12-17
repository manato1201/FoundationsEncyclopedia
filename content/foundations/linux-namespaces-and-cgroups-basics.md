---
name: Linux名前空間とcgroupの基礎
category: IT知識
subcategory: Linux・シェル操作
summary: 名前空間はプロセスから見える世界を分け、cgroupは使える資源の量を制限する。コンテナはこの2つと専用ルートファイルシステムの組み合わせ。
operationSteps:
  - label: 通常のプロセスとして起動する
    note: ホスト全体が見える状態
  - label: 名前空間を分けて見える範囲を絞る
    note: コンテナ内の最初のプロセスはPID 1に見える
  - label: ホスト側の他プロセスは見えなくなる
    note: プロセス一覧やネットワークが分離される
  - label: cgroupで資源の上限を設定する
    note: メモリやCPUの使用量に枠をはめる
  - label: 上限を超えると制限が効く
    note: メモリ超過では強制終了の対象になりうる
visual:
  kind: zones
  question: コンテナの中で、見えるものと使える量はどう決まる?
  legend:
    - { key: normal, label: 通常のプロセス, tone: blue, mark: 通 }
    - { key: isolated, label: 分離された視界, tone: violet, mark: 隔 }
    - { key: limited, label: 上限の管理下, tone: amber, mark: 枠 }
    - { key: over, label: 上限超過, tone: pink, mark: 超 }
  zones:
    - { id: host, label: ホストから見た世界, note: 全プロセスが見える }
    - { id: container, label: コンテナから見た世界, note: 名前空間で絞られた視界 }
    - { id: cgroup, label: cgroupの枠, note: 資源量の上限を管理 }
  items:
    - { id: app, label: アプリ }
    - { id: other, label: ホストの他プロセス }
    - { id: hostnet, label: ホストのネットワーク }
    - { id: net, label: 分離されたネットワーク }
    - { id: fs, label: 専用ルートFS }
    - { id: mem, label: メモリ使用量 }
    - { id: cpu, label: CPU使用量 }
    - { id: memlimit, label: メモリ上限 }
    - { id: cpulimit, label: CPU上限 }
  steps:
    - short: 通常起動
      place: { app: host, other: host, mem: host, cpu: host, hostnet: null, net: null, fs: null, memlimit: null, cpulimit: null }
      state: { app: normal, other: normal, mem: normal, cpu: normal }
      zoneFocus: [host]
      verdict: 通常のプロセスはホスト全体と同じ視界を持つ
    - short: 名前空間を分ける
      place: { app: container, net: container, fs: container }
      state: { app: isolated, net: isolated, fs: isolated }
      highlight: [app, net, fs]
      zoneFocus: [container]
      verdict: PID名前空間を分けると、その中の最初のプロセスがPID 1に見える
    - short: 他は見えない
      place: { hostnet: host }
      state: { hostnet: normal }
      highlight: [other, hostnet]
      zoneFocus: [host, container]
      verdict: ホストの他プロセスやネットワークは、コンテナ内の一覧には現れない
    - short: cgroupで上限
      place: { mem: cgroup, cpu: cgroup, memlimit: cgroup, cpulimit: cgroup }
      state: { mem: limited, cpu: limited, memlimit: limited, cpulimit: limited }
      highlight: [mem, cpu, memlimit, cpulimit]
      zoneFocus: [cgroup]
      verdict: cgroupへ所属させると、メモリやCPUの上限が適用される
    - short: 上限超過
      state: { mem: over }
      highlight: [mem, memlimit]
      zoneFocus: [cgroup]
      verdict: × メモリ上限を超えると、強制終了の対象になりうる
  summary: 名前空間が視界を分け、cgroupが量を制限する。その組み合わせがコンテナ。
tips:
  - コンテナはカーネルを共有するため、仮想マシンとは分離の強さが違う
  - メモリ上限で落ちる場合は、cgroupの制限値を確認する
  - 自分の所属は/proc/self/cgroupで確認できる
---

## 概要

Linuxの名前空間(namespaces)は、プロセスから見える資源の範囲を分ける仕組み。PID、ネットワーク、マウント、ホスト名(UTS)、IPC、ユーザーなど種類ごとに分かれており、組み合わせて使うことで、プロセスに「専用の世界」を見せられる。

cgroupは、プロセスの集団に対してCPU時間やメモリ量などの資源使用に上限や重み付けを設定する仕組み。コンテナは、名前空間による視界の分離、cgroupによる量の制限、専用のルートファイルシステムを組み合わせたもので、カーネル自体はホストと共有する。

## 仕組み

- PID名前空間を分けると、その中の最初のプロセスがPID 1に見え、外のプロセスは一覧に現れない。ネットワーク名前空間では、専用のネットワークインターフェースとルーティングを持つ
- マウント名前空間により、コンテナ内だけのファイルシステムの見え方を作れる。ユーザー名前空間では、内部のrootと外部の一般ユーザーを対応付けることもできる
- cgroup v2では、階層化されたグループごとに `memory.max` や `cpu.max` といったファイルで上限が管理される。メモリ上限を超えたグループでは、内部のプロセスが強制終了の対象になる
- コンテナランタイムやsystemdは、これらの仕組みを設定してプロセスを起動する役割を担う

## つまずきやすい点

- コンテナは仮想マシンではない。カーネルを共有するため、起動は速い反面、カーネルの脆弱性や設定の影響はホストと共有される。分離の強さの前提を取り違えない
- コンテナ内でメモリ不足によりプロセスが突然終了する場合、ホスト全体のメモリではなくcgroupの上限に達していることが多い。制限値と使用量の両方を確認する
- PID 1として動くプロセスには、子プロセスの後始末など通常と異なる責務がある。シグナルの扱いも含め、コンテナのエントリポイント設計で注意が要る

## 実装例(コード)

```bash
cat /proc/self/cgroup        # 自プロセスのcgroup所属
lsns | head                  # 存在する名前空間の一覧
readlink /proc/self/ns/pid   # 自分のPID名前空間の識別子
```

コンテナの内外でこれらを実行して比べると、視界と所属の違いを観察できる。

## まとめ

名前空間は「見える範囲」、cgroupは「使える量」を制御する。コンテナの挙動を理解する鍵は、この2つの設定がどうなっているかを確認することにある。
