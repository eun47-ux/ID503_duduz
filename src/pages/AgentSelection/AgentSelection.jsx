import React from 'react';
import { useNavigate } from 'react-router-dom';
import useAppStore from '../../store/useAppStore';
import { ArrowLeft, Check } from 'lucide-react';
import AgentIcon from '../../components/AgentIcon';
import './AgentSelection.css';

const AVAILABLE_VALUES = [
  { id: 'career', name: 'Career', color: '#2563eb', desc: '나는 내 커리어에서 성과를 내고, 집중해서 성장하는 게 중요해.' },
  { id: 'health', name: 'Health', color: '#16a34a', desc: '나는 몸과 마음이 건강하고 에너지 있는 상태를 유지하는 게 중요해.' },
  { id: 'social', name: 'Social', color: '#fbbf24', desc: '나는 친구들을 만나고 관계를 넓히는 게 중요해.' },
  { id: 'love', name: 'Love', color: '#f472b6', desc: '나는 연인이나 배우자와의 시간과 감정적인 교감을 중요하게 생각해.' },
  { id: 'family', name: 'Family', color: '#ef4444', desc: '나는 가족과 함께하는 시간을 중요하게 생각해.' },
  { id: 'selfcare', name: 'Self-Care', color: '#60a5fa', desc: '나는 나를 돌보는 시간을 꼭 챙기는 게 중요해.' },
  { id: 'fun', name: 'Fun', color: '#f97316', desc: '나는 새로운 경험을 하고 즐겁게 노는 게 중요해.' },
];

export default function AgentSelection() {
  const navigate = useNavigate();
  const { selectedValues, toggleValue } = useAppStore();

  const handleNext = () => {
    navigate('/dashboard');
  };

  const isMaxReached = selectedValues.length >= 3;

  return (
    <div className="agent-container">
      <div className="agent-header">
        <button type="button" className="back-btn" onClick={() => navigate('/onboarding')}>
          <ArrowLeft size={20} /> 프로필 재입력
        </button>
        <h1 className="title">What are the most important values in your life? </h1>
        <p className="subtitle"> Choose your top 3 values.</p>

        <div className="agent-counter-wrap">
          <span className="agent-counter-text">선택된 라이프 밸류</span>
          <span className={`count-badge ${isMaxReached ? 'max-reached' : ''}`}>
            {selectedValues.length} / 3
          </span>
        </div>
      </div>

      <div className="agent-grid">
        {AVAILABLE_VALUES.map(val => {
          const isSelected = selectedValues.includes(val.id);
          return (
            <div
              key={val.id}
              className={`agent-card ${isSelected ? 'selected' : ''}`}
              onClick={() => toggleValue(val.id)}
            >
              <div className={`checkbox-circle ${isSelected ? 'checked' : ''}`}>
                {isSelected && <Check size={14} color="white" strokeWidth={3} />}
              </div>

              <div className="agent-icon-wrapper" style={{ backgroundColor: `${val.color}10`, width: '80px', height: '80px' }}>
                <AgentIcon agentId={val.id} color={val.color} size={50} />
              </div>
              <h3 className="agent-name">{val.name}</h3>
              <p className="agent-desc">{val.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="agent-footer">
        <button
          className="primary-btn submit-btn"
          onClick={handleNext}
          disabled={selectedValues.length === 0}
        >
          {selectedValues.length === 0 ? '최소 1개의 가치를 선택해주세요' : '두두즈 시작하기'}
        </button>
      </div>

      {/* 강제 이동 디버그 버튼 */}
      <button className="secondary-btn" style={{ position: 'fixed', bottom: 20, right: 20 }} onClick={() => navigate('/dashboard')}>
        [DEV] 메인 캘린더 강제 이동
      </button>
    </div>
  );
}
