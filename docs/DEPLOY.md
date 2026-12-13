# Deploying Binge

Order: Firebase, R2, Vercel, then finish the two settings that need the Vercel address.
Commands are written for PowerShell.

## 1. Firebase (anonymous sign-in only)
1. console.firebase.google.com > Add project (Analytics off).
2. Build > Authentication > Get started > Sign-in method > **Anonymous** > Enable.
3. Project settings > Your apps > Web app. Copy `apiKey`, `authDomain`, `projectId`, `appId`.

Without these values Binge still works with local profiles.

## 2. Package the films
Install ffmpeg (`winget install ffmpeg`), put the films in `videos\` (see README), then:
```powershell
npm run package
```
The result is `out/<id>/` with 360p, 480p, 720p and, for HD sources, 1080p. 1080p adds a lot of size: check the
size of `out` (the free R2 tier holds 10 GB).

## 3. Cloudflare R2
1. Cloudflare dashboard > R2 > Create bucket, for example `binge-media`.
2. Bucket > Settings > Public access: enable the r2.dev URL (rate limited, fine for a demo) or attach your own domain.
3. Settings > CORS policy:
```json
[{"AllowedOrigins":["https://<your-binge>.vercel.app","http://localhost:3000"],
  "AllowedMethods":["GET","HEAD"],"AllowedHeaders":["*"],
  "ExposeHeaders":["Content-Length","Content-Range","ETag"],"MaxAgeSeconds":3600}]
```
4. Upload with rclone (`winget install Rclone.Rclone`). Create an R2 API token (Object Read & Write), run
   `rclone config`, make a remote named `r2` of type S3, provider Cloudflare, with the token's keys and endpoint. Then:
```powershell
rclone copy out r2:binge-media --include "*.m3u8" --header-upload "Content-Type: application/vnd.apple.mpegurl" --s3-no-check-bucket --progress
rclone copy out r2:binge-media --include "*.ts"   --header-upload "Content-Type: video/mp2t" --s3-no-check-bucket --progress
rclone copy out r2:binge-media --include "*.mp4"  --header-upload "Content-Type: video/mp4" --s3-no-check-bucket --progress
```
`wrangler` alternative (one file per command; wrangler limits single uploads to 300 MiB, so use rclone for large `source.mp4`):
```powershell
npx wrangler r2 object put binge-media/bbb/master.m3u8 --file out/bbb/master.m3u8 --content-type application/vnd.apple.mpegurl --remote
```

## 4. Vercel
1. Push the project to a GitHub repository (`videos/` and `out/` are ignored). Commit `posters/`.
2. vercel.com > Add New > Project > import it. Framework: Next.js, defaults are fine.
3. Environment variables: everything in `.env.example`.
   `NEXT_PUBLIC_MEDIA_BASE_URL` is the R2 public URL with no trailing slash.
4. Deploy. These values are baked in at build time, so redeploy after changing one.

## 5. Finish
- Firebase > Authentication > Settings > Authorised domains: add `<your-binge>.vercel.app`.
- R2 CORS: put the real Vercel address in `AllowedOrigins`.

## 6. Smoke test
1. `https://<r2-url>/bbb/master.m3u8` downloads a short text playlist.
2. Open the site, pick a profile, press Play: fullscreen, QR top-right, picture starts.
3. The quality menu lists 1080p down to 360p (if it shows only "Original", the mp4 fallback is in use: check CORS).
4. Alt+3 shows a spinner and then recovers.
5. Scan the QR with a phone: the state letter follows pause and play.
6. Firebase > Authentication > Users shows an anonymous user.
