import { XMLParser } from 'fast-xml-parser';
import fs from 'fs';
import path from 'path';
import { Corp } from './types';

let cachedCorps: Corp[] | null = null;

function getAllCorps(): Corp[] {
  if (cachedCorps) return cachedCorps;

  const filePath = path.join(process.cwd(), 'public', 'corp.xml');
  const xmlContent = fs.readFileSync(filePath, 'utf-8');

  const parser = new XMLParser({
    parseTagValue: false,
    ignoreAttributes: false,
    isArray: (name) => name === 'list',
  });

  const parsed = parser.parse(xmlContent);
  const lists: Record<string, string>[] = parsed?.result?.list ?? [];

  cachedCorps = lists.map((item) => ({
    corp_code: String(item.corp_code ?? '').padStart(8, '0'),
    corp_name: String(item.corp_name ?? ''),
    corp_eng_name: String(item.corp_eng_name ?? ''),
    stock_code: String(item.stock_code ?? ''),
    modify_date: String(item.modify_date ?? ''),
  }));

  return cachedCorps;
}

export function searchCorps(query: string, limit = 20): Corp[] {
  if (!query.trim()) return [];

  const allCorps = getAllCorps();
  const q = query.trim().toLowerCase();

  const exact: Corp[] = [];
  const partial: Corp[] = [];

  for (const corp of allCorps) {
    const nameKo = corp.corp_name.toLowerCase();
    const nameEn = corp.corp_eng_name.toLowerCase();
    if (nameKo.startsWith(q) || nameEn.startsWith(q)) {
      exact.push(corp);
    } else if (nameKo.includes(q) || nameEn.includes(q)) {
      partial.push(corp);
    }
    if (exact.length + partial.length >= limit * 2) break;
  }

  return [...exact, ...partial].slice(0, limit);
}
