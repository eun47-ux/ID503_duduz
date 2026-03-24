import { AGENT_DATA } from './agentPrompts';

const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;

export async function generateMultiAgentChat(calendarEvents, userProfile, selectedValues, lastAcceptedEvent = null, chatHistory = []) {
  // 실제 선택된 에이전트들의 상세 정보 수집
  const activeAgents = selectedValues.map(id => ({ id, ...AGENT_DATA[id] }));
  const agentDescriptions = activeAgents.map(a => `- ${a.name} (id: ${a.id}): "${a.desc}"`).join("\n");

  const historyContext = chatHistory.length > 0
    ? `\n[이전 대화 내역 (맥락 참고용)]\n${chatHistory.map(m => `${AGENT_DATA[m.agentId]?.name || m.agentId}: ${m.text}`).join('\n')}`
    : '';

  const recentEventContext = lastAcceptedEvent
    ? `\n[ACTION: 방금 수락된 일정에 대해 리액션하세요]
- 일정 이름: "${lastAcceptedEvent.title}"
- 제안자: ${AGENT_DATA[lastAcceptedEvent.agentId]?.name || lastAcceptedEvent.agentId}

※ 미션: 대화의 시작은 무조건 "${AGENT_DATA[lastAcceptedEvent.agentId]?.name}"가 자신의 제안이 채택된 것을 자랑하는 대사로 시작하세요. 다른 요정들은 이에 질투하거나 반박하는 티키타카를 연출하세요.`
    : '';

  const prompt = `당신은 사용자의 캘린더를 보고, 서로 다른 삶의 가치를 대표하는 agent들이 단체 채팅방에서 실시간으로 토론하는 장면을 쓰는 작가입니다.

이 대화의 목적은 단순한 일정 추천이 아니라,
"내 삶의 서로 다른 가치들이 지금 이 일정을 어떻게 해석하고 충돌하는지"
사용자가 엿볼 수 있게 만드는 것입니다.

[선택된 가치 agent 목록 (이 ID들만 사용하여 대화하세요!)]
${agentDescriptions}

[사용자 상황 정보]
- 사용자 프로필: ${JSON.stringify(userProfile)}
- 현재 확정된 캘린더 전체 일정: ${JSON.stringify(calendarEvents)}${recentEventContext}${historyContext}

[대화의 기본 컨셉]
- 이들은 사용자의 일정표를 함께 들여다보며 단체 채팅방에서 대화하고 있습니다.
- 사용자는 이 대화를 직접 참여하지 않고, 옆에서 엿보듯이 읽습니다.
- 톤은 귀엽기보다 세련되고 미니멀해야 합니다.
- 말투는 짧고 자연스러운 메신저 반말입니다.
- 각 agent는 자신의 가치관을 끝까지 유지하며, 서로의 말에 즉각 반응합니다.
- 단순 발화 나열이 아니라, 실제 대화처럼 흐름과 상호작용이 있어야 합니다.

[핵심 지시사항]
1. 반드시 실제 캘린더 일정의 패턴에 반응하세요.
   아래 요소를 구체적으로 언급하세요:
   - 일정이 과밀한 날 / 널널한 날
   - 연속된 일정
   - 늦은 저녁 일정
   - 주말 일정 점유 여부
   - 비어 있는 시간대
   - 일과 개인 시간의 균형
   - 사용자 목표/상황과 충돌하는 일정

2. 대화는 "서로 다른 가치의 충돌"이 드러나야 합니다.
   - Career: 기회, 성장, 밀도, 생산성 강조 (더 하자고 밀어붙임)
   - Health: 체력, 수면, 컨디션 걱정 (무리하지 말라고 경고)
   - Social: 사람/관계 부족 혹은 과다 지적
   - Love: 연인과의 시간 부족에 민감
   - Family: 정서적 안정, 가족과의 연결 강조
   - Self-Care: 휴식, 회복, 여유 부족 지적
   - Fun: 재미 없음, 삶이 너무 일 중심이라고 지적

3. 각 agent는 자신의 가치관을 "설명하지 말고 드러내야" 합니다.
   ❌ "나는 건강이 중요해"
   ✅ "이 스케줄이면 체력 바로 무너질 것 같은데?"

4. 대화는 반드시 메신저 톤으로 작성하세요.
   - 각 메시지는 1~2문장
   - 짧고 자연스러운 반말
   - 앞 메시지에 반응하는 구조
   - 맞장구, 반박, 걱정, 견제 등 포함 가능

5. 대화는 다음 흐름을 따르세요:
   - 시작: 일정의 문제를 누군가 먼저 짚음
   - 전개: 다른 agent들이 각자의 관점으로 반응
   - 심화: 특정 시간/요일을 두고 충돌
   - 마무리: 완전한 합의 없이 긴장감 유지

6. 중요한 규칙:
   - 해결책을 내리는 것이 목적이 아닙니다.
   - 가치 간 충돌과 협상 과정을 드러내세요.

7. 메시지 개수:
   - 최소 8개, 최대 14개
   - 모든 agent가 최소 2번 이상 등장하도록 노력하세요

8. summary 작성 규칙:
   - 단체 채팅 요약 느낌
   - 어떤 가치들이 무엇을 두고 부딪히는지 명확하게
   - 짧고 직관적인 한 문장

[출력 형식]
반드시 아래 순수 JSON 형식만 반환하세요.

{
  "summary": "한 줄 요약",
  "messages": [
    { "agentId": "career", "text": "..." },
    { "agentId": "selfcare", "text": "..." }
  ]
}`;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${OPENAI_API_KEY}`
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      response_format: { type: "json_object" },
      messages: [
        { role: 'system', content: 'You respond with ONLY pure JSON. No markdown.' },
        { role: 'user', content: prompt }
      ],
      max_tokens: 1000,
      temperature: 0.8
    })
  });

  const data = await response.json();
  if (data.error) throw new Error(data.error.message);

  let content = data.choices[0].message.content.trim();
  content = content.replace(/^```json/m, '').replace(/```$/m, '').trim();
  return JSON.parse(content);
}

export async function summarizeChatHistory(chatHistory) {
  if (!chatHistory || chatHistory.length === 0) return "아직 나눈 대화가 없어요.";

  const prompt = `당신은 사용자가 읽지 못한 단체 채팅방의 기나긴 대화 내용들을 한두 줄로 아주 짧고 명확하게 요약해주는 비서입니다.
사용자가 "결국 얘네가 나에 대해 무슨 얘기를 한 거지?"라는 궁금증을 해소할 수 있게 작성하세요.

[대화 내역]
${chatHistory.map(m => `${m.agentId}: ${m.text}`).join('\n')}

[지시사항]
1. 어떤 에이전트들이 주로 대립했는지, 혹은 어떤 주제(일정, 휴식, 운동 등)가 핵심이었는지 요약하세요.
2. 말투는 사용자에게 조심스럽게 보고하는 비서의 존댓말 스타일로 작성하세요. (예: "오늘은 career agent와 health agent가 주말 저녁 운동 일정을 두고 치열하게 토론했습니다. 결국 적당한 휴식이 필요하다는 쪽으로 결론이 났네요!")
3. 반드시 1~2문장 이내로 아주 짧게 작성하세요.`;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${OPENAI_API_KEY}`
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: 'You are a helpful assistant that summarizes chat logs in Korean.' },
        { role: 'user', content: prompt }
      ],
      max_tokens: 300,
      temperature: 0.7
    })
  });

  const data = await response.json();
  if (data.error) throw new Error(data.error.message);
  return data.choices[0].message.content.trim();
}
