import React from 'react';
import useAppStore from '../../store/useAppStore';

export default function LogPage() {
  const { confirmedEvents } = useAppStore();

  return (
    <div style={{ padding: '3rem', width: '100%', height: '100%', background: '#f8fafc', overflowY: 'auto' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.5rem' }}>내 삶의 히트맵 (Log)</h1>
      <p style={{ color: '#64748b', marginBottom: '2rem', fontSize: '1.05rem' }}>이번 달 어떤 가치(요정)와 함께 시간을 보냈는지 한눈에 보여주는 잔디맵입니다.</p>

      <div style={{ background: 'white', padding: '2.5rem', borderRadius: '20px', boxShadow: '0 4px 24px rgba(0,0,0,0.03)' }}>
        <h3 style={{ marginBottom: '1.5rem', fontSize: '1.2rem', color: '#1e293b' }}>📅 4월 요정별 스케줄 아카이브</h3>
        
        {/* Heatmap Grid Mockup */}
        <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap', marginTop: '1.5rem', minHeight: '200px', alignContent: 'flex-start' }}>
          {Array.from({ length: 30 }).map((_, i) => {
            const day = i + 1;
            // 해당 일자의 확정 이벤트를 찾아 가장 마지막 이벤트 색상으로 셀프 컬러링 (히트맵 효과)
            const eventsOnDay = confirmedEvents.filter(e => e.date === day);
            const mainEvent = eventsOnDay.length > 0 ? eventsOnDay[eventsOnDay.length - 1] : null;
            const bg = mainEvent ? mainEvent.color : '#f1f5f9';
            const shadow = mainEvent ? `0 4px 12px ${mainEvent.color}30` : 'none';
            
            return (
              <div 
                key={day} 
                style={{ 
                  width: '44px', height: '44px', borderRadius: '10px', background: bg, display: 'flex', 
                  alignItems: 'center', justifyContent: 'center', color: mainEvent ? 'white' : '#94a3b8', 
                  fontWeight: 'bold', fontSize: '0.85rem', boxShadow: shadow, transition: 'transform 0.2s'
                }}
                title={mainEvent ? mainEvent.title : '일정 없음'}
              >
                {day}
              </div>
            );
          })}
        </div>
        
        <div style={{ marginTop: '3rem', padding: '1.8rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '16px' }}>
          <h4 style={{ margin: '0 0 0.8rem 0', color: '#0f172a', fontSize: '1.1rem' }}>✨ 요정의 월간 회고 코멘트</h4>
          <p style={{ margin: 0, color: '#334155', lineHeight: 1.6, fontSize: '1.05rem', fontWeight: 500 }}>
            "아직 회고를 딥하게 분석하기엔 데이터가 조금 부족하지만, 여러 요정들과 다채롭고 성실한 하루하루를 채워나가고 있네요! (현재 더미 멘트이며 실제 연동 코멘트 추가 예정입니다.)" 
          </p>
        </div>
      </div>
    </div>
  );
}
