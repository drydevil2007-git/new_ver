/**
 * DaneshYar Multi-Source Academic & Open-Access Connector
 * Connects directly to live public APIs (OpenAlex, Crossref, Wikipedia FA/EN)
 * plus curated 1-click search links across 12+ global academic repositories.
 */

export interface LiveAcademicPaper {
  id: string;
  title: string;
  authors: string[];
  year: number | null;
  venue: string;
  citedByCount: number;
  doi?: string;
  url: string;
  openAccessPdfUrl?: string;
  source: 'OpenAlex' | 'Crossref' | 'Wikipedia' | 'arXiv';
  abstractSnippet?: string;
}

export interface LiveAcademicSearchResult {
  query: string;
  papers: LiveAcademicPaper[];
  wikiSummary?: {
    title: string;
    extract: string;
    url: string;
    lang: 'fa' | 'en';
  } | null;
  sourcesQueried: string[];
  fetchedAt: string;
}

export interface AcademicPlatformLink {
  id: string;
  name: string;
  badgeFa: string;
  badgeEn: string;
  descFa: string;
  descEn: string;
  buildUrl: (query: string, lang?: 'fa' | 'en') => string;
  accent: string;
}

export const ACADEMIC_PLATFORMS: AcademicPlatformLink[] = [
  {
    id: 'openalex',
    name: 'OpenAlex',
    badgeFa: '۲۵۰M+ اثر علمی',
    badgeEn: '250M+ Works',
    descFa: 'پایگاه داده کاملاً باز مقالات، نویسندگان، استنادات و لینک‌های PDF قانونی.',
    descEn: 'Fully open global catalog of scholarly papers, citations, and OA PDFs.',
    buildUrl: (q) => `https://openalex.org/works?page=1&filter=default.search:${encodeURIComponent(q)}`,
    accent: 'emerald',
  },
  {
    id: 'arxiv',
    name: 'arXiv (Cornell)',
    badgeFa: 'پیش‌چاپ مهندسی و فیزیک',
    badgeEn: 'STEM Preprints',
    descFa: 'مرجع اصلی مقالات روز فیزیک، ریاضیات، هوش مصنوعی، برق و علوم کامپیوتر.',
    descEn: 'Premier open preprint archive for CS, AI, Math, Physics, and Electrical Engineering.',
    buildUrl: (q) => `https://arxiv.org/search/?query=${encodeURIComponent(q)}&searchtype=all`,
    accent: 'rose',
  },
  {
    id: 'semantic-scholar',
    name: 'Semantic Scholar',
    badgeFa: 'جستجوی معنایی AI',
    badgeEn: 'AI Research Graph',
    descFa: 'موتور جستجوی هوشمند مقالات با خلاصه خودکار، گراف استنادات و لینک PDF.',
    descEn: 'AI-powered academic search with TLDR summaries and citation graphs.',
    buildUrl: (q) => `https://www.semanticscholar.org/search?q=${encodeURIComponent(q)}`,
    accent: 'sky',
  },
  {
    id: 'mit-ocw',
    name: 'MIT OpenCourseWare',
    badgeFa: 'جزوه و ویدیوی MIT',
    badgeEn: 'MIT Free Courses',
    descFa: 'سرفصل، جزوه، تمرین و امتحانات رسمی دانشگاه MIT به صورت کاملاً رایگان.',
    descEn: 'Official MIT lecture notes, problem sets, and exams completely free.',
    buildUrl: (q) => `https://ocw.mit.edu/search/?q=${encodeURIComponent(q)}`,
    accent: 'indigo',
  },
  {
    id: 'core',
    name: 'CORE',
    badgeFa: 'مخازن دانشگاهی',
    badgeEn: '250M+ OA Papers',
    descFa: 'بزرگ‌ترین تجمیع‌کننده مقالات تمام‌متن دسترسی باز از هزاران دانشگاه جهان.',
    descEn: "World's largest aggregator of open-access research papers from university repositories.",
    buildUrl: (q) => `https://core.ac.uk/search?q=${encodeURIComponent(q)}`,
    accent: 'emerald',
  },
  {
    id: 'doaj',
    name: 'DOAJ',
    badgeFa: 'ژورنال‌های داوری‌شده',
    badgeEn: 'Peer-Reviewed OA',
    descFa: 'فهرست معتبر ژورنال‌های دسترسی آزاد با داوری تخصصی در تمام رشته‌ها.',
    descEn: 'Directory of peer-reviewed open-access journals across all disciplines.',
    buildUrl: (q) => `https://doaj.org/search/articles?ref=doaj&q=${encodeURIComponent(q)}`,
    accent: 'purple',
  },
  {
    id: 'oa-mg',
    name: 'OA.mg',
    badgeFa: 'یافتن سریع PDF',
    badgeEn: 'Fast OA Finder',
    descFa: 'موتور جستجوی سریع برای یافتن نسخه قانونی و رایگان مقالات علمی با DOI.',
    descEn: 'Fast open-access search engine matching papers to legal full-text PDFs.',
    buildUrl: (q) => `https://oa.mg/search?q=${encodeURIComponent(q)}`,
    accent: 'sky',
  },
  {
    id: 'pubmed',
    name: 'PubMed / PMC',
    badgeFa: 'پزشکی و زیست‌فناوری',
    badgeEn: 'Biomedical & Life',
    descFa: 'مرجع اصلی مقالات علوم پزشکی، زیست‌شناسی، داروسازی و مهندسی پزشکی.',
    descEn: 'Authoritative database for medicine, biology, pharmacology, and biomedical engineering.',
    buildUrl: (q) => `https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(q)}`,
    accent: 'teal',
  },
  {
    id: 'google-scholar',
    name: 'Google Scholar',
    badgeFa: 'نمایه‌ساز جامع',
    badgeEn: 'Broad Scholar Index',
    descFa: 'جستجوی جامع مقالات، پایان‌نامه‌ها، کتاب‌ها و تعداد استنادات علمی.',
    descEn: 'Comprehensive index of scholarly articles, theses, books, and citations.',
    buildUrl: (q) => `https://scholar.google.com/scholar?q=${encodeURIComponent(q)}`,
    accent: 'sky',
  },
  {
    id: 'openstax',
    name: 'OpenStax / LibreTexts',
    badgeFa: 'کتاب درسی آزاد',
    badgeEn: 'Open Textbooks',
    descFa: 'کتاب‌های درسی دانشگاهی داوری‌شده در ریاضی، فیزیک، شیمی، مهندسی و اقتصاد.',
    descEn: 'Peer-reviewed open university textbooks for Math, Physics, Chemistry, and Engineering.',
    buildUrl: (q) => `https://geo.libretexts.org/Special:Search?qid=&fpid=230&fpth=&query=${encodeURIComponent(q)}`,
    accent: 'amber',
  },
  {
    id: 'nptel',
    name: 'NPTEL / Khan Academy',
    badgeFa: 'درس‌گفتار ویدیویی',
    badgeEn: 'Video Lectures',
    descFa: 'دوره‌های کامل مهندسی دانشگاه‌های IIT و آموزش‌های مفهومی پایه.',
    descEn: 'Full university engineering video courses and conceptual tutorials.',
    buildUrl: (q) => `https://www.khanacademy.org/search?page_search_query=${encodeURIComponent(q)}`,
    accent: 'teal',
  },
  {
    id: 'libgen',
    name: 'Library Genesis (LibGen)',
    badgeFa: 'تکست‌بوک و حل‌المسائل',
    badgeEn: 'Textbooks Archive',
    descFa: 'پایگاه شناخته‌شده برای یافتن تکست‌بوک‌های مرجع و کتاب‌های علمی زبان اصلی.',
    descEn: 'Archive for reference textbooks, manuals, and academic literature.',
    buildUrl: (q) => `https://libgen.rs/search.php?req=${encodeURIComponent(q)}`,
    accent: 'amber',
  },
];

