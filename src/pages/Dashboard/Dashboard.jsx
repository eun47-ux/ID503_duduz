import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import useAppStore from '../../store/useAppStore';
import { ChevronLeft, ChevronRight, Plus, Check, X, Play, Pause, Edit2 } from 'lucide-react';
import AgentIcon from '../../components/AgentIcon';
import { generateSingleProposal } from '../../services/scheduleRecommender';
import { generateMultiAgentChat, summarizeChatHistory } from '../../services/multiAgentChat';
import { AGENT_DATA } from '../../services/agentPrompts';
import './Dashboard.css';

// 2026년 3월 실제 데이터 반영
const getDaysInMonth = () => Array.from({ length: 31 }, (_, i) => i + 1);
const getDaysInWeek = () => [23, 24, 25, 26, 27, 28, 29]; // 3월 마지막 주 (오늘 25일 포함)
const TODAY_DAY = new Date().getDate(); // 실제 오늘 날짜 (25)

export default function Dashboard() {
  const navigate = useNavigate();
  const { userProfile, selectedValues, parsedBaseEvents } = useAppStore();

  const [pendingEvents, setPendingEvents] = useState([]);
  const [confirmedEvents, setConfirmedEvents] = useState([]);
  const [viewMode, setViewMode] = useState('month');

  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiStatusText, setAiStatusText] = useState('');
  const [showDebug, setShowDebug] = useState(false);
  const hasFetched = useRef(false);

  // 멀티 에이전트 채팅 전용 상태
  const [lastAcceptedEvent, setLastAcceptedEvent] = useState(null); // 방금 수락된 일정 추적용
  const [refreshKey, setRefreshKey] = useState(0); // 20초 주기 갱신용
  const [chatScript, setChatScript] = useState([]);
  const [visibleChat, setVisibleChat] = useState([]);
  const [typingAgentId, setTypingAgentId] = useState(null); // 누가 타이핑 중인지 저장 (ID or null)
  const [isChatExpanded, setIsChatExpanded] = useState(false); // 모달 상태 추가
  const [isSummarizing, setIsSummarizing] = useState(false); // 요정 요약 중 상태
  const [chatSummaryResult, setChatSummaryResult] = useState(''); // 요약 결과 저장
  const [isChatPaused, setIsChatPaused] = useState(false); // 채팅 일시정지 상태 (토큰 절약용)
  const chatEndRef = useRef(null);
  const chatModalEndRef = useRef(null);

  // 0. 아무런 인터랙션이 없어도 1분(60초)마다 대화가 자연스럽게 이어지게 함
  useEffect(() => {
    const interval = setInterval(() => {
      // 대화가 진행 중이 아닐 때만 갱신
      setTypingAgentId(prev => {
        // 일시정지 중이면 무시 (상태 값 변경 시에만 작동하도록)
        if (!prev && !isChatPaused) {
          setRefreshKey(r => r + 1);
        }
        return prev;
      });
    }, 60000); // 20초는 너무 짧아서 60초로 연장
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (selectedValues.length === 0 || hasFetched.current) return;
    hasFetched.current = true; // React StrictMode 환경 중복 API 호출 방지

    // 에이전트 구성이 바뀌었으면 이전 대화 기록 중 유효하지 않은 것들을 제거하거나 전체를 상큼하게 비움
    setVisibleChat(prev => prev.filter(msg => selectedValues.includes(msg.agentId)));

    const fetchApi = async () => {
      setIsAiLoading(true);
      try {
        setConfirmedEvents(parsedBaseEvents || []);

        const agentNames = selectedValues.map(id => AGENT_DATA[id]?.name).join(', ');
        setAiStatusText(`${agentNames} 에이전트들이 일정을 분석 중입니다...`);
        const proposalPromises = selectedValues.map(async valId => {
          const agentInfo = AGENT_DATA[valId];
          try {
            const proposal = await generateSingleProposal(parsedBaseEvents || [], agentInfo, userProfile);
            return {
              id: `${valId}-${Date.now()}-${Math.random()}`,
              date: proposal.date,
              agentId: valId,
              color: agentInfo.color,
              name: agentInfo.name,
              title: proposal.title,
              message: proposal.message,
              time: proposal.time
            };
          } catch (e) {
            console.error("요정 제안 실패", e);
            const fallbackMsg = agentInfo.msg[Math.floor(Math.random() * agentInfo.msg.length)];
            return {
              id: `${valId}-${Date.now()}-${Math.random()}`,
              date: Math.floor(Math.random() * 28) + 1,
              agentId: valId,
              color: agentInfo.color,
              name: agentInfo.name,
              title: `${agentInfo.name} 제안`,
              message: fallbackMsg,
              time: '14:00'
            };
          }
        });

        const newPending = await Promise.all(proposalPromises);
        setPendingEvents(newPending);
      } catch (e) {
        console.error("Initial Fetch Error:", e);
        setAiStatusText('❌ 일정을 분석하는 중 문제가 발생했습니다. (API 키 확인 필요)');
      } finally {
        setIsAiLoading(false);
      }
    };

    fetchApi();
  }, [selectedValues, parsedBaseEvents]);

  const handleAccept = async (evt) => {
    setPendingEvents(prev => prev.filter(p => p.id !== evt.id));
    const newConfirmedEvent = { ...evt, title: evt.title };
    setConfirmedEvents(prev => [...prev, newConfirmedEvent]);
    setLastAcceptedEvent(newConfirmedEvent); // 이벤트 저장

    try {
      const currentConfirmed = [...confirmedEvents, newConfirmedEvent];
      const proposal = await generateSingleProposal(currentConfirmed, AGENT_DATA[evt.agentId], userProfile);
      const newEvent = { ...proposal, id: `${evt.agentId}-${Date.now()}-${Math.random()}`, agentId: evt.agentId, color: evt.color, name: evt.name };
      setPendingEvents(prev => [...prev, newEvent]);
    } catch (e) { console.error(e); }
  };

  const handleReject = async (evt) => {
    setPendingEvents(prev => prev.filter(p => p.id !== evt.id));

    try {
      const proposal = await generateSingleProposal(confirmedEvents, AGENT_DATA[evt.agentId], userProfile);
      const newEvent = { ...proposal, id: `${evt.agentId}-${Date.now()}-${Math.random()}`, agentId: evt.agentId, color: evt.color, name: evt.name };
      setPendingEvents(prev => [...prev, newEvent]);
    } catch (e) { console.error(e); }
  };

  const handleAcceptAll = () => {
    setConfirmedEvents(prev => [...prev, ...pendingEvents]);
    setLastAcceptedEvent(null); // 모두 수락 시 특정 이벤트 특정 방지
    setPendingEvents([]);
  };

  // 1. 캘린더가 갱신될 때마다 요정들의 채팅 대본 재생성
  useEffect(() => {
    if (selectedValues.length === 0) return;
    let isCancelled = false;

    const fetchChat = async () => {
      // 0. 일시정지 상태면 AI를 호출하지 않음 (토큰 절약)
      if (isChatPaused) return;

      // 수락 정보(lastAcceptedEvent)가 있을 때는 타이핑 중이라도 중단하고 새로 시작(인터럽트)
      if (typingAgentId && !lastAcceptedEvent) return;

      setTypingAgentId('system');
      setChatScript([]); // 기존 진행 중인 대화 스크립트를 비워 즉시 중단시킴
      // setVisibleChat([]) 을 삭제하여 이전 기록을 유지함

      try {
        // 최신 대화 5개 정도를 맥락으로 전달
        const history = visibleChat.slice(-5);
        const chatData = await generateMultiAgentChat(confirmedEvents, userProfile, selectedValues, lastAcceptedEvent, history);

        if (isCancelled) return;

        if (chatData && chatData.messages && chatData.messages.length > 0) {
          setChatScript(chatData.messages);
          // typingAgentId 는 playScript 내부에서 첫 메시지에 맞춰 변경되므로 여기서 직접 끌 필요 없음
        } else {
          setTypingAgentId(null); // 데이터가 없으면 로딩 해제
        }

        setLastAcceptedEvent(null); // 한 번 대화가 반영된 후에는 중복 반응 방지를 위해 초기화
      } catch (e) {
        console.error("Chat Generation Error:", e);
        setTypingAgentId(null);
      }
    };

    // 이펙트 튕김 방지 (디바운스 비슷하게)
    const timeoutId = setTimeout(() => fetchChat(), 1000);
    return () => {
      isCancelled = true;
      clearTimeout(timeoutId);
    };
  }, [confirmedEvents, selectedValues, userProfile, lastAcceptedEvent, refreshKey, isChatPaused]);

  // 2. 대본이 준비되면 카카오톡 치듯이 순차적으로 핑 달기
  useEffect(() => {
    if (chatScript.length === 0 || isChatPaused) {
      setTypingAgentId(null); // 일시정지 시 로딩이나 타이핑 표시 제거
      return;
    }
    let isCancelled = false;
    // setVisibleChat([]); // 이전 기록 유지 위해 삭제

    const playScript = async () => {
      for (let i = 0; i < chatScript.length; i++) {
        if (isCancelled) break;
        setTypingAgentId(chatScript[i].agentId); // 현재 순서의 요정을 타이핑 상태로 설정
        // 고민하는 타자 시간 (1.5 ~ 2.5초)
        await new Promise(r => setTimeout(r, 1500 + Math.random() * 1000));
        if (isCancelled) break;

        setTypingAgentId(null);
        setVisibleChat(prev => [...prev, chatScript[i]]);
        // 다음 발언 전 숨고르는 대기 시간
        await new Promise(r => setTimeout(r, 1000));
      }
      setChatScript([]); // 실행 완료 후 스크립트 비우기
    };

    playScript();
    return () => { isCancelled = true; };
  }, [chatScript, isChatPaused]);

  // 3. 채팅창 올라갈때 항상 스크롤이 바닥으로 붙게 (버벅임 방지 최적화)
  useEffect(() => {
    // 팝업 상태일 땐 팝업창만 '즉시(auto)' 맨 아래로 스크롤하여 애니메이션 겹침 버그(랙) 방지
    if (isChatExpanded) {
      chatModalEndRef.current?.scrollIntoView({ behavior: 'auto' });
    } else {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [visibleChat, typingAgentId, isChatExpanded]);

  // 요약 기능 핸들러
  const handleSummarize = async () => {
    if (visibleChat.length === 0) return;
    setIsSummarizing(true);
    try {
      const summary = await summarizeChatHistory(visibleChat);
      setChatSummaryResult(summary);
    } catch (e) {
      console.error(e);
      setChatSummaryResult("요약하는 중에 에러가 났어요. 🥲");
    } finally {
      setIsSummarizing(false);
    }
  };

  if (isAiLoading) {
    return (
      <div className="loading-overlay">
        <div className="loading-agents-row">
          {selectedValues.map(id => (
            <div key={id} className="loading-agent-item">
              <div className="agent-roll-icon">
                <AgentIcon agentId={id} color={AGENT_DATA[id]?.color} size={60} />
              </div>
            </div>
          ))}
        </div>
        <div className="spinner"></div>
        <p style={{ marginTop: '1.5rem', fontSize: '1.25rem', color: '#111', fontWeight: 800 }}>
          {aiStatusText}
        </p>
      </div>
    );
  }

  const daysToRender = viewMode === 'month' ? getDaysInMonth() : getDaysInWeek();

  // 공통 챗 메시지 렌더링 헬퍼 (사이드바와 확장 모달 둘 다 사용)
  const renderChatMessages = (endRef) => (
    <>
      {visibleChat.map((msg, idx) => {
        const agent = AGENT_DATA[msg.agentId];
        if (!agent) return null;
        return (
          <div key={idx} className="chat-message-row">
            <div className="chat-avatar" style={{ backgroundColor: `${agent.color}20` }}>
              <AgentIcon agentId={msg.agentId} color={agent.color} size={20} />
            </div>
            <div className="chat-bubble" style={{ borderColor: agent.color }}>
              <span className="chat-agent-name" style={{ color: agent.color }}>{agent.name}</span>
              <p>{msg.text}</p>
            </div>
          </div>
        );
      })}

      {typingAgentId && typingAgentId !== 'system' && (
        <div className="chat-message-row typing-row">
          <div className="chat-avatar" style={{ backgroundColor: `${AGENT_DATA[typingAgentId]?.color}20` }}>
            <AgentIcon agentId={typingAgentId} color={AGENT_DATA[typingAgentId]?.color} size={16} />
          </div>
          <div className="typing-indicator">
            <span></span><span></span><span></span>
          </div>
          <span className="typing-text">{AGENT_DATA[typingAgentId]?.name}님이 입력 중...</span>
        </div>
      )}

      {typingAgentId === 'system' && (
        <div className="chat-message-row typing-row">
          <div className="typing-indicator">
            <span></span><span></span><span></span>
          </div>
          <span className="typing-text">단톡방 회의를 준비 중...</span>
        </div>
      )}
      <div ref={endRef} />
    </>
  );

  return (
    <div className="dashboard-container">
      {/* 팝업 모달 (채팅창 확장 시) */}
      {isChatExpanded && (
        <div className="chat-modal-overlay" onClick={() => setIsChatExpanded(false)}>
          <div className="chat-modal-content" onClick={e => e.stopPropagation()}>
            <div className="chat-modal-header">
              <h3>duduz voices</h3>
              <button type="button" onClick={() => setIsChatExpanded(false)} className="icon-btn"><X size={28} /></button>
            </div>
            <div className="chat-modal-body">
              {renderChatMessages(chatModalEndRef)}
            </div>

            <div className="chat-modal-footer">
              {chatSummaryResult && (
                <div className="summary-result-container">
                  <p>✨ {chatSummaryResult}</p>
                </div>
              )}
              <button
                className="summarize-btn"
                onClick={handleSummarize}
                disabled={isSummarizing || visibleChat.length === 0}
              >
                {isSummarizing ? "요정들이 대화 읽는 중..." : "오늘 duduz 의견 요약하기"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 🚧 개발용 디버그 모달 🚧 */}
      {showDebug && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 10000, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', width: '80%', maxWidth: '600px', maxHeight: '80vh', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', flexShrink: 0 }}>
              <h3 style={{ margin: 0, color: '#0f172a', fontWeight: 'bold' }}>📡 OpenAI 파싱 데이터 (parsedBaseEvents)</h3>
              <button type="button" onClick={() => setShowDebug(false)} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}><X size={24} color="#64748b" /></button>
            </div>
            <pre style={{ background: '#f8fafc', padding: '1rem', borderRadius: '8px', fontSize: '0.86rem', color: '#334155', whiteSpace: 'pre-wrap', wordBreak: 'break-all', overflowY: 'auto', flex: 1, margin: 0 }}>
              {JSON.stringify(parsedBaseEvents, null, 2)}
            </pre>
          </div>
        </div>
      )}

      <aside className="sidebar">
        <div className="profile-badge">
          <div className="profile-info">
            <div className="profile-name-row">
              <h3>{userProfile.name || 'Guest'}님</h3>
            </div>
            <button
              type="button"
              className="profile-edit-btn"
              onClick={() => navigate('/agents')}
              title="에이전트 수정"
            >
              <Edit2 size={20} />
            </button>
            <div className="selected-agents-summary">
              {selectedValues.map(id => (
                <div key={id} className="mini-agent-tag large">
                  <AgentIcon agentId={id} color={AGENT_DATA[id]?.color} size={24} />
                  <span>{AGENT_DATA[id]?.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="divider"></div>

        <h4 className="sidebar-heading">
          duduz' suggestions </h4>

        <div className="chat-list">
          {pendingEvents.length === 0 ? (
            <div className="no-image" style={{ height: '60px' }}>모든 메시지를 확인했습니다.</div>
          ) : (
            pendingEvents.map(evt => (
              <div key={evt.id} className="chat-bubble-card" style={{ backgroundColor: `${evt.color}15` }}>
                {/* 1. 오버사이즈 에이전트 심볼 (왼쪽 벽에 잘리듯 배치) */}
                <div className="chat-card-agent">
                  <AgentIcon agentId={evt.agentId} color={evt.color} size={110} />
                </div>

                {/* 2. 중앙 타이포그래피 (제목 뱃지 & 메세지 본문) */}
                <div className="chat-card-content">
                  <div className="chat-card-meta h-stack">
                    <span className="title-badge" style={{ backgroundColor: evt.color }}>{evt.title}</span>
                    <span className="date-text">3월 {evt.date}일 {evt.time}</span>
                  </div>
                  <div className="chat-card-message">
                    {evt.message}
                  </div>
                </div>

                {/* 3. 우측 부드러운 원형 버튼 액션 */}
                <div className="chat-actions-vertical">
                  <button type="button" className="sq-btn accept" onClick={() => handleAccept(evt)}>
                    <Check size={20} strokeWidth={3} />
                  </button>
                  <button type="button" className="sq-btn reject" onClick={() => handleReject(evt)}>
                    <X size={20} strokeWidth={3} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="divider" style={{ marginTop: 'auto' }}></div>

        {/* 새로운 에이전트 단톡방 공간 */}
        <div className="multi-agent-chat-panel" onClick={() => setIsChatExpanded(true)} style={{ cursor: 'pointer' }}>
          <div className="chat-panel-header">
            <h4 style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                duduz' voices
                <button
                  type="button"
                  className={`pause-toggle-btn ${isChatPaused ? 'paused' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation(); // 모달 팝업 방지
                    setIsChatPaused(!isChatPaused);
                  }}
                  title={isChatPaused ? "채팅 재개" : "채팅 일시정지"}
                >
                  {isChatPaused ? <Play size={14} fill="currentColor" /> : <Pause size={14} fill="currentColor" />}
                </button>
              </div>
              <span style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: 500 }}>최대화 ↗</span>
            </h4>
          </div>

          <div className="chat-messages-container" style={{ pointerEvents: 'none' }}>
            {renderChatMessages(chatEndRef)}
          </div>
        </div>
      </aside>

      <main className="calendar-main glass-panel">
        <header className="calendar-header">
          <div className="month-selector">
            <h2 style={{ minWidth: '200px' }}>{viewMode === 'month' ? 'March 2026' : 'Mar 23 - Mar 29'}</h2>
            <div style={{ display: 'flex', gap: '0.5rem', color: '#f59e0b' }}>
              <button type="button" className="icon-btn"><ChevronLeft size={20} /></button>
              <button type="button" className="icon-btn"><ChevronRight size={20} /></button>
            </div>

            <div className="view-toggle" style={{ marginLeft: '1rem' }}>
              <button
                type="button"
                className={viewMode === 'month' ? 'active' : ''}
                onClick={() => setViewMode('month')}
              >
                Month
              </button>
              <button
                type="button"
                className={viewMode === 'week' ? 'active' : ''}
                onClick={() => setViewMode('week')}
              >
                Week
              </button>
            </div>
          </div>

          <div className="header-actions">
            <button
              type="button"
              onClick={() => setShowDebug(!showDebug)}
              style={{ padding: '0.6rem', fontSize: '0.85rem', background: '#fef2f2', border: '1px solid #fca5a5', color: '#ef4444', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}
            >
              🚧 [DEV] 파싱 확인
            </button>
            <button
              type="button"
              className="primary-btn"
              onClick={handleAcceptAll}
              disabled={pendingEvents.length === 0}
            >
              <Plus size={18} /> 모두 수락
            </button>
          </div>
        </header>

        <div className="calendar-wrapper">
          <div className="calendar-grid-header">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
              <div key={day} className="weekday">{day}</div>
            ))}
          </div>

          <div className={`calendar-grid-body mode-${viewMode}`}>
            {viewMode === 'month' && (
              <>
                {/* 2026년 3월 1일은 일요일(Sun). 
                    그리드 헤더가 Mon부터 시작하므로 Mon-Sat까지 6칸을 비워야 함 */}
                <div className="day-cell empty"></div>
                <div className="day-cell empty"></div>
                <div className="day-cell empty"></div>
                <div className="day-cell empty"></div>
                <div className="day-cell empty"></div>
                <div className="day-cell empty"></div>
              </>
            )}

            {daysToRender.map(day => {
              const dayConfirmedEvents = confirmedEvents.filter(e => e.date === day);
              const dayPendingEvents = pendingEvents.filter(e => e.date === day);
              const isToday = day === TODAY_DAY;

              return (
                <div key={day} className="day-cell">
                  {/* 달력 칸 안을 자유롭게 돌아다니는 거대한 펫 요정들 (제안 대기 중) */}
                  <div className="pet-container">
                    {dayPendingEvents.map((evt, idx) => (
                      <div key={`pet-${evt.id}`} className={`pet-agent anim-${evt.agentId}`}>
                        <AgentIcon agentId={evt.agentId} color={evt.color} size={150} />
                      </div>
                    ))}
                  </div>

                  <span className={`date-number ${isToday ? 'today' : ''}`} style={{ zIndex: 20 }}>
                    {day < 10 ? `0${day}` : day}
                  </span>

                  <div className="events-container" style={{ zIndex: 20 }}>
                    {dayConfirmedEvents.map((evt) => (
                      <div key={evt.id} className="event-item">
                        {/* 확정된 일정에도 미니 에이전트 아이콘 적용 (일관성 유지) */}
                        <AgentIcon agentId={evt.agentId} color={evt.color} size={24} className="event-mini-pet" />
                        <span className="event-title" style={{ color: '#1e293b' }}>{evt.title}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
