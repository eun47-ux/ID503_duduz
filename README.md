# Value-Agents Calendar

다중 페르소나 AI 에이전트가 캘린더 스크린샷과 사용자의 라이프스타일을 분석하여 맞춤형 일정을 제안하는 React 웹 애플리케이션입니다.

## 📁 폴더 및 아키텍처 구조

이 프로젝트는 확장성과 유지보수를 위해 역할(UI, 비즈니스 로직, 데이터 상태, 외부 통신)에 따라 명확히 디렉토리를 분리했습니다.

```text
duduz/
├── package.json
├── vite.config.js       # Vite 빌드 도구 설정 (React 플러그인 등)
├── index.html           # 앱의 HTML 진입점
└── src/
    ├── main.jsx         # React 앱 시작점 (DOM 렌더링)
    ├── App.jsx          # 최상위 컴포넌트 (향후 React Router 추가 시 라우팅 트리 정의)
    │
    ├── assets/          # 빌드에 포함될 정적 리소스 (로고, 폰트, 아이콘 등)
    ├── components/      # 재사용성을 위한 UI 컴포넌트 집합
    │   ├── common/      # 전역적으로 쓰이는 기본 UI (Button, Modal, Input 등)
    │   ├── calendar/    # 캘린더 전용 도메인 UI (Grid, EventItem 등)
    │   └── agents/      # 에이전트 전용 도메인 UI (ProfileCard, AgentAnimation 등)
    │
    ├── pages/           # 화면별 최상위 페이지 컴포넌트 (URL 라우팅 단위)
    │   ├── Onboarding/  # 사용자 프로필 입력 & 달력 스크린샷 업로드 페이지
    │   ├── AgentSelection/ # 조력자가 될 AI 에이전트를 고르는 마켓/분석 페이지
    │   └── Dashboard/   # 제안된 일정 확인 및 수락/거절을 하는 메인 캘린더 화면
    │
    ├── hooks/           # UI에서 분리된 비즈니스 로직 (useCalendarData 등 커스텀 훅)
    ├── services/        # AI 서버, 외부 API 등 통신을 전담하는 비동기 레이어
    ├── store/           # Zustand 등을 사용한 전역 상태 저장소 (전체 데이터 보관)
    ├── styles/          # 전역 컬러 토큰, CSS 변수 및 공용 스타일 모음
    └── utils/           # 날짜 포맷 변환, 문자열 포맷팅 등의 순수 함수 모음
```

## 🛠️ 주요 스택
- **프레임워크**: React (Vite 기반)
- **상태 관리**: Zustand (설치 완료, `store/` 폴더에서 사용 예정)
- **라우팅**: React Router DOM (설치 완료, `App.jsx` 및 `pages/` 폴더에서 라우트 구성 예정)
- **아이콘**: Lucide React (설치 완료)
- **스타일링**: 표준 CSS 활용 예정 (`styles/` 참조)
