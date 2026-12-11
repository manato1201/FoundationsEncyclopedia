---
name: cronによるジョブスケジューリングの基礎
category: IT知識
subcategory: Linux・シェル操作
summary: 「毎日3時に」「5分ごとに」のような周期でコマンドを自動実行する、Linux標準のスケジューリング機能。
operationSteps:
  - label: crontabに実行タイミングとコマンドを記述する
    menuPath: "crontab -e"
  - label: 指定時刻になるとcronデーモンが起動する
    note: 分・時・日・月・曜日のパターンに一致した瞬間に実行される
  - label: コマンドが実行される
  - label: 結果をログへ記録する
    note: 標準出力・エラー出力をリダイレクトしておかないと、失敗に気づけないことがある
visual:
  duration: 24
  events:
    - id: write
      label: crontab -e で登録
      t: 0
      track: backup
    - hidden: true
      id: run3
      label: 3:00 起動
      t: 3
      track: backup
    - hidden: true
      id: done
      label: 実行完了
      t: 3.5
      track: backup
    - hidden: true
      id: logged
      label: '>> backup.log 2>&1'
      t: 4
      track: log
  kind: timeline
  question: 「0 3 * * *」と書いたジョブは、1日のうちいつ動く?
  spans:
    - from: 0
      hidden: true
      id: every5
      label: 5分ごとに繰り返し(1日288回)
      to: 24
      tone: green
      track: health
  steps:
    - keys:
        backup:
          - label: 0 3 * * *
            t: 0
      playhead: 0
      short: 登録
      verdict: 分・時・日・月・曜日の5欄で時刻を指定する。* は「すべて」
    - focus:
        - run3
      playhead: 3
      reveal:
        - run3
        - every5
      short: 時刻一致
      verdict: ○ 3時0分にパターンが一致し、cronデーモンが backup.sh を起動する
    - focus:
        - done
        - every5
      playhead: 3.5
      reveal:
        - done
      short: 実行
      verdict: 対話シェルと違い限定された環境変数で動く。PATH の違いで失敗しやすい
    - focus:
        - logged
      playhead: 4
      reveal:
        - logged
      short: ログ記録
      verdict: ○ >> /var/log/backup.log 2>&1 で出力とエラーを残せば失敗に気づける
  summary: cron は時刻パターンが一致した瞬間にコマンドを起動する。環境変数が限定される点と、ログを残さないと失敗が見えない点に注意する。
  tick: 3
  tracks:
    - id: backup
      label: backup.sh(0 3 * * *)
      tone: blue
    - id: health
      label: healthcheck.sh(*/5 * * * *)
      tone: green
    - id: log
      label: backup.log
      tone: amber
  unit: 時
tips:
  - 登録直後に、数分後の時刻で試し実行を仕掛けて、ログが出るか確かめるとよい
  - スクリプト内のコマンドはフルパスで書くと、PATH の違いによる失敗を避けられる
  - 複数サーバーで動かすときは、タイムゾーンを UTC などに揃えて時刻のずれを防ぐとよい
---

## 概要

cronは、指定した時刻・周期でコマンドやスクリプトを自動的に実行するLinuxの標準的な仕組み。バックアップの取得、ログのローテーション、定期的なレポート生成など、「人手を介さず決まった時間に実行したい処理」を自動化するために広く使われている。

## 基礎文法

```bash
crontab -e   # cronの設定(crontab)を編集する
```

```
# 分 時 日 月 曜日 コマンド
0 3 * * * /path/to/backup.sh          # 毎日午前3時に実行
*/5 * * * * /path/to/healthcheck.sh    # 5分ごとに実行
0 0 1 * * /path/to/monthly_report.sh   # 毎月1日の午前0時に実行
```

各フィールドは「分・時・日・月・曜日」の順で、`*`は「全ての値」を意味する。

## つまずきやすい点

- cronジョブはデフォルトでは対話的なシェル環境とは異なる、限定された環境変数で実行される。ローカルのターミナルでは動くスクリプトが、cron経由で実行すると「コマンドが見つからない」エラーになることがある(`PATH`環境変数の違いが典型的な原因)
- cronの実行結果(標準出力・エラー出力)は、デフォルトでは画面に表示されず、設定によってはメールで通知されたり、単に破棄されたりする。ログをファイルへリダイレクトしておかないと、ジョブが失敗していても気づけないことがある
- サーバーのタイムゾーン設定によって、意図した時刻と実際の実行時刻がずれることがある。特に複数のサーバーやクラウドサービスをまたいで運用する場合、タイムゾーンの統一(UTCに揃える等)を意識しておくとトラブルを避けやすい

## 実装例(コード)

```bash
# 実行結果をログファイルへ記録する例
0 3 * * * /path/to/backup.sh >> /var/log/backup.log 2>&1
```
