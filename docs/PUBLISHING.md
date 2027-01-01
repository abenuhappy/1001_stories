# 천일야화 — 새 이야기 추가하기

새 이야기를 추가할 때는 **이미지 1개 + JSON 항목 1개**만 넣으면 됩니다.

## 1. 만화 이미지 넣기

- 로컬 원본 폴더(`source/<폴더명>/`)에 컷별 이미지(PNG/JPG)를 넣은 뒤 아래 명령으로 변환합니다:
  ```bash
  npm run optimize -- "source/<폴더명>" <slug>
  ```
- 자동으로 `public/episodes/<slug>/01.webp`, `02.webp` ... (가로 최대 1080px WebP)로 최적화되어 저장됩니다.
- `npm run dev`나 `npm run build`를 실행할 때 첫 번째 컷(`01.webp`)에서 썸네일(480×360)과 OG(1200×630) WebP가 자동으로 생성됩니다. (이미 최신이면 건너뜁니다.)

## 2. `src/data/episodes.json`에 항목 추가

필수 필드:

| 필드 | 설명 |
|------|------|
| `episodeNumber` | 이전 편 + 1 |
| `slug` | URL 및 폴더명 (예: `cryptocurrency`) |
| `title` | 제목 |
| `category` | `categories` 배열 중 하나 |
| `publishedAt` | 날짜 `YYYY-MM-DD` |
| `panelCount` | 웹툰 컷 수 (예: `6`) |
| `summary` | 한 줄 핵심 정리 |

선택 필드: `subtitle`, `readingMinutes`, `keywords`, `panels` (이미지 경로 `images`/`thumbnail`/`ogImage`는 `slug`와 `panelCount` 기준으로 자동 연결됩니다.)

## 3. 확인 및 배포

```bash
npm run dev      # 로컬 확인
npm run build    # dist/ 생성
```

`dist/`를 Vercel, Netlify, Cloudflare Pages 등 정적 호스팅에 배포합니다.  
`astro.config.mjs`의 `site`를 실제 도메인으로 바꾸면 RSS·OG URL이 올바르게 생성됩니다.
