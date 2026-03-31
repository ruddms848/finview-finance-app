'use client';

import { useState } from 'react';
import { FinancialItem, AIAnalysis as AIAnalysisType } from '@/lib/types';

interface Props {
  corpName: string;
  year: string;
  financialData: FinancialItem[];
  fsDivFilter: 'CFS' | 'OFS';
}

export default function AIAnalysis({ corpName, year, financialData, fsDivFilter }: Props) {
  const [analysis, setAnalysis] = useState<AIAnalysisType | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleAnalyze() {
    setLoading(true);
    setError('');
    setAnalysis(null);
    try {
      const filtered = financialData.filter((d) => d.fs_div === fsDivFilter);
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ corpName, financialData: filtered, year }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error ?? '분석 실패');
      }
      setAnalysis(json as AIAnalysisType);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'AI 분석 중 오류가 발생했습니다.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      {!analysis && !loading && (
        <div className="bg-gradient-to-br from-violet-50 to-indigo-50 rounded-2xl p-8 text-center border border-violet-100">
          <div className="w-16 h-16 bg-gradient-to-br from-violet-500 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          </div>
          <h3 className="text-lg font-bold text-gray-800 mb-2">AI 재무 분석</h3>
          <p className="text-sm text-gray-500 mb-6 max-w-sm mx-auto">
            Gemini AI가 {corpName}의 {year}년 재무 데이터를 분석해서<br />
            누구나 이해할 수 있게 쉽게 설명해드립니다.
          </p>
          <button
            onClick={handleAnalyze}
            className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white px-8 py-3 rounded-full
                       font-semibold shadow-md hover:shadow-lg hover:scale-105 transition-all duration-200"
          >
            AI 분석 시작하기
          </button>
        </div>
      )}

      {loading && (
        <div className="bg-white rounded-2xl p-8 text-center border border-gray-100 shadow-sm">
          <div className="flex flex-col items-center gap-4">
            <div className="relative w-16 h-16">
              <svg className="w-16 h-16 text-violet-200 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
                <path className="opacity-75" fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xl">🤖</span>
              </div>
            </div>
            <div>
              <p className="font-semibold text-gray-700">AI가 분석 중입니다...</p>
              <p className="text-sm text-gray-400 mt-1">재무 데이터를 쉽게 풀어쓰고 있어요 (10~20초 소요)</p>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className={`rounded-2xl p-5 border flex items-start gap-3 ${
          error.includes('쿼터') || error.includes('quota') || error.includes('429')
            ? 'bg-amber-50 border-amber-100'
            : 'bg-red-50 border-red-100'
        }`}>
          <span className="text-xl">{error.includes('쿼터') || error.includes('quota') ? '⏳' : '⚠️'}</span>
          <div className="flex-1">
            <p className={`font-semibold ${error.includes('쿼터') || error.includes('quota') ? 'text-amber-700' : 'text-red-700'}`}>
              {error.includes('쿼터') || error.includes('quota') ? 'AI 요청 한도 초과' : '분석 실패'}
            </p>
            <p className={`text-sm mt-1 ${error.includes('쿼터') || error.includes('quota') ? 'text-amber-600' : 'text-red-500'}`}>
              {error}
            </p>
            {(error.includes('쿼터') || error.includes('quota')) && (
              <p className="text-xs text-amber-500 mt-2">
                💡 무료 API 키는 분당 요청 수 제한이 있습니다. 1~2분 후 다시 시도해보세요.
              </p>
            )}
            <button onClick={handleAnalyze}
              className="mt-3 text-sm font-semibold underline hover:no-underline text-gray-600">
              다시 시도하기
            </button>
          </div>
        </div>
      )}

      {analysis && (
        <div className="space-y-4">
          {/* 전체 요약 */}
          <div className="bg-gradient-to-br from-violet-600 to-indigo-700 rounded-2xl p-6 text-white shadow-lg">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xl">📊</span>
              <h3 className="font-bold text-lg">{corpName} {year}년 요약</h3>
            </div>
            <p className="text-violet-100 leading-relaxed text-sm">{analysis.summary}</p>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {/* 강점 */}
            <div className="bg-emerald-50 rounded-2xl p-5 border border-emerald-100">
              <h4 className="font-bold text-emerald-700 mb-3 flex items-center gap-2">
                <span className="text-lg">💪</span> 잘하고 있는 점
              </h4>
              <ul className="space-y-2">
                {analysis.strengths.map((s, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-emerald-800">
                    <span className="text-emerald-500 mt-0.5 flex-shrink-0">✓</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* 약점 */}
            <div className="bg-amber-50 rounded-2xl p-5 border border-amber-100">
              <h4 className="font-bold text-amber-700 mb-3 flex items-center gap-2">
                <span className="text-lg">⚠️</span> 주의할 점
              </h4>
              <ul className="space-y-2">
                {analysis.weaknesses.map((w, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-amber-800">
                    <span className="text-amber-500 mt-0.5 flex-shrink-0">!</span>
                    <span>{w}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 주요 지표 */}
          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
            <h4 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
              <span className="text-lg">📈</span> 주요 지표 해석
            </h4>
            <div className="grid gap-3">
              {analysis.keyMetrics.map((m, i) => (
                <div key={i} className="flex gap-4 p-3 bg-gray-50 rounded-xl">
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                      <span className="text-sm font-bold text-blue-600">{i + 1}</span>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <span className="font-semibold text-gray-700 text-sm">{m.name}</span>
                      <span className="font-bold text-blue-600">{m.value}</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">{m.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 결론 */}
          <div className="bg-blue-50 rounded-2xl p-5 border border-blue-100">
            <h4 className="font-bold text-blue-700 mb-2 flex items-center gap-2">
              <span className="text-lg">💡</span> 핵심 포인트
            </h4>
            <p className="text-sm text-blue-800 leading-relaxed">{analysis.conclusion}</p>
          </div>

          <button
            onClick={handleAnalyze}
            className="w-full py-3 rounded-xl border-2 border-violet-200 text-violet-600 font-semibold
                       text-sm hover:bg-violet-50 transition-colors"
          >
            🔄 다시 분석하기
          </button>
        </div>
      )}
    </div>
  );
}
