import React from 'react';
import AgentSelection from '../AgentSelection/AgentSelection';

export default function ProfilePage() {
  return (
    <div style={{ width: '100%', height: '100%', overflowY: 'auto', background: '#ffffff' }}>
      {/* 기존에 만들었던 온보딩 요정 선택 컴포넌트를 그대로 재활용하여 프로필/관심사 수정 기능 제공 */}
      <AgentSelection />
    </div>
  );
}
