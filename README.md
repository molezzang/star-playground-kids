# 별별놀이터

아이들이 컴퓨터와 겨루는 게임 모음 사이트예요. 게임 23개, 게임마다 30단계가 있어요.

## 실행하기 (Windows)

`별별놀이터-실행.bat`을 더블클릭하면 개발 서버가 켜져요. 브라우저에서 http://localhost:5173 으로 들어가면 돼요.

터미널에서 직접 켤 때:

```bash
npm install
npm run dev
```

## 구조

- `app/page.tsx` — 게임 허브와 게임들
- `app/store/` — 별별 추천상점 (쿠팡 파트너스 링크 포함)
- `app/api/scores/` — 점수 저장 API
- `db/` — Cloudflare D1 + Drizzle 스키마, `drizzle/` — DB 마이그레이션
- `worker/index.ts` — Cloudflare Worker 진입점
- `vite.config.ts` — 로컬 개발용 D1 설정

## 명령어

- `npm run dev` — 개발 서버
- `npm run build` — 배포용 빌드
- `npm test` — 빌드 후 기본 테스트
