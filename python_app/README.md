# 레이더 차트 빌더 (Python / Streamlit)

`../` 루트의 React+TS+ECharts 버전과 동일한 기능을 Python(Streamlit + ECharts)으로 구현한 버전입니다.

## 실행

```bash
cd python_app
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
streamlit run app.py
```

## 기능

### 1단계 — 기준값 설정
- 축 이름, min, max, 단위 입력
- 축 추가/삭제, 드래그로 순서 변경
- 템플릿 저장/불러오기/삭제 (같은 폴더의 `templates.json`에 저장됨 — 브라우저 localStorage 대신 서버 측 파일 사용)

### 2단계 — 데이터 입력
- 설정된 축에 맞춰 입력 필드 자동 생성
- 여러 데이터셋(케이스 A, B, …) 추가·비교

### 3단계 — 차트
- ECharts radar, 축별 min/max를 `radar.indicator`에 개별 적용
- 툴팁: 실제 입력값 + 기준 범위 표시 (정규화값 아님)

## 기술 스택

- Streamlit
- streamlit-echarts (ECharts 렌더링 + JS 콜백)
- streamlit-sortables (드래그 정렬)
