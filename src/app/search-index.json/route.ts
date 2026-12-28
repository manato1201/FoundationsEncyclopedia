import { foundationsLoader } from "@/lib/content/foundations";
import type { IndexEntry } from "@/lib/nav/types";

/** 検索の窓(components/nav/SiteSearch)が読む目次。ビルド時に 1 回だけ作る */
export const dynamic = "force-static";

export function GET() {
  const entries = foundationsLoader
    .getAllMeta()
    .map(({ id, name, category, subcategory, summary }): IndexEntry => ({ id, name, category, subcategory, summary, list: 0 }));
  return Response.json(entries);
}
