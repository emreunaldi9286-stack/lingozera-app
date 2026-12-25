import { createClient } from "./client";
import { DbWordRow, mapDbWordToItem } from "./mappers";
import { RawWordItem } from "@/data/booksAndDictionary";

export interface WordsQueryOptions {
  page?: number;
  pageSize?: number;
  search?: string;
  levelBand?: string; // "ALL" | "A1" | "A2" | "B1" | "B2" | "C1"
  rankMin?: number;
  rankMax?: number;
  onlyIds?: number[];
  excludeIds?: number[];
}

export interface WordsQueryResult {
  items: RawWordItem[];
  totalCount: number;
  hasMore: boolean;
}

export async function queryWordsMaster(
  opts: WordsQueryOptions = {}
): Promise<WordsQueryResult> {
  const supabase = createClient();
  const page = Math.max(0, opts.page ?? 0);
  const pageSize = Math.min(100, Math.max(12, opts.pageSize ?? 48));
  const from = page * pageSize;
  const to = from + pageSize - 1;

  if (opts.onlyIds && opts.onlyIds.length === 0) {
    return { items: [], totalCount: 0, hasMore: false };
  }

  let q = supabase
    .from("words_master")
    .select(
      "id, headword, pos, cefr_level, frequency_rank, ipa, meanings_tr, definition_en, definition_tr, emoji, source_list",
      { count: "exact" }
    )
    .order("frequency_rank", { ascending: true });

  if (opts.levelBand && opts.levelBand !== "ALL") {
    q = q.like("cefr_level", `${opts.levelBand}%`);
  }

  if (opts.rankMin !== undefined) {
    q = q.gte("frequency_rank", opts.rankMin);
  }
  if (opts.rankMax !== undefined) {
    q = q.lte("frequency_rank", opts.rankMax);
  }

  if (opts.onlyIds && opts.onlyIds.length > 0) {
    q = q.in("id", opts.onlyIds.slice(0, 500));
  }

  if (opts.excludeIds && opts.excludeIds.length > 0 && opts.excludeIds.length <= 250) {
    q = q.not("id", "in", `(${opts.excludeIds.join(",")})`);
  }

  const trimmed = (opts.search || "").trim();
  if (trimmed.length > 0) {
    const safe = trimmed.replace(/[%(),]/g, "");
    if (/^\d+$/.test(safe)) {
      const rankNum = Number(safe);
      q = q.or(`frequency_rank.eq.${rankNum},headword.ilike.%${safe}%`);
    } else {
      q = q.or(
        `headword.ilike.%${safe}%,definition_en.ilike.%${safe}%,definition_tr.ilike.%${safe}%`
      );
    }
  }

  const { data, count, error } = await q.range(from, to);

  if (error) {
    console.warn("words_master sorgu hatası:", error.message);
    return { items: [], totalCount: 0, hasMore: false };
  }

  const rows = (data as DbWordRow[] | null) || [];
  const totalCount = count ?? rows.length;
  return {
    items: rows.map(mapDbWordToItem),
    totalCount,
    hasMore: from + rows.length < totalCount,
  };
}

export async function fetchWordBandTotals(): Promise<Record<string, number>> {
  const supabase = createClient();
  const bands = ["A1", "A2", "B1", "B2", "C1"] as const;

  const results = await Promise.all(
    bands.map(async (band) => {
      const { count } = await supabase
        .from("words_master")
        .select("id", { count: "exact", head: true })
        .like("cefr_level", `${band}%`);
      return [band, count ?? 0] as const;
    })
  );

  const map: Record<string, number> = {};
  results.forEach(([b, c]) => {
    map[b] = c;
  });
  return map;
}
