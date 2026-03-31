import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { FinancialItem } from '@/lib/types';

// 쿼터 초과 시 순서대로 fallback (실제 사용 가능한 모델만)
const MODEL_PRIORITY = [
  'gemini-2.5-flash',
  'gemini-2.0-flash',
  'gemini-2.0-flash-lite',
  'gemini-flash-lite-latest',
];

export async function POST(request: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: 'Gemini API 키가 설정되지 않았습니다.' },
      { status: 500 }
    );
  }

  try {
    const {
      corpName,
      financialData,
      year,
    }: { corpName: string; financialData: FinancialItem[]; year: string } =
      await request.json();

    const simplified = financialData.map((item) => ({
      구분: item.sj_nm,
      계정명: item.account_nm,
      당기금액: item.thstrm_amount,
      전기금액: item.frmtrm_amount,
      전전기금액: item.bfefrmtrm_amount ?? '-',
      통화: item.currency,
    }));

    const prompt = `당신은 친절한 재무 분석 전문가입니다.
아래는 ${corpName}의 ${year}년 재무제표 주요 계정 데이터입니다.

${JSON.stringify(simplified, null, 2)}

위 데이터를 바탕으로 다음 JSON 형식으로만 응답해주세요. 마크다운 코드블록 없이 순수 JSON만 출력하세요.
금액 단위는 원(KRW)이며, 조/억 단위로 변환해서 설명해주세요.
초등학생도 이해할 수 있는 쉬운 말로 작성해주세요.

{
  "summary": "3~4문장으로 이 회사의 전반적인 재무 상황을 쉽게 설명",
  "strengths": ["잘하고 있는 점 1", "잘하고 있는 점 2", "잘하고 있는 점 3"],
  "weaknesses": ["주의할 점 또는 아쉬운 점 1", "주의할 점 또는 아쉬운 점 2"],
  "keyMetrics": [
    { "name": "지표 이름", "value": "수치 (예: 58.8조원)", "description": "이 수치가 좋은지 나쁜지, 왜 중요한지 쉽게 설명" }
  ],
  "conclusion": "이 회사에 대해 일반인이 알아두면 좋을 핵심 포인트 2~3문장"
}`;

    const genAI = new GoogleGenerativeAI(apiKey);
    let responseText = '';
    let lastError: unknown = null;

    for (const modelName of MODEL_PRIORITY) {
      try {
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent(prompt);
        responseText = result.response.text().trim();
        break;
      } catch (err) {
        lastError = err;
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes('429') || msg.toLowerCase().includes('quota')) {
          console.warn(`[Gemini] ${modelName} 쿼터 초과, 다음 모델 시도...`);
          continue;
        }
        throw err;
      }
    }

    if (!responseText) {
      const msg = lastError instanceof Error ? lastError.message : '알 수 없는 오류';
      return NextResponse.json(
        { error: `AI 모델 쿼터를 초과했습니다. 잠시 후 다시 시도해주세요. (${msg.slice(0, 80)})` },
        { status: 429 }
      );
    }

    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('JSON 형식의 응답을 파싱할 수 없습니다.');
    }

    const analysis = JSON.parse(jsonMatch[0]);
    return NextResponse.json(analysis);
  } catch (error) {
    console.error('Gemini API error:', error);
    const msg = error instanceof Error ? error.message : '';
    const userMsg = msg.includes('429') || msg.toLowerCase().includes('quota')
      ? 'AI 모델 쿼터를 초과했습니다. 잠시 후 다시 시도해주세요.'
      : 'AI 분석 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.';
    return NextResponse.json({ error: userMsg }, { status: 500 });
  }
}
