# 공유 레벨·분석 서버 (Cloudflare Workers + D1)

사용자가 올린 레벨과 플레이 수, 하트 수를 모든 플레이어가 함께 보고, 레벨 난이도·리텐션 분석용 플레이 기록을 모읍니다. Cloudflare 서버에서 돌아가며 내 컴퓨터는 배포할 때만 씁니다. 무료 요금제로 충분합니다.

| 파일 | 역할 |
|---|---|
| `worker.js` | API: `GET /levels`, `POST /levels`(올리기), `POST /plays`, `POST /hearts`, `POST /events`(분석), `POST /onestore/claim`·`/onestore/pns`(원스토어 보석 결제) |
| `../assets/telemetry.js` | 게임 쪽 분석 기록 수집·전송 |
| `schema.sql` | D1 테이블: 공유(`levels`, `plays`, `hearts`), 분석(`devices`, `sessions`, `runs`), 원스토어 구매(`onestore_purchases`) |
| `wrangler.toml` | Worker 이름과 D1 연결 |
| `worker.test.mjs` | 로컬 자체 검사: `node server/worker.test.mjs` |
| `dev.mjs` | 로컬 테스트 서버: `node server/dev.mjs [포트] [DB 파일]` (기본 8787, 메모리 DB) |

## 배포 현황

- 서버 주소: `https://gearix-levels.gearix.workers.dev` (Cloudflare 하위 도메인 `gearix.workers.dev`)
- D1: `gearix-levels` (APAC), ID는 `wrangler.toml`에 있습니다.
- 코드를 고친 뒤 다시 올리기: `cd server && npx wrangler deploy`
- 테이블을 바꿨다면: `npx wrangler d1 execute gearix-levels --remote --file=schema.sql`

## 원스토어 보석 결제

게임은 구매 결과(`purchaseToken`)를 `/onestore/claim`으로 보내고, 서버가 원스토어 서버 API로 확인한 뒤 소비(consume)하고 이 기기의 구매 목록을 돌려줍니다. 게임은 구매 ID로 한 번만 지급합니다. `developerPayload`에는 게임의 익명 기기 ID가 들어갑니다. 테스트 결제(구매 ID가 `SANDBOX`로 시작)는 `sbpp.onestore.net`, 실결제는 `iap-apis.onestore.net`로 확인합니다.

- ONEconsole `라이선스 관리`의 값을 비밀 값으로 넣습니다(파일·커밋에 쓰지 않음): `npx wrangler secret put ONESTORE_CLIENT_ID`, `npx wrangler secret put ONESTORE_CLIENT_SECRET`
- 결제 알림(PNS) URL: `https://gearix-levels.gearix.workers.dev/onestore/pns` (게임이 결과를 못 받아도 다음 실행 때 지급)
- 인앱 상품 ID: `gems_10`, `gems_35`, `gems_80`(관리형). 보석 수는 `worker.js`의 `ONESTORE_GEMS`
- 리워드 광고 콜백(SSV) URL: `https://gearix-levels.gearix.workers.dev/onestore/ad-reward`. ONEconsole `수익화 > 인앱 광고`의 API Key와 같은 값을 `npx wrangler secret put ONESTORE_AD_KEY`로 넣습니다. 서명만 확인하고 200을 돌려주며, 힌트는 게임이 SDK 결과로 지급합니다.

## 처음 배포 (새 계정에서 다시 만들 때)

```bash
cd server
npx wrangler login
npx wrangler d1 create gearix-levels
```

`d1 create`가 출력한 `database_id`를 `wrangler.toml`에 넣은 뒤:

```bash
npx wrangler d1 execute gearix-levels --remote --file=schema.sql
npx wrangler deploy
```

`deploy`가 알려 준 주소(`https://gearix-levels.<계정>.workers.dev`)로 게임을 빌드합니다.

```bash
LEVELS_API=https://gearix-levels.gearix.workers.dev node scripts/build_targets.js itchio
```

`LEVELS_API` 없이 빌드하면 올리기 버튼이 없고 내장 레벨만 보입니다.

## 운영

- 레벨 내리기: `npx wrangler d1 execute gearix-levels --remote --command "UPDATE levels SET hidden = 1 WHERE title = '...'"`
- 남용 제한: 기기당 하루 20개 업로드, 기기·레벨·날짜당 플레이 1회 집계, 기기·레벨당 하트 1개.
- 기기 ID는 게임이 만든 무작위 값이며 개인정보는 저장하지 않습니다.

## 분석 기록

게임(`assets/telemetry.js`)이 보내는 기록입니다. 기기 ID는 게임이 만든 무작위 값이고, 국가는 Cloudflare가 접속 위치로 판단한 값입니다. IP는 저장하지 않습니다.

| 테이블 | 한 줄 단위 | 내용 |
|---|---|---|
| `devices` | 기기 | 처음·마지막 접속, 국가, 세션 수 (리텐션 기준) |
| `sessions` | 접속 1회 | 시작·마지막 시각, 화면에 띄워 둔 시간(`active`), 스토어, OS, 브라우저, 모바일 여부, 화면 크기, 언어, 시간대, 스토어 iframe 안 여부 |
| `runs` | 레벨 시도 1회 | 레벨(`c:정규 id`, `i:난이도:번호`, `s:공유 키`, `u:로컬 레벨 id`), 플레이 시간(일시정지 제외), 기어 변경 수, 힌트 2종 사용 수, 클리어 여부 |

시도는 클리어, 나가기, 다른 레벨 시작, 창 닫기 중 먼저 일어난 때 끝납니다. 상점에 다녀오는 동안은 이어집니다. 편집기 테스트 플레이는 기록하지 않습니다.

조회는 `npx wrangler d1 execute gearix-levels --remote --command "<SQL>"`로 합니다.

레벨별 난이도:

```sql
SELECT ref, COUNT(*) AS attempts, COUNT(DISTINCT device) AS players,
  ROUND(AVG(cleared) * 100, 1) AS clear_pct, ROUND(AVG(ms) / 1000.0, 1) AS avg_sec,
  ROUND(AVG(moves), 1) AS avg_moves, ROUND(AVG(fake + gear), 2) AS avg_hints
FROM runs GROUP BY ref ORDER BY clear_pct;
```

일별 접속자와 평균 플레이 시간:

```sql
SELECT date(started / 1000, 'unixepoch') AS day, COUNT(DISTINCT device) AS dau,
  COUNT(*) AS sessions, ROUND(AVG(active) / 60000.0, 1) AS avg_min
FROM sessions GROUP BY day ORDER BY day DESC;
```

첫 접속일 기준 D1·D7 리텐션:

```sql
SELECT date(d.first_seen / 1000, 'unixepoch') AS cohort, COUNT(*) AS users,
  SUM(EXISTS (SELECT 1 FROM sessions s WHERE s.device = d.device
    AND date(s.started / 1000, 'unixepoch') = date(d.first_seen / 1000, 'unixepoch', '+1 day'))) AS d1,
  SUM(EXISTS (SELECT 1 FROM sessions s WHERE s.device = d.device
    AND date(s.started / 1000, 'unixepoch') = date(d.first_seen / 1000, 'unixepoch', '+7 day'))) AS d7
FROM devices d GROUP BY cohort ORDER BY cohort DESC;
```

국가·환경별 유저:

```sql
SELECT country, store, os, browser, mobile, COUNT(DISTINCT device) AS users
FROM sessions GROUP BY 1, 2, 3, 4, 5 ORDER BY users DESC;
```
