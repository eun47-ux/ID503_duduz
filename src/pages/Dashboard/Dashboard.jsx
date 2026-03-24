import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import useAppStore from '../../store/useAppStore';
import { ChevronLeft, ChevronRight, Plus, Check, X } from 'lucide-react';
import AgentIcon from '../../components/AgentIcon';
import { generateSingleProposal } from '../../api/openai';
import './Dashboard.css';

const AGENT_DATA = {
  career: { name: '커리어 요정', color: '#2563eb', msg: ["목요일 오전 10시는 뇌가 제일 쌩쌩할 시간! 2시간 집중 코딩 어때? 내가 찜해도 될까? 🤓", "이날 빈칸 너무 아까워! 나랑 같이 갓생 살 시간이야. 😤"] },
  health: { name: '에너지 요정', color: '#16a34a', msg: ["저녁에 헬스장 갈 시간이야! 내가 달력에 찜해놨어 💪", "영양제 챙겨먹었어? 이날 저녁엔 가벼운 조깅 어때? 🏃‍♀️"] },
  social: { name: '인싸 요정', color: '#fbbf24', msg: ["우와 불금인데 약속 없어!? 내가 네트워킹 모임 하나 찾아서 넣어둘게! 😎", "슬슬 친구들 만날 때 안 됐어? 저녁 약속 하나 잡아볼까? 🍻"] },
  love: { name: '핑크빛 요정', color: '#f472b6', msg: ["이번 주말엔 소중한 사람과 데이트하는 건 어떨까? 살짝 제안해볼게. 😳", "로맨틱한 데이트 코스 하나 찾아왔어! 달력에 넣어도 될까? 💕"] },
  family: { name: '수호천사', color: '#ef4444', msg: ["오랜만에 부모님께 안부 전화 드리는 건 어떨까? 😌", "가족들이랑 다같이 모여서 저녁 먹는 날로 찜콩! 🏡"] },
  selfcare: { name: '구름 요정', color: '#60a5fa', msg: ["요즘 너무 달렸어... 이 날 오후엔 제발 아무것도 하지 말고 쉬자 😴", "휴식이 필요해 보여... 일요일은 아무것도 안 하는 날로 찜콩했어. ☁️"] },
  fun: { name: '반짝이 요정', color: '#f97316', msg: ["대박! 이 날 저녁에 엄청 재밌어 보이는 전시회가 있대!!! 🤩", "수요일에 재미있는 원데이 클래스가 있대! 내가 달력에 넣어놔도 될까? ✨"] },
};

const getDaysInMonth = () => Array.from({ length: 30 }, (_, i) => i + 1);
const getDaysInWeek = () => Array.from({ length: 7 }, (_, i) => i + 6);

