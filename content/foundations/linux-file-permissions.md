---
name: Linuxファイルパーミッションの基礎
category: IT知識
subcategory: Linux・シェル操作
masteryBadge: review
summary: 所有者・グループ・その他という3つの主体に対する、読み取り・書き込み・実行の権限設定の仕組み。
operationSteps:
  - label: 現在の権限を確認する
    menuPath: "ls -l"
  - label: 必要な権限を判断する
    note: 所有者・グループ・その他ごとに、何ができるべきかを見極める
  - label: chmodで権限を設定する
    menuPath: "chmod 750 script.sh"
  - label: 意図した権限になっているか再確認する
    note: "777のような過剰な権限を避け、最小限に留める"
visual:
  colLabel: 権限
  cols:
    - r 読む(4)
    - w 書く(2)
    - x 実行(1)
    - 合計
  initial:
    - - r
      - w
      - x
      - '7'
    - - r
      - '-'
      - x
      - '5'
    - - r
      - '-'
      - '-'
      - '4'
  kind: grid
  legend:
    - key: allow
      label: 許可
      mark: ○
      tone: green
    - key: deny
      label: 不許可
      mark: −
      tone: gray
    - key: focuscell
      label: いま見ている権限
      mark: 見
      tone: amber
  question: chmod 750 は、誰に何を許す設定になる?
  rowLabel: 主体
  rows:
    - 所有者 alice
    - グループ staff
    - その他
  steps:
    - callout:
        label: '-rwxr-xr-- の数値'
        value: '754'
      cells:
        0,0: allow
        0,1: allow
        0,2: allow
        1,0: allow
        1,1: deny
        1,2: allow
        2,0: allow
        2,1: deny
        2,2: deny
      short: 現状確認
      verdict: ls -l で -rwxr-xr-- と出る。所有者7・グループ5・その他4
    - cells:
        2,0: focuscell
      focus:
        - 2,0
      short: 必要権限
      verdict: △ その他の読み取り(4)は本当に要るか。最小限に絞る判断をする
    - callout:
        label: rwx / r-x / ---
        value: '750'
      cells:
        2,0: deny
      focus:
        - 2,3
      short: chmod 750
      values:
        2,0: '-'
        2,3: '0'
      verdict: ○ chmod 750 でその他は無権限に。所有者とグループだけが使える
    - cells:
        0,3: allow
        1,3: allow
        2,3: deny
      focus:
        - 0,3
        - 1,3
        - 2,3
      short: 再確認
      verdict: ○ 777 のような過剰付与を避け、必要な主体にだけ権限が残った
  summary: 権限は所有者・グループ・その他の3主体に、r=4・w=2・x=1 の合計で設定する。750 は所有者すべて、グループは読みと実行、その他はなし。
tips:
  - 動かないときは 777 にせず、どの主体のどの権限が足りないかを ls -l で確かめるとよい
  - ディレクトリに入れないときは、読み取りより先に x 権限の有無を疑うとよい
  - 所有者を変えてもrwxは通常変わらないがsetuid等は落ちうるので、chown後はls -lで確かめる
---

## 概要

Linuxのファイルパーミッションは、各ファイル・ディレクトリに対して「誰が」「何をできるか」を細かく制御する仕組み。「所有者(owner)」「グループ(group)」「その他(other)」という3つの主体それぞれに、読み取り(r)・書き込み(w)・実行(x)の権限を個別に設定できる。

## 基礎文法

```bash
ls -l script.sh
# -rwxr-xr-- 1 alice staff 1234 Aug 19 10:00 script.sh
#  所有者(rwx) グループ(r-x) その他(r--)

chmod 750 script.sh   # 所有者:rwx(7)、グループ:r-x(5)、その他:なし(0)
chmod u+x script.sh   # 所有者に実行権限を追加
```

- r(読み取り)=4、w(書き込み)=2、x(実行)=1。これらを足し合わせた数字(例: 7=4+2+1)で表現するのが`chmod`の数値表記

## つまずきやすい点

- ディレクトリに対する`x`(実行)権限は、「そのディレクトリの中に入れるか(cdできるか)」を意味する。ファイルの`x`(実行できるか)とは異なる意味を持つため、「読み取り権限があるのにディレクトリの中を見れない」という状況は、`x`権限の欠如が原因であることが多い
- `chmod 777`(全員に全権限)のような設定は、動かないエラーを一時的に解消する「とりあえずの対処」として使われがちだが、セキュリティ上望ましくない。実際にどの主体にどの権限が必要かを最小限で見極めるべき([最小権限の原則](/foundations/least-privilege-principle))
- 所有者(誰がファイルを所有しているか)とパーミッション(何ができるか)は別の概念。`chown`で所有者を変更しても、パーミッション自体は変わらない

## 実装例(コード)

```bash
chown alice:staff script.sh   # 所有者とグループを変更する
chmod +x script.sh             # 実行権限を追加する(誰に対してかを省略すると全員に付与)
```
