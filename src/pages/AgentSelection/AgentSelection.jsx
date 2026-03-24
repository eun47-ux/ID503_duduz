import React from 'react';
import { useNavigate } from 'react-router-dom';
import useAppStore from '../../store/useAppStore';
import { ArrowLeft, Check } from 'lucide-react';
import AgentIcon from '../../components/AgentIcon';
import './AgentSelection.css';

const AVAILABLE_VALUES = [
  { id: 'career', name: 'Career', color: '#2563eb', desc: '업무 집중도와 생산성을 높이는 성과 지향적 가치' },
  { id: 'health', name: 'Health', color: '#16a34a', desc: '신체적, 정신적 건강과 활력을 유지하기 위한 비타민 같은 가치' },
  { id: 'social', name: 'Social', color: '#fbbf24', desc: '다양한 사람들과의 교류와 네트워킹을 중요시하는 가치' },
  { id: 'love', name: 'Love', color: '#f472b6', desc: '연인과의 따뜻한 정서적 교감과 시간을 의미하는 가치' },
  { id: 'family', name: 'Family', color: '#ef4444', desc: '가족의 울타리 안에서 온기를 나누는 보호적인 가치' },
  { id: 'selfcare', name: 'Self-Care', color: '#60a5fa', desc: '온전한 나만의 휴식과 재충전을 확보하는 힐링 가치' },
  { id: 'fun', name: 'Fun', color: '#f97316', desc: '새로운 경험과 즐거움, 취미 생활을 탐구하는 활동적 가치' },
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
          {selectedValues.length === 0 ? '최소 1개의 가치를 선택해주세요' : '이 가치들과 캘린더 시작하기'}
        </button>
      </div>

      {/* 강제 이동 디버그 버튼 */}
      <button className="secondary-btn" style={{ position: 'fixed', bottom: 20, right: 20 }} onClick={() => navigate('/dashboard')}>
        [DEV] 메인 캘린더 강제 이동
      </button>
    </div>
  );
}
