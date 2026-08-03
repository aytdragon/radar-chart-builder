# 레이더 차트 빌더

축 개수·이름·기준값(min/max)을 직접 설정하고, 여러 데이터셋을 겹쳐 비교하는 레이더 차트 빌더입니다.

## 실행

```bash
npm install
npm run dev
```

## 기능

### 1단계 — 기준값 설정
- 축 이름, min, max, 단위 입력
- 축 추가/삭제, 드래그로 순서 변경
- localStorage 템플릿 저장/불러오기/삭제

### 2단계 — 데이터 입력
- 설정된 축에 맞춰 입력 필드 자동 생성
- 여러 데이터셋(케이스 A, B, …) 추가·비교

### 3단계 — 차트
- ECharts radar, `radar.indicator`에 축별 min/max 개별 적용
- 툴팁: 실제 입력값 + 기준 범위 표시

## 기술 스택

- React + TypeScript
- Vite
- ECharts (`echarts`, `echarts-for-react`)
- @dnd-kit (드래그 정렬)
