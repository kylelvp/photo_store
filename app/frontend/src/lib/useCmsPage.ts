import { useQuery } from '@tanstack/react-query';
import { siteApi, type SitePage } from './siteApi';

/** Published CMS content page (about / pricing / privacy / terms ...). */
export function useCmsPage(slug: string) {
  return useQuery<SitePage | null>({
    queryKey: ['site', 'page', slug],
    queryFn: () => siteApi.page(slug),
    staleTime: 300_000,
  });
}

/** FAQ groups stored as `kind=faq` content pages, each body = question/answer blocks. */
export function useFaqPages() {
  return useQuery<SitePage[]>({
    queryKey: ['site', 'pages', 'faq'],
    queryFn: () => siteApi.pages('faq'),
    staleTime: 300_000,
  });
}

export interface ContentBlock {
  type: 'paragraph' | 'step' | 'qa';
  label?: string;
  text?: string;
  question?: string;
  answer?: string;
}

const STEP_PATTERN = /^(第[一二三四五六七八九十]+步|\d+[.、])\s*(.+)$/;

/**
 * Split a CMS body into renderable blocks.
 * - Blank lines separate blocks.
 * - A multi-line block starting with a question becomes a Q/A pair.
 * - Lines starting with "第一步" or "1." become numbered steps; the rest are paragraphs.
 */
export function parseBody(body: string): ContentBlock[] {
  const chunks = (body || '')
    .split(/\n{2,}/)
    .map((chunk) => chunk.trim())
    .filter(Boolean);

  const blocks: ContentBlock[] = [];

  for (const chunk of chunks) {
    const lines = chunk
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    if (lines.length > 1 && /[?？]$/.test(lines[0])) {
      blocks.push({
        type: 'qa',
        question: lines[0],
        answer: lines.slice(1).join(' '),
      });
      continue;
    }

    for (const line of lines) {
      const step = line.match(STEP_PATTERN);
      if (step) {
        blocks.push({ type: 'step', label: step[1], text: step[2] });
      } else {
        blocks.push({ type: 'paragraph', text: line });
      }
    }
  }

  return blocks;
}

/** Group Q/A blocks of one FAQ page. */
export function parseFaq(body: string): { question: string; answer: string }[] {
  return parseBody(body)
    .filter((block): block is ContentBlock & { question: string; answer: string } =>
      block.type === 'qa' && Boolean(block.question) && Boolean(block.answer),
    )
    .map((block) => ({ question: block.question, answer: block.answer }));
}
