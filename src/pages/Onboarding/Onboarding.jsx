import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import useAppStore from '../../store/useAppStore';
import { Upload, Calendar as CalendarIcon, ArrowRight, User } from 'lucide-react';
import { parseCalendarImage } from '../../services/calendarAnalyzer';
import './Onboarding.css';

export default function Onboarding() {
  const navigate = useNavigate();
  const { userProfile, setProfile, calendarImage, setCalendarImage, setParsedBaseEvents } = useAppStore();
  const [dragActive, setDragActive] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0); 
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file) => {
    // Only accept images
    if (!file.type.startsWith('image/')) {
      alert("이미지 파일만 업로드 가능합니다.");
      return;
    }

    // Create preview URL
    const reader = new FileReader();
    reader.onload = (e) => {
      setCalendarImage({
        file,
        preview: e.target.result
      });
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!userProfile.name || !calendarImage) {
      alert("이름과 캘린더 이미지를 모두 입력/업로드 해주세요!");
      return;
    }

    setIsAnalyzing(true);
    setLoadingStep(1);

    // 가짜 진행률 타이머 (1.5초마다 다음 단계로)
    const interval = setInterval(() => {
      setLoadingStep(prev => (prev < 3 ? prev + 1 : prev));
    }, 1500);

    try {
      const parsed = await parseCalendarImage(calendarImage.preview);
      const colorMap = { career: '#2563eb', health: '#16a34a', social: '#fbbf24', love: '#f472b6', family: '#ef4444', selfcare: '#60a5fa', fun: '#f97316' };
      
      const formatted = parsed.map((item, i) => {
        const agId = (item.valueType && colorMap[item.valueType]) ? item.valueType : 'none';
        const agColor = agId !== 'none' ? colorMap[agId] : '#cbd5e1';
        
        return {
          id: `origin-${i}`,
          date: Number(item.date), // 숫자형 보장
          title: item.title,
          time: item.time || '10:00',
          color: agColor,
          agentId: agId
        };
      });
      setParsedBaseEvents(formatted);
    } catch (err) {
      console.error("OpenAI 달력 파싱 오류", err);
      setParsedBaseEvents([]);
    }

    clearInterval(interval);
    setLoadingStep(4);

    // 체크마크 연출을 볼 수 있도록 잠시 대기 후 이동
    setTimeout(() => {
      setIsAnalyzing(false);
      // AgentSelection 컴포넌트로 이동
      navigate('/agents');
    }, 1200);
  };

  return (
    <div className="onboarding-container">
      {isAnalyzing && (
        <div className="loading-overlay" style={{ zIndex: 9999, position: 'fixed', inset: 0, background: 'rgba(255,255,255,0.95)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div className="progress-container" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', width: '100%', maxWidth: '400px' }}>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', opacity: loadingStep >= 1 ? 1 : 0.4, transition: 'opacity 0.3s' }}>
              {loadingStep > 1 ? (
                <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: '#10b981', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 'bold' }}>✔</div>
              ) : (
                <div style={{ width: '24px', height: '24px', borderRadius: '50%', border: '3px solid #e2e8f0', borderTopColor: '#3b82f6', animation: 'spin 1s linear infinite' }} />
              )}
              <span style={{ fontSize: '1.1rem', fontWeight: loadingStep === 1 ? '700' : '500', color: loadingStep > 1 ? '#64748b' : '#0f172a' }}>
                달력을 꼼꼼히 살펴보고 있어요 🔍
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', opacity: loadingStep >= 2 ? 1 : 0.4, transition: 'opacity 0.3s' }}>
              {loadingStep > 2 ? (
                <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: '#10b981', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 'bold' }}>✔</div>
              ) : loadingStep === 2 ? (
                <div style={{ width: '24px', height: '24px', borderRadius: '50%', border: '3px solid #e2e8f0', borderTopColor: '#3b82f6', animation: 'spin 1s linear infinite' }} />
              ) : (
                <div style={{ width: '24px', height: '24px', borderRadius: '50%', border: '3px solid #e2e8f0' }} />
              )}
              <span style={{ fontSize: '1.1rem', fontWeight: loadingStep === 2 ? '700' : '500', color: loadingStep > 2 ? '#64748b' : '#0f172a' }}>
                기존 일정과 빈 시간을 조립하는 중 🧩
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', opacity: loadingStep >= 3 ? 1 : 0.4, transition: 'opacity 0.3s' }}>
              {loadingStep > 3 ? (
                <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: '#10b981', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 'bold' }}>✔</div>
              ) : loadingStep === 3 ? (
                <div style={{ width: '24px', height: '24px', borderRadius: '50%', border: '3px solid #e2e8f0', borderTopColor: '#f59e0b', animation: 'spin 1s linear infinite' }} />
              ) : (
                <div style={{ width: '24px', height: '24px', borderRadius: '50%', border: '3px solid #e2e8f0' }} />
              )}
              <span style={{ fontSize: '1.1rem', fontWeight: loadingStep === 3 ? '700' : '500', color: loadingStep > 3 ? '#64748b' : '#0f172a' }}>
                일정 성향에 어울리는 요정을 매칭해요 ✨
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', opacity: loadingStep >= 4 ? 1 : 0.4, transition: 'opacity 0.3s' }}>
              {loadingStep >= 4 ? (
                <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: '#10b981', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 'bold' }}>✔</div>
              ) : (
                <div style={{ width: '24px', height: '24px', borderRadius: '50%', border: '3px solid #e2e8f0' }} />
              )}
              <span style={{ fontSize: '1.1rem', fontWeight: loadingStep >= 4 ? '700' : '500', color: '#0f172a' }}>
                동기화 완료! 거의 다 됐어요 🚀
              </span>
            </div>

          </div>
          <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
        </div>
      )}
      <div className="onboarding-header">
        <h1 className="title">duduz</h1>
        <p className="subtitle">AI 에이전트들이 당신의 가치관과 일정을 분석해 새로운 기회를 제안합니다.</p>
      </div>

      <div className="onboarding-content">
        <form className="glass-panel profile-section" onSubmit={handleSubmit}>

          {/* 프로필 입력 영역 */}
          <div className="section-header">
            <User size={24} className="icon-primary" />
            <h2>Who are you?</h2>
          </div>

          <div className="input-group">
            <label>이름 혹은 닉네임</label>
            <input
              type="text"
              placeholder="예: 이지은"
              value={userProfile.name}
              onChange={(e) => setProfile({ name: e.target.value })}
              required
            />
          </div>

          <div className="input-group">
            <label>현재 라이프스타일이나 고민거리 하나를 적어주세요</label>
            <textarea
              rows="3"
              placeholder="예: 일주일 내내 모니터만 보고 일해요. 환기가 필요합니다."
              value={userProfile.bio}
              onChange={(e) => setProfile({ bio: e.target.value })}
            ></textarea>
          </div>

          {/* 캘린더 드래그 앤 드롭 업로드 영역 */}
          <div className="section-header mt-8">
            <CalendarIcon size={24} className="icon-primary" />
            <h2>Upload your Calendar</h2>
            <p className="hint-text">구글이나 애플 캘린더 스크린샷 1장을 올려주세요.</p>
          </div>

          <div
            className={`upload-area ${dragActive ? 'drag-active' : ''} ${calendarImage ? 'has-image' : ''}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleChange}
              className="hidden-input"
            />

            {calendarImage ? (
              <div className="image-preview-container">
                <img src={calendarImage.preview} alt="Calendar Preview" className="calendar-preview" />
                <div className="image-overlay">
                  <span>클릭해서 다른 이미지로 변경</span>
                </div>
              </div>
            ) : (
              <div className="upload-placeholder">
                <Upload size={40} className="upload-icon" />
                <p>클릭하거나 이미지를 강제로 끌어다 놓으세요</p>
                <span className="upload-hint">PNG, JPG 지원 (Max 5MB)</span>
              </div>
            )}
          </div>

          {/* 제출 버튼 */}
          <button type="submit" className="primary-btn submit-btn">
            에이전트 만나러 가기 <ArrowRight size={20} />
          </button>
        </form>

        {/* 개발용 디버그 버튼 */}
        <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
          <button
            type="button"
            onClick={() => navigate('/agents')}
            style={{
              padding: '0.6rem 1.2rem', background: '#fef2f2', color: '#ef4444',
              border: '1px dashed #fca5a5', borderRadius: '8px', cursor: 'pointer',
              fontSize: '0.9rem', fontWeight: 600
            }}
          >
            🚧 [DEV] 유효성 검사 무시하고 다음으로 강제 이동 🚧
          </button>
        </div>
      </div>
    </div>
  );
}