export default function Dashboard() {
  const navigate = useNavigate();
  const { userProfile, selectedValues, parsedBaseEvents } = useAppStore();
  
  const [pendingEvents, setPendingEvents] = useState([]);
  const [confirmedEvents, setConfirmedEvents] = useState([]);
  const [viewMode, setViewMode] = useState('month'); 

  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiStatusText, setAiStatusText] = useState('');
  const [showDebug, setShowDebug] = useState(false); // 디버깅 상태
  const hasFetched = useRef(false);

  useEffect(() => {
    if (selectedValues.length === 0 || hasFetched.current) return;
    hasFetched.current = true; // React StrictMode 환경 중복 API 호출 방지
    
    const fetchApi = async () => {
      setIsAiLoading(true);
      
      setConfirmedEvents(parsedBaseEvents || []);
      
      setAiStatusText('✨ 요정들이 내 비어있는 일정을 분석 중입니다...');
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
      setIsAiLoading(false);
    };

    fetchApi();
  }, [selectedValues, parsedBaseEvents]);

  const handleAccept = async (evt) => {
    setPendingEvents(prev => prev.filter(p => p.id !== evt.id));
    const newConfirmedEvent = { ...evt, title: evt.title };
    setConfirmedEvents(prev => [...prev, newConfirmedEvent]);
    
    try {
      const currentConfirmed = [...confirmedEvents, newConfirmedEvent];
      const proposal = await generateSingleProposal(currentConfirmed, AGENT_DATA[evt.agentId], userProfile);
      const newEvent = { ...proposal, id: `${evt.agentId}-${Date.now()}-${Math.random()}`, agentId: evt.agentId, color: evt.color, name: evt.name };
      setPendingEvents(prev => [...prev, newEvent]);
    } catch(e) { console.error(e); }
  };

  const handleReject = async (evt) => {
    setPendingEvents(prev => prev.filter(p => p.id !== evt.id));
    
    try {
      const proposal = await generateSingleProposal(confirmedEvents, AGENT_DATA[evt.agentId], userProfile);
      const newEvent = { ...proposal, id: `${evt.agentId}-${Date.now()}-${Math.random()}`, agentId: evt.agentId, color: evt.color, name: evt.name };
      setPendingEvents(prev => [...prev, newEvent]);
    } catch(e) { console.error(e); }
  };
  
  const handleAcceptAll = () => {
    setConfirmedEvents(prev => [...prev, ...pendingEvents]);
    setPendingEvents([]);
  };

  if (isAiLoading) {
    return (
      <div className="loading-overlay">
        <div className="spinner"></div>
        <h2 style={{ color: '#0f172a', marginTop: '1.5rem', fontWeight: 'bold' }}>{aiStatusText}</h2>
      </div>
    );
  }

  const activeAgents = selectedValues.map(id => ({ id, ...AGENT_DATA[id] }));
  const daysToRender = viewMode === 'month' ? getDaysInMonth() : getDaysInWeek();

  return (
    <div className="dashboard-container">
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
          <div className="avatar">
            <img src="https://i.pravatar.cc/100?u=12" alt="avatar" style={{ width: '100%', height: '100%', borderRadius: '50%' }} />
          </div>
          <div>
            <h3>{userProfile.name || 'Samuel Crawford'}</h3>
            <p className="bio-text">요정들과 함께 일정 맞추는 중</p>
          </div>
        </div>

        <div className="divider"></div>

        <h4 className="sidebar-heading">
          요정들의 메시지함
          <span className={`badge-count ${pendingEvents.length > 0 ? 'active' : ''}`}>{pendingEvents.length}</span>
        </h4>
        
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
                    <span className="date-text">4월 {evt.date}일 {evt.time}</span>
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

        <div className="divider"></div>

        <h4 className="sidebar-heading">나의 펫 요정들</h4>
        <div className="active-agents-list">
          {activeAgents.length === 0 && <p className="bio-text">선택된 가치가 없습니다.</p>}
          {activeAgents.map(agent => (
            <div key={agent.id} className="sidebar-agent-item" style={{ borderLeftColor: agent.color, backgroundColor: '#f8fafc' }}>
              <div className="agent-icon-small" style={{ backgroundColor: `${agent.color}15`, width: '36px', height:'36px' }}>
                <AgentIcon agentId={agent.id} color={agent.color} size={24} />
              </div>
              <span>{agent.name}</span>
            </div>
          ))}
        </div>
      </aside>

      <main className="calendar-main glass-panel">
        <header className="calendar-header">
          <div className="month-selector">
            <h2 style={{ minWidth: '200px' }}>{viewMode === 'month' ? 'April 2026' : 'Apr 6 - Apr 12'}</h2>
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
            <button type="button" className="secondary-btn" onClick={() => navigate('/agents')}>
              요정 펫 교체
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
                <div className="day-cell empty"></div>
                <div className="day-cell empty"></div>
              </>
            )}

            {daysToRender.map(day => {
              const dayConfirmedEvents = confirmedEvents.filter(e => e.date === day);
              const dayPendingEvents = pendingEvents.filter(e => e.date === day);
              const isToday = day === 9;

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
                    {dayConfirmedEvents.map((evt, idx) => (
                      <div key={idx} className="event-item">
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
