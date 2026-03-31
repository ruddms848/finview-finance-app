'use client';

import { useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, ComposedChart, Line,
} from 'recharts';
import { FinancialItem } from '@/lib/types';

interface Props {
  data: FinancialItem[];
  fsDivFilter: 'CFS' | 'OFS';
  year: string;
}

function parseAmount(str: string | undefined): number {
  if (!str || str === '-') return 0;
  return parseInt(str.replace(/,/g, ''), 10) || 0;
}

function toTril(n: number): number {
  return Math.round((n / 1_000_000_000_000) * 10) / 10;
}

function formatYAxis(value: number): string {
  if (Math.abs(value) >= 1000) return `${(value / 1000).toFixed(0)}천조`;
  if (Math.abs(value) >= 1) return `${value}조`;
  return `${(value * 10000).toFixed(0)}억`;
}

const CustomTooltip = ({
  active, payload, label,
}: {
  active?: boolean;
  payload?: { name: string; value: number; color: string }[];
  label?: string;
}) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-3 text-sm">
      <p className="font-semibold text-gray-700 mb-2">{label}</p>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2 mb-1">
          <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: p.color }} />
          <span className="text-gray-500">{p.name}:</span>
          <span className="font-bold text-gray-800">{p.value.toFixed(1)}조원</span>
        </div>
      ))}
    </div>
  );
};

