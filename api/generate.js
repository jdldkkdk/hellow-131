export default async function handler(req, res) {
  // POST 요청만 허용
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { prompt } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: '내용물 정보가 입력되지 않았습니다.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: 'GEMINI_API_KEY 환경변수가 설정되지 않았습니다.' });
  }

  try {
    const systemInstruction = `너는 자판기 관리 AI 시스템인 'seven'이다. 
사용자가 입력한 자판기 내용물 정보를 분석하여, 다음 형식으로 명확하게 정리해라:
1. 입력된 내용물 요약 및 점검
2. 보충이 필요한 품목 또는 특이사항(품절, 유통기한 등)
3. 관리자에게 전달할 수신 메시지(최종 보고서)`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: `${systemInstruction}\n\n[사용자 입력 내용]:\n${prompt}`
                }
              ]
            }
          ]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      const errorMessage = data.error?.message || 'Gemini API 호출에 실패했습니다.';
      return res.status(response.status).json({ error: errorMessage });
    }

    const generatedText = data.candidates?.[0]?.content?.parts?.[0]?.text || '결과를 생성할 수 없습니다.';

    return res.status(200).json({ result: generatedText });
  } catch (error) {
    return res.status(500).json({ error: error.message || '서버 내부 오류가 발생했습니다.' });
  }
}
