const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;

export async function parseCalendarImage(base64Image) {
  const imageUrl = base64Image.startsWith('data:image') 
    ? base64Image 
    : `data:image/jpeg;base64,${base64Image}`;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${OPENAI_API_KEY}`
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      response_format: { type: "json_object" },
      messages: [
        {
          role: 'system',
          content: 'You extract scheduled events from images. You MUST return a JSON object with a single key "events" containing an array of objects. Each object must have: "title" (string), "date" (integer, Day of the month ONLY, 1-31), "time" (string, HH:MM). Additionally, add "valueType" (lowercase string): classify the event strictly into exactly one of ["career", "health", "social", "love", "family", "selfcare", "fun"]. If it does not fit any, use "none".'
        },
        {
          role: 'user',
          content: [
            { type: 'text', text: 'Extract all scheduled events from this calendar.' },
            { type: 'image_url', image_url: { url: imageUrl } }
          ]
        }
      ],
      max_tokens: 1500,
      temperature: 0.1
    })
  });

  const data = await response.json();
  if (data.error) {
    console.error("OpenAI API Error details:", data.error);
    throw new Error(data.error.message);
  }

  const content = data.choices[0].message.content;
  console.log("Raw OpenAI Response:", content); // 빠른 디버깅용
  
  const parsed = JSON.parse(content);
  return parsed.events || [];
}

export async function generateSingleProposal(calendarEvents, agentInfo, userProfile) {
  const prompt = `너는 사용자의 일정을 실질적으로 잡아주는 애완 비서 요정 '${agentInfo.name}'이야.
성격: ${agentInfo.msg.join(" ")}
사용자 고민: ${JSON.stringify(userProfile)}
사용자 기존 일정: ${JSON.stringify(calendarEvents)}

조건:
1. 메시지는 기존보다 '절반 이하'로 아주 짧고 간결하게 작성할 것 (1~2문장 이내).
2. 사용자의 고민과 '기존 일정 사이의 시간 맥락'을 적극적으로 언급할 것. (예: "금요일 A 미팅이랑 B 약속 사이에 시간 비지? 그 사이 시간에 마사지 1시간 예약해둘까?", "프로젝트 고민 많지? 15일 저녁에 시간 널널하길래 요가 클래스 찾아봤어!")
3. 단순 지시가 아닌 실제 외부 예약이나 행동 일정을 제안할 것.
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
