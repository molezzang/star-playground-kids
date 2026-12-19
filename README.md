# 별별놀이터

아이들이 컴퓨터와 겨루는 게임 모음 사이트예요. 게임 23개, 게임마다 30단계가 있어요.

**바로 놀기:** https://molezzang.github.io/star-playground-kids/

점수와 단계 기록은 각자 쓰는 폰(브라우저)에 저장돼요. 로그인은 필요 없어요.

## 실행하기 (Windows)

`별별놀이터-실행.bat`을 더블클릭하면 개발 서버가 켜져요. 처음 한 번은 설치 때문에 조금 걸려요. 브라우저에서 http://localhost:5173 으로 들어가면 돼요.

터미널에서 직접 켤 때:

```bash
npm install
npm run dev
```

## 구조

- `app/page.tsx` — 게임 허브와 게임들
- `app/store/` — 별별 추천상점 (놀이 아이디어 목록)
- `.github/workflows/deploy.yml` — main에 올리면 GitHub Pages로 자동 배포

## 명령어

- `npm run dev` — 개발 서버
- `npm run build` — `out/` 폴더에 정적 사이트 만들기
- `npm test` — 빌드 후 기본 테스트