function decodeOpenAlexAbstract(invertedIndex: Record<string, number[]> | null | undefined): string | undefined {
  if (!invertedIndex || typeof invertedIndex !== 'object') return undefined;
  const words: Array<[number, string]> = [];
  for (const [word, positions] of Object.entries(invertedIndex)) {
    if (Array.isArray(positions)) {
      for (const pos of positions) {
        words.push([pos, word]);
      }
    }
  }
  if (words.length === 0) return undefined;
  words.sort((a, b) => a[0] - b[0]);
  return words
    .slice(0, 45)
    .map(([, w]) => w)
    .join(' ') + (words.length > 45 ? '…' : '');
}

async function fetchWithTimeout(url: string, timeoutMs = 7000): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(id);
  }
}

/**
 * Queries live public CORS-enabled scholarly APIs (OpenAlex + Crossref + Wikipedia)
 * directly from the browser with zero API keys required.
 */
export async function searchLiveAcademicSources(
  query: string,
  lang: 'fa' | 'en' = 'fa'
): Promise<LiveAcademicSearchResult> {
  const cleanQuery = query.trim();
  if (!cleanQuery) {
    return {
      query: '',
      papers: [],
      wikiSummary: null,
      sourcesQueried: [],
      fetchedAt: new Date().toISOString(),
    };
  }

  const sourcesQueried: string[] = [];
  const papers: LiveAcademicPaper[] = [];
  let wikiSummary: LiveAcademicSearchResult['wikiSummary'] = null;

  const openAlexPromise = fetchWithTimeout(
    `https://api.openalex.org/works?search=${encodeURIComponent(cleanQuery)}&per-page=6&sort=cited_by_count:desc`
  )
    .then(async (res) => {
      if (!res.ok) return;
      const data = await res.json();
      sourcesQueried.push('OpenAlex');
      const results = Array.isArray(data?.results) ? data.results : [];
      for (const w of results) {
        const doi = typeof w.doi === 'string' ? w.doi.replace(/^https?:\/\/doi\.org\//i, '') : undefined;
        const oaPdf =
          w.best_oa_location?.pdf_url ||
          w.open_access?.oa_url ||
          w.primary_location?.pdf_url ||
          undefined;
        papers.push({
          id: `oa-${w.id || Math.random()}`,
          title: w.display_name || w.title || 'Untitled Work',
          authors: Array.isArray(w.authorships)
            ? w.authorships
                .slice(0, 4)
                .map((a: any) => a?.author?.display_name)
                .filter(Boolean)
            : [],
          year: typeof w.publication_year === 'number' ? w.publication_year : null,
          venue: w.primary_location?.source?.display_name || 'OpenAlex Scholarly Index',
          citedByCount: typeof w.cited_by_count === 'number' ? w.cited_by_count : 0,
          doi,
          url: w.primary_location?.landing_page_url || w.doi || w.id || `https://openalex.org/works?filter=default.search:${encodeURIComponent(cleanQuery)}`,
          openAccessPdfUrl: oaPdf,
          source: 'OpenAlex',
          abstractSnippet: decodeOpenAlexAbstract(w.abstract_inverted_index),
        });
      }
    })
    .catch(() => {});

  const crossrefPromise = fetchWithTimeout(
    `https://api.crossref.org/works?query=${encodeURIComponent(cleanQuery)}&rows=4&select=DOI,title,author,published-print,published-online,container-title,is-referenced-by-count,URL`
  )
    .then(async (res) => {
      if (!res.ok) return;
      const data = await res.json();
      sourcesQueried.push('Crossref');
      const items = Array.isArray(data?.message?.items) ? data.message.items : [];
      for (const item of items) {
        const title = Array.isArray(item.title) ? item.title[0] : item.title;
        if (!title) continue;
        const year =
          item['published-print']?.['date-parts']?.[0]?.[0] ||
          item['published-online']?.['date-parts']?.[0]?.[0] ||
          null;
        const authors = Array.isArray(item.author)
          ? item.author
              .slice(0, 4)
              .map((a: any) => [a.given, a.family].filter(Boolean).join(' '))
              .filter(Boolean)
          : [];
        papers.push({
          id: `cr-${item.DOI || Math.random()}`,
          title,
          authors,
          year,
          venue: (Array.isArray(item['container-title']) ? item['container-title'][0] : '') || 'Crossref Registry',
          citedByCount: typeof item['is-referenced-by-count'] === 'number' ? item['is-referenced-by-count'] : 0,
          doi: item.DOI,
          url: item.URL || (item.DOI ? `https://doi.org/${item.DOI}` : '#'),
          source: 'Crossref',
        });
      }
    })
    .catch(() => {});

  const wikiLang: 'fa' | 'en' = /[\u0600-\u06FF]/.test(cleanQuery) ? 'fa' : lang === 'fa' ? 'en' : 'en';
  const wikiPromise = fetchWithTimeout(
    `https://${wikiLang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
      cleanQuery
    )}&srlimit=1&utf8=1&format=json&origin=*`
  )
    .then(async (res) => {
      if (!res.ok) return;
      const searchData = await res.json();
      const topTitle = searchData?.query?.search?.[0]?.title;
      if (!topTitle) return;
      const sumRes = await fetchWithTimeout(
        `https://${wikiLang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(topTitle)}`
      );
      if (!sumRes.ok) return;
      const sumData = await sumRes.json();
      sourcesQueried.push(`Wikipedia (${wikiLang.toUpperCase()})`);
      if (sumData?.extract) {
        wikiSummary = {
          title: sumData.title || topTitle,
          extract: sumData.extract,
          url: sumData.content_urls?.desktop?.page || `https://${wikiLang}.wikipedia.org/wiki/${encodeURIComponent(topTitle)}`,
          lang: wikiLang,
        };
      }
    })
    .catch(() => {});

  await Promise.all([openAlexPromise, crossrefPromise, wikiPromise]);

  // Deduplicate papers by DOI or normalized title
  const seen = new Set<string>();
  const deduped: LiveAcademicPaper[] = [];
  for (const p of papers) {
    const key = (p.doi || p.title).toLowerCase().trim();
    if (!seen.has(key)) {
      seen.add(key);
      deduped.push(p);
    }
  }
  deduped.sort((a, b) => b.citedByCount - a.citedByCount);

  return {
    query: cleanQuery,
    papers: deduped.slice(0, 8),
    wikiSummary,
    sourcesQueried,
    fetchedAt: new Date().toISOString(),
  };
}
