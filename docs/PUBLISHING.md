# 천일야화 — 새 이야기 추가하기

새 이야기를 추가할 때는 **이미지 1개 + JSON 항목 1개**만 넣으면 됩니다.

## 1. 만화 이미지 넣기

- `public/episodes/<slug>.webp` 위치에 이미지를 넣습니다.
- PNG/JPG 원본을 넣은 경우 `npm run optimize`를 실행하면 가로 최대 1600px WebP로 자동 변환·최적화됩니다.
- `npm run dev`나 `npm run build`를 실행할 때 썸네일(480×360)과 OG(1200×630) WebP가 자동으로 생성됩니다. (이미 최신이면 건너뜁니다.)

## 2. `src/data/episodes.json`에 항목 추가

필수 필드:

| 필드 | 설명 |
|------|------|
| `episodeNumber` | 이전 편 + 1 |
| `slug` | URL 및 이미지 파일명 (예: `ocean-currents`) |
| `title` | 제목 |
| `category` | `categories` 배열 중 하나 |
| `publishedAt` | 날짜 `YYYY-MM-DD` |
| `summary` | 한 줄 핵심 정리 |

선택 필드: `subtitle`, `readingMinutes`, `keywords`, `panels` (이미지 경로 `image`/`thumbnail`/`ogImage`는 `slug` 기준으로 자동 연결됩니다.)

## 3. 확인 및 배포

```bash
npm run dev      # 로컬 확인
npm run build    # dist/ 생성
```

`dist/`를 Vercel, Netlify, Cloudflare Pages 등 정적 호스팅에 배포합니다.  
`astro.config.mjs`의 `site`를 실제 도메인으로 바꾸면 RSS·OG URL이 올바르게 생성됩니다.
