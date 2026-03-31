import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const corpCode = searchParams.get('corpCode');
  const bsnsYear = searchParams.get('bsnsYear');
  const reprtCode = searchParams.get('reprtCode') ?? '11011';

  if (!corpCode || !bsnsYear) {
    return NextResponse.json(
      { error: '필수 파라미터(corpCode, bsnsYear)가 누락되었습니다.' },
      { status: 400 }
    );
  }

  const apiKey = process.env.OPENDART_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: 'OpenDART API 키가 설정되지 않았습니다.' },
      { status: 500 }
    );
  }

  try {
    const url = new URL('https://opendart.fss.or.kr/api/fnlttSinglAcnt.json');
    url.searchParams.set('crtfc_key', apiKey);
    url.searchParams.set('corp_code', corpCode);
    url.searchParams.set('bsns_year', bsnsYear);
    url.searchParams.set('reprt_code', reprtCode);

    const response = await fetch(url.toString(), {
      next: { revalidate: 3600 },
    });

    if (!response.ok) {
      throw new Error(`OpenDART API 응답 오류: ${response.status}`);
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('OpenDART API error:', error);
    return NextResponse.json(
      { error: '재무 데이터를 불러오는 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
