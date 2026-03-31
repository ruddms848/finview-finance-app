'use client';

import { Suspense, useState, useEffect, useCallback } from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import FinancialCharts from '@/components/FinancialCharts';
import AIAnalysis from '@/components/AIAnalysis';
import { FinancialItem, FinancialResponse } from '@/lib/types';

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: CURRENT_YEAR - 2015 + 1 }, (_, i) =>
  String(CURRENT_YEAR - i)
);
const REPORT_CODES = [
  { value: '11011', label: '사업보고서 (연간)' },
  { value: '11012', label: '반기보고서 (6월)' },
  { value: '11013', label: '1분기보고서 (3월)' },
  { value: '11014', label: '3분기보고서 (9월)' },
];

function CompanyContent() {
  const params = useParams<{ corpCode: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();

  const corpCode = params.corpCode;
  const corpName = searchParams.get('name') ?? corpCode;
  const stockCode = searchParams.get('stock') ?? '';

  const [year, setYear] = useState(String(CURRENT_YEAR - 1));
  const [reprtCode, setReprtCode] = useState('11011');
  const [fsDivFilter, setFsDivFilter] = useState<'CFS' | 'OFS'>('CFS');

  const [data, setData] = useState<FinancialItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasCFS, setHasCFS] = useState(true);
  const [hasOFS, setHasOFS] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    setData([]);
    try {
      const url = `/api/financial?corpCode=${corpCode}&bsnsYear=${year}&reprtCode=${reprtCode}`;
      const res = await fetch(url);
      const json: FinancialResponse = await res.json();

      if (json.status === '000' && json.list?.length) {
        setData(json.list);
        const cfs = json.list.some((d) => d.fs_div === 'CFS');
        const ofs = json.list.some((d) => d.fs_div === 'OFS');
        setHasCFS(cfs);
        setHasOFS(ofs);
        if (!cfs && ofs) setFsDivFilter('OFS');
        else if (cfs) setFsDivFilter('CFS');
      } else {
        if (json.status === '013') {
          setError('해당 연도·분기의 데이터가 없습니다. 연도나 보고서 유형을 변경해보세요.');
        } else {
          setError(json.message || '데이터를 불러오지 못했습니다.');
        }
      }
    } catch {
      setError('네트워크 오류가 발생했습니다. 잠시 후 다시 시도해주세요.');
    } finally {
      setLoading(false);
    }
  }, [corpCode, year, reprtCode]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 상단 네비 */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-40 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-3">
          <button
            onClick={() => router.push('/')}
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            검색으로
          </button>
          <span className="text-gray-200">|</span>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
              <span className="text-white text-xs font-bold">F</span>
            </div>
            <span className="font-bold text-gray-700 text-sm">FinView</span>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        {/* 기업 헤더 */}
        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-6 sm:p-8 text-white shadow-lg">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold mb-1">{corpName}</h1>
              <div className="flex flex-wrap gap-2 mt-2">
                <span className="text-xs bg-white/20 rounded-full px-3 py-1 font-mono">
                  고유번호: {corpCode}
                </span>
                {stockCode && (
                  <span className="text-xs bg-white/20 rounded-full px-3 py-1 font-mono">
                    종목코드: {stockCode}
                  </span>
                )}
              </div>
            </div>
            <div className="text-right">
              <p className="text-blue-200 text-xs mb-1">데이터 출처</p>
              <p className="text-white text-sm font-semibold">금융감독원 OpenDART</p>
            </div>
          </div>
        </div>

        {/* 필터 컨트롤 */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-4">조회 조건</h2>
          <div className="flex flex-wrap gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-gray-500">사업연도</label>
              <select
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold
                           text-gray-700 bg-white focus:outline-none focus:border-blue-400
                           focus:ring-2 focus:ring-blue-100 cursor-pointer"
              >
                {YEARS.map((y) => (
                  <option key={y} value={y}>{y}년</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-gray-500">보고서 유형</label>
              <select
                value={reprtCode}
                onChange={(e) => setReprtCode(e.target.value)}
                className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold
                           text-gray-700 bg-white focus:outline-none focus:border-blue-400
                           focus:ring-2 focus:ring-blue-100 cursor-pointer"
              >
                {REPORT_CODES.map((r) => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-gray-500">재무제표 종류</label>
              <div className="flex rounded-xl border border-gray-200 overflow-hidden">
                {(['CFS', 'OFS'] as const).map((fs) => (
                  <button
                    key={fs}
                    onClick={() => setFsDivFilter(fs)}
                    disabled={fs === 'CFS' ? !hasCFS : !hasOFS}
                    className={`px-4 py-2.5 text-sm font-semibold transition-colors
                      ${fsDivFilter === fs
                        ? 'bg-blue-600 text-white'
                        : 'bg-white text-gray-600 hover:bg-gray-50'
                      }
                      disabled:opacity-30 disabled:cursor-not-allowed`}
                  >
                    {fs === 'CFS' ? '연결' : '개별'}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 로딩 */}
        {loading && (
          <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-gray-100">
            <svg className="w-10 h-10 text-blue-500 animate-spin mx-auto mb-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            <p className="text-gray-500 font-medium">재무 데이터를 불러오는 중...</p>
            <p className="text-gray-400 text-sm mt-1">OpenDART에서 {year}년 데이터를 가져오고 있습니다</p>
          </div>
        )}

        {/* 에러 */}
        {!loading && error && (
          <div className="bg-white rounded-2xl p-8 text-center shadow-sm border border-gray-100">
            <div className="text-5xl mb-4">😕</div>
            <p className="font-bold text-gray-700 text-lg mb-2">데이터를 찾을 수 없습니다</p>
            <p className="text-gray-500 text-sm mb-6 max-w-sm mx-auto">{error}</p>
            <button
              onClick={fetchData}
              className="bg-blue-600 text-white px-6 py-2.5 rounded-full text-sm font-semibold
                         hover:bg-blue-700 transition-colors"
            >
              다시 시도하기
            </button>
          </div>
        )}

        {/* 차트 & AI 분석 */}
        {!loading && data.length > 0 && (
          <>
            <section>
              <h2 className="text-base font-bold text-gray-700 mb-4 flex items-center gap-2">
                <span className="w-1 h-5 bg-blue-600 rounded-full" />
                재무 데이터 시각화
                <span className="text-xs font-normal text-gray-400 ml-1">
                  · {fsDivFilter === 'CFS' ? '연결재무제표' : '재무제표'} · {year}년
                </span>
              </h2>
              <FinancialCharts data={data} fsDivFilter={fsDivFilter} year={year} />
            </section>

            <section>
              <h2 className="text-base font-bold text-gray-700 mb-4 flex items-center gap-2">
                <span className="w-1 h-5 bg-violet-600 rounded-full" />
                AI 재무 분석
                <span className="text-xs font-normal text-gray-400 ml-1">· Gemini 2.0 Flash</span>
              </h2>
              <AIAnalysis
                corpName={corpName}
                year={year}
                financialData={data}
                fsDivFilter={fsDivFilter}
              />
            </section>
          </>
        )}
      </div>

      <footer className="text-center py-6 text-xs text-gray-300 border-t border-gray-100 mt-8">
        FinView · 본 서비스는 금융감독원 OpenDART 공공 API를 활용합니다 · 투자 참고용, 투자 권유 아님
      </footer>
    </div>
  );
}

export default function CompanyPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <svg className="w-10 h-10 text-blue-500 animate-spin" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      </div>
    }>
      <CompanyContent />
    </Suspense>
  );
}
