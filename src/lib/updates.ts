export type UpdateItem = {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  description: string;
  entryIds?: string[];
};

/**
 * このサイト自身の更新履歴(The-Algorithm-Illustratedの/updatesは外部Qiitaフィードを
 * Edge Function経由で中継表示するが、FoundationsEncyclopediaは単一運営者による
 * 自己完結型の図鑑のため、外部フィードではなく「図鑑自体に何を追加・変更したか」を
 * 静的データとして手動記録する形にしている)。
 * 新しいものを配列の先頭に追加していく。
 */
export const UPDATES: UpdateItem[] = [
  {
    id: "2026-12-18-search-sticky",
    date: "2026-12-18",
    title: "検索結果で一致した語を強調し、章ページで図が画面に残るようにした",
    description:
      "検索結果の章名と一言のうち、一致した語に下線と薄い地を付け、結果の見出しに全体の章数も出すようにした。広くて背の高い画面では、章ページの図(ステップで見る)を左の列の上に留め、本文を読み進めても図が画面から消えないようにした(スマホと背の低い画面では留めない)。",
  },
  {
    id: "2026-12-18-mark",
    date: "2026-12-18",
    title: "サイトのマークを、製図の図面枠と表題欄にした",
    description:
      "タブのアイコン・ホーム画面・共有画像のマークを、図面枠と表題欄の中に「F」を置いた形に変えた。表題欄の記入は琥珀(ライトでは橙)。ブラウザの明暗に追従する。",
  },
  {
    id: "2026-12-18-expansion-215",
    date: "2026-12-18",
    title: "章を215章追加(785件→1000件)。どの章にも図と手順つき",
    description:
      "ネットワーク・OS・データベース・セキュリティなどのIT知識から、各プログラミング言語、Unity・Unreal・Blender・Maya・Houdiniの使い方、フロントエンドやインフラの話題まで、215章を足して全体で1000章にした。追加した章にも、中身を描く図、手順、使うときの注意、覚えておくと得する点を付けている。",
    entryIds: ["tcp-handshake-basics", "raft-consensus-basics", "react-usereducer-basics"],
  },
  {
    id: "2026-12-14-expansion-240",
    date: "2026-12-14",
    title: "章を240章追加(545件→785件)。全章に図と3つの「覚えておくと得する点」付き",
    description:
      "5カテゴリにまたがって240章を足した。IT知識96章、プログラミング言語70章、DCC30章、ツール別20章、Framework24章。どの章にも、その章の中身を描く図(手順に合わせて動く)と、手順、使うときの注意、覚えておくと得する点を付けている。",
    entryIds: [
      "port-number-basics",
      "lua-error-handling-basics",
      "unity-terrain-basics",
    ],
  },
  {
    id: "2026-12-12-visuals-tips-all",
    date: "2026-12-12",
    title: "図のなかった484章に図を足し、全545章に「覚えておくと得する点」を3つずつ付けた",
    description:
      "それまで図のなかった484章すべてに、その章の中身を手順に合わせて描く図を足した。あわせて全545章に、覚えておくと得する点を3つずつ付けた。図・手順・本文を全章で照合し、食い違いを直している。",
  },
  {
    id: "2026-12-02-network-security-visuals",
    date: "2026-12-02",
    title: "ネットワーク・セキュリティの26章に、その章の中身を描く図を足した",
    description:
      "ネットワークとセキュリティの26章に、通信の流れや防御の仕組みを手順に合わせて動かす図を足した。図の5つの型の不具合も直し、共通の部品にまとめた。章の目次と表題欄で、見切れて見えなくなる所もなくした。",
  },
  {
    id: "2026-12-01-visual-kinds-5",
    date: "2026-12-01",
    title: "図の型を5つ足した(コードの追跡・ノード・タイムライン・メッシュ・木と積み順)",
    description:
      "章の中身に合わせて描き分けられる図の型を、コードの追跡・ノード・タイムライン・メッシュ・木と積み順の5つ足した。",
  },
  {
    id: "2026-11-27-panels-related-sites",
    date: "2026-11-27",
    title: "章ページのパネルの並びを、シェーダー・3Dモーション図鑑にそろえた",
    description:
      "章ページを、シェーダー・3Dモーション図鑑と同じパネルの並びにそろえた。関連サイトにシェーダー・3Dモーション図鑑を足した。",
  },
  {
    id: "2026-11-26-blueprint-look-visual-kinds",
    date: "2026-11-26",
    title: "見た目を製図(ブループリント)に切り替え、可視化を6つの型に作り直した",
    description:
      "サイト全体の見た目を製図の紙のような見た目に切り替え、章ページに表題欄を足した。可視化は、章の中身を手順に合わせて描く6つの型と共通の枠に作り直した。",
  },
  {
    id: "2026-11-20-expansion-50",
    date: "2026-11-20",
    title: "実務で必要なのに抜けていた基礎を50章追加(495件→545件)",
    description:
      "薄かった分野と、抜けていた入口の章を、5カテゴリにまたがって50章足した。プログラミング言語13章(JavaScript: let・const・var / 配列メソッド / async・await、SQL: GROUP BYとHAVING / サブクエリとCTE、Python: 辞書 / クラス、Kotlin・Swift・Go・Rust・PHP・シェーダー言語の各1章)、IT知識16章(HTTP/2・HTTP/3、文字コード、Gitのステージングとリモート、ER図とキー、ビット演算、公開鍵暗号、クラウドのIAM、Dockerのボリューム、HTML・CSSの基礎3章、ログ、Vim、シェルスクリプト、ニューラルネットワーク)、DCC9章(Blender・Maya・Houdini各3章)、ツール別6章(Unity 3・Unreal Engine 3)、Framework 6章(React・Server Actions・ベクトル計算・AABB衝突・GitHub Actions・テストピラミッド)。すべてにステップ表示(operationSteps)と章末クイズ1問を付けた。DCCとゲームエンジンのメニュー名・ショートカットは、版によって違う場合がある。",
    entryIds: [
      "git-staging-area-basics",
      "css-box-model-basics",
      "game-vector-math-basics",
      "unity-gameobject-component-basics",
      "blender-object-edit-mode-basics",
    ],
  },
  {
    id: "2026-11-08-provenance-guess-map",
    date: "2026-11-08",
    title: "手順の図に「出どころの札」と任意の「先に予想」、章末に「つながりの地図」を追加",
    description:
      "手順の図の下に、図の形・動きは概念図(模擬)、手順名とコマンドはこの章のデータ(読み取り)という札を付けた。札の語彙は測定・読み取り・模擬・推測の4つに揃えている。「先に予想する」(既定はオフ)を入れると、1回の再生で最大3か所だけ「次の手順はどれ?」を選べる。採点も記録もせず、わからなければ見せるだけで、予想を問う手順では「次へ」に答えを出さない。章末には、本文のリンクから集めた「本文で参照している章 / この章を参照している章」の地図を置いた。学ぶ順序の前提と決めたものではなく、読み取った事実だけを出している。",
  },
  {
    id: "2026-11-06-graphic-steps-3d",
    date: "2026-11-06",
    title: "ステップ表示を文字の一覧から図へ。three.jsによる立体表示を追加",
    description:
      "手順(operationSteps)の表示を、文字を並べた一覧から、ノードと線の図に作り直した。各手順には文面から選んだ線画グリフ(約45種)が付き、完了した区間は緑の線が伸び、現在の手順だけが青く光る。文字の詳細(操作・コマンド・補足)は図の下の「いまの手順」カードに集め、全手順の一覧は折りたたみに移した。あわせて、three.jsで立体表示を追加した。層の分解図(stack)・らせん/輪/木の道(helix・ring・tree)・RGB立方体の中を色の点が進む図(color)・分割が細かくなる形(mesh)の6種類で、ドラッグで回せる。形・色・層・階層・繰り返しが主題の207章は立体を既定にし、ほかの章は平面を既定にして「平面/立体」の切り替えで見られる(好みは保存)。three.jsは立体を選んだときだけ読み込み、画面外やタブが裏のときは描画を止める。動きを減らす設定では自動回転と補間をやめる。立体は手順の進み具合を形で見せる概念図で、実際の寸法や数値を表すものではない。",
  },
  {
    id: "2026-11-06-expansion-150",
    date: "2026-11-06",
    title: "IT知識・DCC・ツール別を各50章追加(345件→495件)、全章をステップ表示に対応",
    description:
      "IT知識(103→153)・DCC(45→95)・ツール別(45→95)を、それぞれ50章ずつ追加した。IT知識は、ネットワーク(ping・VPN・ファイアウォール・リバースプロキシ・ARP)、OS(ミューテックス・スタックとヒープ・起動の流れ・コンテキストスイッチ)、Git(bisect・reflog・ブランチ戦略・フック)、データ構造(二分探索・動的計画法・トライ木・Union-Find・ダイクストラ法)、セキュリティ(MFA・レート制限・ゼロトラスト・シークレット管理・CSP)、クラウド(メッセージキュー・APIゲートウェイ・カナリアリリース)、データベース(ロック・実行計画・キャッシュ・バックアップ・OLTPとOLAP)、コンテナ(Kubernetes・レジストリ・ネットワーク)、Web(CSR/SSR/SSG・Web Storage・Service Worker・GraphQL)、開発プロセス(DI・フィーチャーフラグ・APIバージョニング・ポストモーテム)、Linux(sedとawk・df/du・apt・tmux)、AI基礎(プロンプト・ファインチューニングとRAG・評価指標・意味検索)など。DCCはMaya・Blender・Houdini、ツール別はUnity(+26)・Unreal Engine(+24)を追加した。新章の150件に加え、ステップ表示がなかった既存の164章(プログラミング言語102件、DCC・ツール別・Framework計62件)へ、ステップ(operationSteps)を後付けし、全495章をステップ表示に対応させた。",
  },
  {
    id: "2026-11-06-expansion-crystal",
    date: "2026-11-06",
    title: "IT知識・DCC・ツール別を52章拡充(293件→345件)、鉱石モチーフ(結晶)を追加",
    description:
      "IT知識を22章(AI基礎: RAG・トークンとコンテキストウィンドウ・ハルシネーション・量子化 / ネットワーク: IPとサブネット・DHCP / OS: システムコール・割り込み / セキュリティ: パスワード保存・JWT / データベース: N+1・コネクションプール / Linux: grepとfind・systemd / 工学: 単体と結合テスト・リファクタリング / Git: resetとrevert・cherry-pick / データ構造: グラフ探索・ヒープ / Web: HTTPキャッシュ / クラウド: オブザーバビリティ)、DCCを15章(Maya・Blender・Houdini各5章)、ツール別を15章(Unity 8章・Unreal Engine 7章)追加した。すべてにステップ表示(operationSteps)を付けている。あわせて、設計書の追補(ASCIIモチーフ)に沿って、結晶(雪の結晶のような6回対称)をASCII文字で描いた静止画を、トップのヒーロー・検索結果なしの表示・404ページに追加した。動きはなく、既存の青のトークンだけを使い、本文や操作部品には出さない。",
  },
  {
    id: "2026-10-25-anatomy-exploded-rail",
    date: "2026-10-25",
    title: "章に「ひとことで」・次へボタン・内部の窓、実行環境の分解ビュー、目次レールを追加",
    description:
      "章の見せ方を、anatomyの原則に合わせて整えた。章の見出しの下に、その章の主張を1文で示す「ひとことで」を置き(frontmatterの claim)、ステップ操作の上には有効な操作を次の1つに絞った「次へ: ○○」の大きなボタンを追加した。CPU・GPU・NPUの章には、いまのステップの装置の中身を概念図で見せる「内部をのぞく窓」を加えた(個数・配置は説明用で、実機の構成ではない)。実行環境の分離の章は、5つの層を重ねた状態から斜めに引き離して見せる分解ビュー(Exploded view)に置き換えた。あわせて、画面右端に章全体のうちの読んでいる位置を示す縦の目次レールを追加した(クリック・ドラッグ・矢印キーで移動できる)。左の目次は「どの見出しか」、レールは「全体のどこか」と役割を分けて併用する。",
    entryIds: ["cpu-gpu-npu", "execution-environment-isolation"],
  },
  {
    id: "2026-10-16-visual-motion",
    date: "2026-10-16",
    title: "カードの段階プレビューとヒーローの動きで、視覚表現を強化",
    description:
      "カタログの各カードに、章のステップを順に点灯する小さな段階プレビューを追加した。ふだんは最初のステップを点灯して静止し、カードにホバー(またはフォーカス)している間だけ動く。「プレビューを動かす」スイッチをONにすると、全カードが常時ループする。ヒーローには「変数と型 → 条件分岐 → ループ → 関数 → 配列・データ構造」が順に点灯するトラックを置いた。章ページのステップ一覧では、通過したステップに緑のチェックを付け、現在のステップに切り替わった瞬間だけ入場アニメを再生する。動きは「カタログはヒーローとカードの2種類まで」に絞り、動きを減らす設定(OS設定・ヘッダーのスイッチ)では常に静止する。",
  },
  {
    id: "2026-10-16-ui-parts-entry-points",
    date: "2026-10-16",
    title: "入口の段分け・章のタブ化・スクロールで進める表示などを追加",
    description:
      "カタログの入口を「まずはここから(読む順に10章)/ 用途から / すべて(件数)」に分け、すべてでは並べ替えもできるようにした。章ページは本文を「解説 / 例 / クイズ」のタブにし、左の目次には現在地を示す見出し一覧(スクロールスパイ)を追加した。ステップ操作には、全体の位置を示すインジケーター、コマ送りのキー(, と .)、直前のステップを薄く残す「直前を残す」を追加。ステップ形式の章では「スクロールで進める」も選べる。ヘッダーに「動きを減らす」スイッチを追加し、OS設定が有効なときは常にONになる。章末には「この章の見方」(見るポイント / 使うときの注意 / よくある誤解)を書いた章だけ表示し、復習の記録はJSONで書き出し・読み込みできる。あわせて、段階アニメ対応の件数に operationSteps の章を含めるよう直した。",
  },
  {
    id: "2026-10-09-ui-quiz-ai-basics",
    date: "2026-10-09",
    title: "UI改善・ライトテーマ・章末クイズ・AI基礎の4章を追加",
    description:
      "ダークとライトのテーマ切替(OS設定に追従、初回のちらつきなし)を追加し、光るのは「いま見ているステップ」だけに整理した。カタログ先頭を「基礎を、順番に。」のヒーローと3つの数字に刷新し、カードの並びは端が余らないレイアウトにした。章ページは左に同じ分類の目次、中央に解説とステップアニメの型にし、再生速度(0.5x/1x/2x)と「3 / 9」形式の進捗表示を追加。章末クイズと、間違えた問題を1・3・7日後に再出題する復習(固定間隔)をトップに追加した。新章は、CPU・GPU・NPUの違い(3レーンの専用アニメ)、生成モデルと判断モデル、実行環境の分離、埋め込みとベクトル検索の4つ。なお、実行環境の分離の比較表は一般的な整理で、各ツールの公式ドキュメントでの確認が必要。",
    entryIds: [
      "cpu-gpu-npu",
      "generative-vs-decision-model",
      "execution-environment-isolation",
      "embedding-vector-search",
    ],
  },
  {
    id: "2026-08-19-it-knowledge-full-visualization",
    date: "2026-08-19",
    title: "IT知識カテゴリを可視化対応100%に(77件全件)",
    description:
      "IT知識カテゴリの残り57件全てにoperationStepsを後付けし、既存の5件(bespokeアニメーション: forループ/Gitブランチ/OSIカプセル化/コンテナレイヤー/再帰スタック)と合わせて77件全件を可視化対応にした。ネットワーク・OS・データベース・セキュリティ・クラウド・コンテナ・Web基礎・ソフトウェア工学・バージョン管理・Linux操作・データ構造の全サブカテゴリを網羅し、比較・概念型のエントリ(RDB vs NoSQL、SOLID原則、ハッシュ化と暗号化の違い等)もチェックリスト形式のステップとして可視化した。",
  },
  {
    id: "2026-08-19-visualization-expansion",
    date: "2026-08-19",
    title: "視覚化対応を大幅拡大(可視化済み34件→69件)",
    description:
      "新しい専用CSSステップアニメーションを3種類実装: 再帰のコールスタック(RecursionStackAnimation、factorial呼び出しの積み上がり→巻き戻り)、Rustの所有権ムーブ(OwnershipMoveAnimation、s1からs2への所有権移動とs1の無効化)、配列のインデックスアクセス(ArrayIndexAccessAnimation、C#/C++/Java/TypeScript/Rust/Pythonの配列系エントリ6件で共用)。あわせて、TDDのRed-Green-Refactorサイクル、XSS/CSRFの攻撃フロー、DBトランザクション、SemVer、WebSocket/CORSのハンドシェイク、Next.js Middleware/エラーハンドリング、Blender/Unrealのノード接続手順など26件の既存エントリにoperationStepsを後付けし、可視化対応エントリを34件から69件に拡大した。",
  },
  {
    id: "2026-08-19-language-fundamentals-expansion",
    date: "2026-08-19",
    title: "言語基礎文法を45件拡充(244件→289件)、ポインタ可視化を新規実装",
    description:
      "C#・C++・Python・TypeScript・Java・Go・Rustの7言語について、変数と型・for/whileループ・自作関数・配列・二次元配列・文字列(char配列)の基礎を追加し、言語ごとの違い(Goにwhileがない、Rustの変数はデフォルト不変、Pythonにchar型がない等)を明示的に比較した。C++/C#(unsafe)/Go/Rustにはポインタの基礎も追加し、「変数→アドレス取得→逆参照→書き換えの反映」を4言語共通で示す専用CSSアニメーション(PointerDereferenceAnimation)を新規実装した。",
  },
  {
    id: "2026-08-19-dcc-tool-framework-expansion",
    date: "2026-08-19",
    title: "DCC・ツール別・Frameworkを75件拡充(169件→244件)、CSSアニメーションも拡大",
    description:
      "DCC(Maya/Blender/Houdini)・ツール別(Unity/UnrealEngine)・Frameworkをそれぞれ30件まで拡充(計75件追加)。あわせて、既存の手続き的なエントリ8件にoperationStepsを後付けしてCSSステップアニメーション対応を広げ、ゲームループ・ステートマシン・コンテナイメージレイヤーの3件には専用のCSSステップアニメーションを新規実装した。収録数は169件から244件に拡充。",
  },
  {
    id: "2026-08-19-programming-it-mass-expansion",
    date: "2026-08-19",
    title: "プログラミング言語・IT知識を140件拡充(29件→169件)",
    description:
      "プログラミング言語にJava/Go/Rust/Kotlin/Swift/JavaScript/SQL/Ruby/PHP/Luaの10サブカテゴリを、IT知識にセキュリティ/クラウド/データベース/コンテナ・仮想化/Webの基礎/ソフトウェア工学・開発プロセス/Linux・シェル操作の7サブカテゴリを新設。両カテゴリにそれぞれ70件、計140件のエントリを追加し、収録数を29件から169件に拡充した。",
  },
  {
    id: "2026-08-19-basics-updates-about",
    date: "2026-08-19",
    title: "はじめての方へ/更新情報/Aboutページを追加、エントリを10件拡充",
    description:
      "「基礎学習図鑑とは?」「更新情報」「About」の3ページを追加し、ナビゲーションに組み込んだ。あわせてプログラミング言語・IT知識・DCC・ツール別・Frameworkの各カテゴリに10件のエントリを追加し、収録数を29件に拡充。",
    entryIds: [
      "csharp-async-await",
      "typescript-utility-types",
      "tcp-vs-udp",
      "process-vs-thread",
      "maya-uv-unwrapping",
      "houdini-node-network-basics",
      "unity-scriptable-object-basics",
      "unreal-actor-component-basics",
      "server-vs-client-components",
      "unit-test-aaa-pattern",
    ],
  },
  {
    id: "2026-08-19-initial-release",
    date: "2026-08-19",
    title: "初期リリース: 19件のエントリでカタログを公開",
    description:
      "プログラミング言語・IT知識・DCC・ツール別・Frameworkの5カテゴリで19件のエントリを収録。カタログ/詳細ビュー、CSSステップアニメーション(forループ/Gitブランチ/Blenderモディファイア/OSIカプセル化)、習得度バッジ、operationSteps駆動のDCC/ツール別エントリを実装。",
  },
];
