import { readRecentHrefs, recordRecentHref } from "./recent";
import type { NavSite } from "./types";

/** このサイトだけの設定。lib/nav と components/nav のほかのファイルは、3 つの図鑑で同じ */
export const NAV_SITE: NavSite = {
  lists: [{ path: "/", label: "図面一覧", itemPrefix: "/foundations/" }],
  titles: { "/basics": "基礎とは?", "/updates": "更新情報", "/about": "About" },
  searchPlaceholder: "名前・分類・説明で検索(例: ポインタ、Git、Blender)",
  recent: { read: readRecentHrefs, record: recordRecentHref },
};
