# 천일야화

역사·인문·과학·사회 이야기를 만화로 담아두는 정적 웹 페이지입니다.

## 실행 및 빌드

```bash
npm install
npm run dev      # 썸네일·OG 자동 생성 후 개발 서버 실행
npm run build    # 썸네일·OG 자동 생성 후 정적 빌드 (dist/)
npm run preview
```

## 새 이야기 추가

1. `public/episodes/<slug>.webp`에 만화 이미지를 넣습니다. (PNG/JPG로 넣었다면 `npm run optimize`로 WebP 변환)
2. `src/data/episodes.json`에 항목을 추가합니다.
3. `npm run dev` 또는 `npm run build`를 실행하면 썸네일·OG 이미지와 페이지가 자동으로 생성됩니다.

자세한 내용은 [docs/PUBLISHING.md](docs/PUBLISHING.md) 참고.
