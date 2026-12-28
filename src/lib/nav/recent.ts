/** 最近見た項目のアドレス(新しい順)。この端末のブラウザの中だけに残る */
const KEY = "nav.recent";
const MAX = 8;

export function readRecentHrefs(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string").slice(0, MAX) : [];
  } catch {
    return [];
  }
}

export function recordRecentHref(href: string): void {
  try {
    localStorage.setItem(KEY, JSON.stringify([href, ...readRecentHrefs().filter((v) => v !== href)].slice(0, MAX)));
  } catch {
    // 保存できない設定のブラウザでは、最近見た項目を出さないだけ
  }
}
