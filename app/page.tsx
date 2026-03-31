import SearchBar from '@/components/SearchBar';

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col">
      {/* 헤더 */}
      <div className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
            <span className="text-white text-sm font-bold">F</span>
          </div>
          <span className="font-bold text-gray-800 text-lg">FinView</span>
        </div>
        <span className="text-xs text-gray-400">데이터 출처: OpenDART</span>
      </div>

      {/* 히어로 */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-20">
        <div className="text-center mb-12 max-w-2xl">
          <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 text-xs font-semibold px-3 py-1.5 rounded-full mb-6 border border-blue-100">
            <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
            실시간 공시 데이터 기반
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 mb-4 leading-tight">
            재무 데이터를<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
              누구나 쉽게
            </span>
          </h1>
          <p className="text-gray-500 text-lg leading-relaxed">
            기업 이름을 검색하면 재무 현황을 차트로 보여주고,<br className="hidden sm:block" />
            AI가 쉬운 말로 분석해드립니다.
          </p>
        </div>

        <SearchBar />

        <p className="mt-6 text-xs text-gray-400">
          예시: 삼성전자, 카카오, 현대자동차, LG전자
        </p>

        {/* 기능 소개 */}
        <div className="mt-20 grid sm:grid-cols-3 gap-6 max-w-3xl w-full">
          {[
            {
              icon: '🔍',
              title: '기업 검색',
              desc: '5,000개 이상의 상장·비상장 기업을 빠르게 검색하세요.',
            },
            {
              icon: '📊',
              title: '차트 시각화',
              desc: '재무상태표·손익계산서를 알기 쉬운 차트로 확인하세요.',
            },
            {
              icon: '🤖',
              title: 'AI 분석',
              desc: 'Gemini AI가 재무 데이터를 쉬운 말로 풀어서 설명해드립니다.',
            },
          ].map((feat) => (
            <div key={feat.title} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 text-center">
              <div className="text-3xl mb-3">{feat.icon}</div>
              <h3 className="font-bold text-gray-800 mb-2">{feat.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{feat.desc}</p>
            </div>
          ))}
        </div>
      </div>

      <footer className="text-center py-6 text-xs text-gray-300 border-t border-gray-100">
        FinView · 본 서비스는 금융감독원 OpenDART 공공 API를 활용합니다 · 투자 참고용, 투자 권유 아님
      </footer>
    </main>
  );
}