export default function FinancialCharts({ data, fsDivFilter, year }: Props) {
  const [tab, setTab] = useState<'BS' | 'IS'>('BS');

  const filtered = data.filter((d) => d.fs_div === fsDivFilter);

  function getAmount(accountNm: string, period: 'thstrm' | 'frmtrm' | 'bfefrmtrm'): number {
    const item = filtered.find((d) => d.account_nm === accountNm && d.sj_div === (tab === 'IS' ? 'IS' : 'BS'));
    if (!item) return 0;
    if (period === 'thstrm') return toTril(parseAmount(item.thstrm_amount));
    if (period === 'frmtrm') return toTril(parseAmount(item.frmtrm_amount));
    return toTril(parseAmount(item.bfefrmtrm_amount));
  }

  const prevYear = String(parseInt(year) - 1);
  const prev2Year = String(parseInt(year) - 2);

  const bsData = [
    {
      name: '자산총계',
      [year]: getAmount('자산총계', 'thstrm'),
      [prevYear]: getAmount('자산총계', 'frmtrm'),
      [prev2Year]: getAmount('자산총계', 'bfefrmtrm'),
    },
    {
      name: '부채총계',
      [year]: getAmount('부채총계', 'thstrm'),
      [prevYear]: getAmount('부채총계', 'frmtrm'),
      [prev2Year]: getAmount('부채총계', 'bfefrmtrm'),
    },
    {
      name: '자본총계',
      [year]: getAmount('자본총계', 'thstrm'),
      [prevYear]: getAmount('자본총계', 'frmtrm'),
      [prev2Year]: getAmount('자본총계', 'bfefrmtrm'),
    },
  ];

  const isItems = filtered.filter((d) => d.sj_div === 'IS');
  function getISAmount(accountNm: string, period: 'thstrm' | 'frmtrm' | 'bfefrmtrm'): number {
    const candidates = isItems.filter((d) => d.account_nm.includes(accountNm.replace('(손실)', '').trim()));
    const item = candidates[0];
    if (!item) return 0;
    if (period === 'thstrm') return toTril(parseAmount(item.thstrm_amount));
    if (period === 'frmtrm') return toTril(parseAmount(item.frmtrm_amount));
    return toTril(parseAmount(item.bfefrmtrm_amount));
  }

  const isData = [
    {
      name: '매출액',
      [year]: getISAmount('매출액', 'thstrm'),
      [prevYear]: getISAmount('매출액', 'frmtrm'),
      [prev2Year]: getISAmount('매출액', 'bfefrmtrm'),
    },
    {
      name: '영업이익',
      [year]: getISAmount('영업이익', 'thstrm'),
      [prevYear]: getISAmount('영업이익', 'frmtrm'),
      [prev2Year]: getISAmount('영업이익', 'bfefrmtrm'),
    },
    {
      name: '당기순이익',
      [year]: getISAmount('당기순이익', 'thstrm'),
      [prevYear]: getISAmount('당기순이익', 'frmtrm'),
      [prev2Year]: getISAmount('당기순이익', 'bfefrmtrm'),
    },
  ];

  const hasBfefrmtrm = filtered.some((d) => d.bfefrmtrm_amount && d.bfefrmtrm_amount !== '-' && d.bfefrmtrm_amount !== '');

  const chartData = tab === 'BS' ? bsData : isData;

  const summaryItems = tab === 'BS'
    ? [
        { label: '자산총계', value: getAmount('자산총계', 'thstrm'), color: 'bg-blue-500' },
        { label: '부채총계', value: getAmount('부채총계', 'thstrm'), color: 'bg-red-400' },
        { label: '자본총계', value: getAmount('자본총계', 'thstrm'), color: 'bg-emerald-500' },
      ]
    : [
        { label: '매출액', value: getISAmount('매출액', 'thstrm'), color: 'bg-blue-500' },
        { label: '영업이익', value: getISAmount('영업이익', 'thstrm'), color: 'bg-violet-500' },
        { label: '당기순이익', value: getISAmount('당기순이익', 'thstrm'), color: 'bg-emerald-500' },
      ];

  return (
    <div className="space-y-6">
      {/* 탭 */}
      <div className="flex gap-2">
        {(['BS', 'IS'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-5 py-2 rounded-full text-sm font-semibold transition-all ${
              tab === t
                ? 'bg-blue-600 text-white shadow-md'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {t === 'BS' ? '재무상태표' : '손익계산서'}
          </button>
        ))}
      </div>

      {/* 요약 카드 */}
      <div className="grid grid-cols-3 gap-4">
        {summaryItems.map((item) => (
          <div key={item.label} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
            <div className={`w-3 h-3 rounded-full ${item.color} mb-2`} />
            <p className="text-xs text-gray-500 mb-1">{year}년 {item.label}</p>
            <p className="text-xl font-bold text-gray-800">
              {item.value === 0 ? '-' : `${item.value}조원`}
            </p>
          </div>
        ))}
      </div>

      {/* 차트 */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-sm font-semibold text-gray-500 mb-4 uppercase tracking-wide">
          {tab === 'BS' ? '재무상태표 연도별 비교 (조원)' : '손익계산서 연도별 비교 (조원)'}
        </h3>
        <ResponsiveContainer width="100%" height={320}>
          {tab === 'IS' ? (
            <ComposedChart data={chartData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 13, fill: '#6b7280' }} />
              <YAxis tickFormatter={formatYAxis} tick={{ fontSize: 11, fill: '#9ca3af' }} width={55} />
              <Tooltip content={<CustomTooltip />} />
              <Legend iconType="circle" iconSize={8} />
              <Bar dataKey={year} name={`${year}년`} fill="#3b82f6" radius={[6, 6, 0, 0]} barSize={28} />
              <Bar dataKey={prevYear} name={`${prevYear}년`} fill="#93c5fd" radius={[6, 6, 0, 0]} barSize={28} />
              {hasBfefrmtrm && (
                <Bar dataKey={prev2Year} name={`${prev2Year}년`} fill="#dbeafe" radius={[6, 6, 0, 0]} barSize={28} />
              )}
              <Line type="monotone" dataKey={year} name={`${year}년 추이`} stroke="#1d4ed8" dot={false} strokeWidth={2} hide />
            </ComposedChart>
          ) : (
            <BarChart data={chartData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 13, fill: '#6b7280' }} />
              <YAxis tickFormatter={formatYAxis} tick={{ fontSize: 11, fill: '#9ca3af' }} width={55} />
              <Tooltip content={<CustomTooltip />} />
              <Legend iconType="circle" iconSize={8} />
              <Bar dataKey={year} name={`${year}년`} fill="#3b82f6" radius={[6, 6, 0, 0]} />
              <Bar dataKey={prevYear} name={`${prevYear}년`} fill="#93c5fd" radius={[6, 6, 0, 0]} />
              {hasBfefrmtrm && (
                <Bar dataKey={prev2Year} name={`${prev2Year}년`} fill="#dbeafe" radius={[6, 6, 0, 0]} />
              )}
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* 상세 테이블 */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-50">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">상세 계정 데이터</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-6 py-3 text-left font-semibold text-gray-500">계정명</th>
                <th className="px-4 py-3 text-right font-semibold text-gray-500">{year}년</th>
                <th className="px-4 py-3 text-right font-semibold text-gray-500">{prevYear}년</th>
                {hasBfefrmtrm && (
                  <th className="px-4 py-3 text-right font-semibold text-gray-500">{prev2Year}년</th>
                )}
              </tr>
            </thead>
            <tbody>
              {filtered
                .filter((d) => d.sj_div === tab)
                .sort((a, b) => parseInt(a.ord) - parseInt(b.ord))
                .map((item, idx) => (
                  <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}>
                    <td className="px-6 py-3 font-medium text-gray-700">{item.account_nm}</td>
                    <td className="px-4 py-3 text-right text-gray-600 font-mono text-xs">
                      {item.thstrm_amount ? `${item.thstrm_amount}원` : '-'}
                    </td>
                    <td className="px-4 py-3 text-right text-gray-400 font-mono text-xs">
                      {item.frmtrm_amount ? `${item.frmtrm_amount}원` : '-'}
                    </td>
                    {hasBfefrmtrm && (
                      <td className="px-4 py-3 text-right text-gray-300 font-mono text-xs">
                        {item.bfefrmtrm_amount ? `${item.bfefrmtrm_amount}원` : '-'}
                      </td>
                    )}
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
