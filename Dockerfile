# 프런트엔드를 "이미지"로 만드는 방법을 적은 파일. 두 단계로 나눈다.
#   1단계(build): React 코드를 브라우저가 읽는 파일(HTML, JS, CSS)로 빌드한다. Node 가 필요하다.
#   2단계: 빌드 결과만 웹 서버(Caddy)에 담는다. Node 와 소스 코드는 최종 이미지에 들어가지 않는다.

# ---------- 1단계: 빌드 ----------
FROM node:22-alpine AS build
WORKDIR /app

# 패키지 목록만 먼저 복사해서 설치한다. 코드만 고쳤을 때는 이 느린 단계를 건너뛴다.
COPY package.json package-lock.json ./
RUN npm ci

COPY . .
# 운영 빌드에서는 API 주소를 따로 주지 않는다: 화면과 API 가 같은 도메인이라 /api/... 로 바로 부른다.
RUN npm run build

# ---------- 2단계: 실행 ----------
FROM caddy:2-alpine
# 빌드 결과를 Caddy 가 내보낼 폴더에 넣는다. Caddy 의 설정(Caddyfile)은 백엔드 저장소의 deploy 폴더에 있다.
COPY --from=build /app/dist /srv
