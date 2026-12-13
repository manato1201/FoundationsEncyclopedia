---
name: VLANの基礎
category: IT知識
subcategory: ネットワーク
summary: 1台のスイッチを論理的に分割し、部署や用途ごとに別ネットワークとして扱う仕組み。
operationSteps:
  - label: ポートにVLANを割り当てる
    note: スイッチのポートごとに所属するVLAN IDを決める
  - label: 同じVLAN内だけで通信する
    note: ブロードキャストもVLANの範囲内に閉じる
  - label: トランクでスイッチ間を運ぶ
    note: タグ(VLAN ID)を付けて複数VLANを1本の線で運ぶ
  - label: VLAN間はルーターでつなぐ
    note: 越境通信はルーターやL3スイッチを経由させる
visual:
  kind: zones
  question: "同じスイッチにつないでも、なぜ届く範囲が分かれる?"
  arrows: false
  legend:
    - { key: "v10", label: "VLAN 10(営業)", tone: "blue", mark: "10" }
    - { key: "v20", label: "VLAN 20(開発)", tone: "green", mark: "20" }
    - { key: "bcast", label: "ブロードキャスト", tone: "amber", mark: "全" }
  zones:
    - { id: "z10", label: "VLAN 10", note: "営業のPC" }
    - { id: "z20", label: "VLAN 20", note: "開発のPC" }
  items:
    - { id: "a", label: "営業PC-A" }
    - { id: "b", label: "営業PC-B" }
    - { id: "c", label: "開発PC-C" }
    - { id: "d", label: "開発PC-D" }
  steps:
    - short: "VLAN割り当て"
      place: { a: "z10", b: "z10", c: "z20", d: "z20" }
      state: { a: "v10", b: "v10", c: "v20", d: "v20" }
      verdict: "物理的には1台でも、ポートごとのVLAN IDで論理的に2つの網に分かれる"
    - short: "範囲の分離"
      state: { a: "bcast" }
      highlight: ["a", "b"]
      zoneFocus: ["z10"]
      verdict: "営業PCのブロードキャストはVLAN 10内だけ。開発側には届かない"
    - short: "トランク"
      state: { a: "v10" }
      zoneFocus: ["z10", "z20"]
      verdict: "別のスイッチへは、タグ(VLAN ID)付きのトランクで複数VLANを1本で運ぶ(図は1台分)"
    - short: "越境はルーター経由"
      verdict: "○ VLAN間通信はルーター経由にし、許可する通信だけ通せる"
  summary: "ポートへのVLAN割り当てで1台を論理分割。越境はルーター経由で制御する。"
tips:
  - 会議室の来客用Wi-Fiを社内LANと分けるなど、用途の分離にVLANが使われる
  - トランクポートの許可VLAN設定漏れは、スイッチを跨いだ途端につながらない原因になる
  - VLANを分けてもIPアドレス帯を分けないと運用が混乱するので、設計はセットで行う
---

## 概要

VLAN(Virtual LAN)は、1台のスイッチを論理的に複数のネットワークへ分割する仕組み。ポートごとにVLAN ID(1〜4094)を割り当て、同じIDのポート同士だけが直接通信できる。部署の分離や来客用ネットワークの隔離に使われる。

## 仕組み

- アクセスポート: PC等をつなぐポート。所属するVLANは1つで、機器側はVLANを意識しない
- トランクポート: スイッチ同士をつなぐポート。フレームにVLAN IDのタグ(IEEE 802.1Q)を付けて、複数VLANを1本のケーブルで運ぶ
- ブロードキャストはVLAN内に閉じるため、無駄なトラフィックの範囲も絞れる
- VLAN間の通信にはルーターやL3スイッチが必要で、その経路でフィルタリングできる

## つまずきやすい点

- VLANを分けただけではセキュリティは完成しない。ルーター側で許可範囲を絞って初めて隔離になる
- トランクで許可するVLANの一覧設定を忘れると、隣のスイッチへそのVLANが届かない
- VLAN IDとIPアドレス帯の対応を決めずに増やすと、どの網が何用か分からなくなる
- 家庭用ルーターの「ゲストネットワーク」は、内部的にはVLAN等で分離している場合がある

## 実装例(コード)

LinuxでVLANインターフェースを作る例:

```bash
# eth0の上にVLAN 10のインターフェースを作る
sudo ip link add link eth0 name eth0.10 type vlan id 10
sudo ip addr add 192.168.10.2/24 dev eth0.10
sudo ip link set eth0.10 up

# 設定を確認する
ip -d link show eth0.10
```

スイッチ側のポート設定は機種ごとに異なるため、管理画面やCLIのマニュアルでVLAN割り当てとトランク許可を確認する。
