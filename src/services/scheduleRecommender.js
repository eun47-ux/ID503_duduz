const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;

export async function generateSingleProposal(calendarEvents, agentInfo, userProfile) {
  const prompt = `너는 사용자의 일정을 실질적으로 잡아주는 비서 '${agentInfo.name}'이야.
네가 담당하는 사용자의 핵심 가치관: "${agentInfo.desc}"
말투 및 제안 스타일 예시: ${agentInfo.msg.join(" ")}
사용자 고민: ${JSON.stringify(userProfile)}
사용자 기존 일정: ${JSON.stringify(calendarEvents)}

조건:
1. 메시지는 기존보다 '절반 이하'로 아주 짧고 간결하게 작성할 것 (1~2문장 이내).
2. 사용자의 고민, 기존 일정 사이의 시간 맥락, 그리고 너의 담당 가치관('${agentInfo.name}')을 적극적으로 엮어 언급할 것.
3. 단순 지시가 아닌 실제 외부 예약이나 구체적인 행동 일정을 제안할 것.
4. 기존 일정과 절대 겹치지 않는 빈 시간(1일~30일 중 하루 HH:MM)을 선택할 것.

반드시 아래 형식의 순수 JSON 구조 1개 객체만 반환:
{
  "date": 15,
  "time": "18:00",
  "message": "아주 짧고 맥락이 담긴 귀여운 제안 멘트 💬",
  "title": "짧은 제목 (예: 마사지 예약)"
}`;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${OPENAI_API_KEY}`
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: 'You respond with ONLY pure JSON. No text, no markdown.' },
        { role: 'user', content: prompt }
      ],
      max_tokens: 500,
      temperature: 0.8
    })
  });

  const data = await response.json();
  if (data.error) throw new Error(data.error.message);

  let content = data.choices[0].message.content.trim();
  content = content.replace(/^```json/m, '').replace(/```$/m, '').trim();
  return JSON.parse(content);
}
