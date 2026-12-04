# 몸생몸사 프런트엔드 (body-check-fe)

React + TypeScript + Vite 로 만든 PWA. 백엔드는 `body-check-be`(Spring Boot) 프로젝트다.

## 실행

```bash
npm install          # 처음 한 번
npm run dev          # 개발 서버: http://localhost:5173
```

백엔드(`http://localhost:8080`)가 켜져 있어야 화면에 데이터가 나온다.
백엔드 주소를 바꾸려면 `.env.example` 을 `.env` 로 복사해서 `VITE_API_BASE_URL` 을 고친다.

```bash
npm run build        # 배포용 파일을 dist 폴더에 만든다 (타입 검사 포함)
npm run preview      # 만든 파일을 http://localhost:4173 에서 확인한다
npm run lint         # 코드 검사
```

- 앱처럼 설치(PWA)되는지는 `npm run build` 후 `npm run preview` 로 확인한다. 개발 서버에서는 설치 기능이 꺼져 있다.
- `preview` 주소(4173)는 백엔드의 허용 주소에 없어서 API 가 막힌다.
  확인할 때는 백엔드 `.env` 에 `CORS_ALLOWED_ORIGINS=http://localhost:5173,http://localhost:4173` 을 넣는다.

## 폴더

| 위치 | 내용 |
| --- | --- |
| `src/App.tsx` | 주소와 화면 연결 |
| `src/pages/` | 화면 하나당 파일 하나 (홈, 개별 평가, 랜덤 평가, 올리기, 랭킹, 프로필, 랭킹 카드, 문의) |
| `src/admin/` | 운영자 화면과 운영자 API 호출, 로그인 토큰 보관 |
| `src/components/` | 여러 화면이 함께 쓰는 부품 (틀, 점수 버튼, 사진 자르기, 아이콘) |
| `src/lib/api.ts` | 백엔드 API 호출. 모든 요청에 `X-Rater-Key` 를 붙인다 |
| `src/lib/drawCard.ts` | 랭킹 카드(1080x1920) 그리기 |
| `src/lib/theme.ts`, `src/styles.css` | 서비스 이름, 테마의 문구와 색 (다크 모드 켬 = 상남자, 끔 = 공주님) |
| `public/tiers/` | 랭킹 카드의 점수 구간별 기본 이미지 |

## 화면과 주소

| 주소 | 화면 |
| --- | --- |
| `/` | 홈 (최신순 사진 목록) |
| `/photo/:nickname` | 개별 평가 |
| `/rate` | 랜덤 평가 |
| `/upload` | 올리기 |
| `/rank` | 랭킹 TOP 20, 닉네임 검색 |
| `/rank/:nickname` | 프로필 (점수, 순위, 사진 삭제) |
| `/rank/:nickname/card` | 랭킹 카드 만들기 |
| `/inquiry` | 문의하기 |
| `/admin/login` | 운영자 로그인 (메뉴에 없음. 주소를 직접 입력) |
| `/admin/images` | 운영자: 사진 목록, 승인·승인 취소·삭제 |
| `/admin/inquiries` | 운영자: 문의 목록, 처리 상태 변경 |
