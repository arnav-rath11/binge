# Binge

A streaming-platform testbed for the ECE mini-project *Non-Intrusive OTT Experience Monitoring and Diagnostic System*.
It plays openly licensed films, shows a QR marker saying who is watching what, and can inject faults on purpose.
Binge never makes a network call to the Pi.

## Add your videos
Copy the files into the `videos/` folder. Use either name:

| Film | Simple name | Or the name in MOVIES.md |
|---|---|---|
| Big Buck Bunny | `videos/bbb.mp4` | `big_buck_bunny_1080p_h264.mov` |
| Hero | `videos/hero.mp4` | `HERO_-_Blender_Open_Movie-full_movie.webm` |
| Coffee Run | `videos/cofrun.mp4` | `Coffee_Run_-_Blender_Open_Movie-full_movie.webm` |
| Sintel | `videos/sintel.mp4` | `sintel-2048-stereo.mp4` |
| Charge | `videos/charge.mp4` | `Charge_-_Blender_Open_Movie-full_movie.webm` |
| Spring | `videos/spring.mp4` | `Spring_-_Blender_Open_Movie_-_YouTube.mp4` |

`.mov`, `.webm` and `.mkv` work with the simple name too. Do not rename a webm file to `.mp4`.
(`.mkv` needs packaging before it will play.)

## Run locally
Needs Node 20 or newer.
```
npm install
npm run dev          # http://localhost:3000
```
Films in `videos/` play straight away, at their original quality only.

### 1080p to 360p switching
Needs ffmpeg (`winget install ffmpeg`).
```
npm run package                # every film found in videos/
npm run package -- sintel      # just one
```
This writes `out/<id>/`; reload the page. 1080p is made only when the source is at least 1920 wide or 1000 tall.

`npm test`, `npm run lint`, `npm run build`. Deployment: [docs/DEPLOY.md](docs/DEPLOY.md).

## What is in the app
- Home with a film picker under the banner (the `featured` film shows first), Movies with genre filter and sorting, search.
- Profile menu: Profile, My List, Settings, About, Switch profile.
- Settings per profile: quality, speed, skip length (5, 10, 30 s), subtitles, clear history and list.
- Player: play/pause, rewind and forward, seek bar, volume, quality, speed, fullscreen. Double-click the left or
  right third to skip, the middle for fullscreen.

## Catalogue
`MOVIES.md` is the source. `npm run catalogue` (part of `dev` and `build`) writes `data/titles.ts`.
- Film ids: `bbb`, `hero`, `cofrun`, `sintel`, `charge`, `spring` (from the poster file names; `- id:` overrides).
- Artwork is in `posters/` as `<id>-poster.jpg` (2:3) and `<id>-backdrop.jpg` (16:9, ideally 1920 wide or more).
- Subtitles: add `subtitles/<id>.vtt`.

## Marker
```
M1|<sid>|<user>|<title>|<state>|<muted>|<seq>|<fault>
```
| Field | Value |
|---|---|
| sid | 6 of `a-z0-9`, new on every Play press |
| user, title | up to 8 of `a-z0-9` |
| state | `S` no picture yet, `P` playing, `A` paused, `E` ended or stopped (3 s, then hidden) |
| muted | `1` if muted or volume 0 |
| seq | 0 to 9999, +1 per second |
| fault | `0`, `blk`, `frz`, `stl`, `seg` |

QR version 3 (fixed), error correction M, 2-module quiet zone, black on white. Square of side 12vw including the
quiet zone, 1.5% from the top and right. `buildPayload` in `lib/marker.ts`. `?debug=1` shows the text bottom-left.

### Reading it on the Pi
Do **not** use OpenCV's plain `QRCodeDetector`: on 400 clean rendered markers it read only 365.
`cv2.QRCodeDetectorAruco`, `pyzbar` and `zxing-cpp` each read 400 of 400. Crop to the top-right corner first.
(Measured on rendered images, not on HDMI capture.)

## Faults
| Key | Code | Effect | Default |
|---|---|---|---|
| Alt+1 | blk | Black layer over video and controls, audio continues | 5 s |
| Alt+2 | frz | Frame held on screen, video runs underneath | 6 s |
| Alt+3 | stl | Loading stopped and buffer flushed: real stall with spinner | 6 s |
| Alt+4 | seg | Extra delay (1500 ms) on every segment request | 20 s |
| Alt+0 | | Cancel | |

- One fault at a time. `fault` is set only if the injection really happened: `stl` and `seg` need hls.js, so they do
  nothing on Safari or on the mp4 fallback.
- **`seg` at 1500 ms does not cause buffering on a healthy link**, because a 4 s segment still arrives faster than it
  plays. For visible stalls set the delay in `/lab` to about 9000 ms and the duration to 40 s, or combine it with `tc netem`.
- Scenarios: `/watch/<id>?scenario=demo`, then press Play. Times count from that press. Build your own in `/lab`
  (passcode `NEXT_PUBLIC_LAB_CODE`, a convenience lock only since the value is in the browser bundle).

## Known limits
- The browser's Back button leaves the player at once, without the 3 s `E` marker. Use the on-screen back arrow.
- In fullscreen, Esc only leaves fullscreen (the browser owns that key). Press Esc again to stop.
- iPhone browsers do not allow page fullscreen; the player fills the window.
- The forward buffer is capped at 12 s so that network faults show up quickly (`lib/usePlayback.ts`).
- The Kids profile is not filtered by maturity rating.
