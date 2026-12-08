---
title: Orfeu
emoji: 🎤
colorFrom: yellow
colorTo: red
sdk: docker
app_port: 7860
short_description: Uma peça, com partitura, tomadas e mixagem
models:
  - m-a-p/SheetSage2
  - m-a-p/YuE2-3B
  - ACE-Step/Ace-Step1.5
  - ACE-Step/ACE-Step-v1-3.5B
  - Tongyi-MAI/Z-Image-Turbo
  - HeartMuLa/HeartTranscriptor-oss
tags:
  - audio-to-score
  - music-generation
  - text-to-music
  - music-transcription
---

# Orfeu

The web app uses **Next.js App Router, React, TypeScript and Tailwind CSS 4**.
See [web architecture](docs/web-architecture.md) for styling conventions, shared
layouts, session handling and manual review notes.

`/` lists the pieces in the signed-in account, dataset `<username>/orfeu-pecas`.
`/peca/[id]` is the workshop: the score in the center, the takes beside it, the mix along the bottom.
Generate, transcribe and separate are actions on that page. They call the queue in `engines/fila`.
Each action's origin comes only from the environment (`MODAL_ENGINE_ORIGIN`, `MODAL_YUE2_ORIGIN`,
`MODAL_TRANSCREVER_ORIGIN`, `MODAL_SEPARAR_ORIGIN`) and stays empty until you set it.
`/peca/demo` opens an example piece with no account.

ACE-Step 1.5 and YuE2 make the music. SheetSage2 writes melody and chords. Demucs separates stems.
The weights keep the license they were published with.

## Run locally

Requires Node 24 and FFmpeg/FFprobe on PATH.
Run `npm ci`, configure values from `env.example` in `.env.local`, then `npm run dev`.
Open http://localhost:3000. The example piece is at http://localhost:3000/peca/demo.

## Hosting

The frontend runs on a CPU Docker Space. ACE-Step 1.5 and YuE2-Turbo each run on a private
Modal L40S app, reached only through this app's authenticated server routes
(`/api/modal/jobs` and `/api/modal/file`): the job's model picks the app. Nothing is tried on
ZeroGPU first and nothing falls back to it. The other jobs run on Gradio ZeroGPU Spaces, which
the browser calls with the signed-in user's own token:

| Engine | Used for |
| --- | --- |
| **orfeu-acestep15** | ACE-Step 1.5 (turbo, base and its 1.7B planner): songs, instrumentals, restyle, rewrite (3 to 90 seconds), extend and new parts. The planner also writes Simple mode's style and lyrics and serves Enhance |
| **orfeu-yue2** | YuE2-Turbo (YuE2 with its AR stage on vLLM): songs, score planning, score-based instrumentals and covers |
| Orfeu-Engine (ZeroGPU) | Transcription (SheetSage2), lyrics with section tags (HeartTranscriptor), Demucs stems, the scene for a song's artwork (Qwen3-4B-Instruct), and ACE-Step 1 rewrites shorter than 3 or longer than 90 seconds |
| Orfeu-Art (ZeroGPU) | Z-Image Turbo song artwork |

Generate has three modes. Simple and Custom offer YuE2-Turbo (the default) or ACE-Step 1.5.
In Simple, ACE-Step 1.5's planner writes the style and lyrics from one line and the chosen
model performs them; Custom takes your own, and Enhance fills out a short style with the same
planner. ACE-Step 1.5 songs and all instrumentals take a length; YuE2-Turbo sings to the length
of the lyrics, and has temperature and guidance under Advanced. Get lyrics marks the sections
it hears: [verse], [chorus], [bridge], [intro], [inst] and [outro].
**Cover** takes a dropped song (its first five minutes) and has YuE2-Turbo perform its melody
and chords in a new style. **Get lyrics** transcribes the song's words with
HeartTranscriptor so they can be checked or rewritten first; left empty, the cover sings the
song's own words. With Instrumental on, the melody is played instead of sung.

New songs receive artwork from [Z-Image Turbo](https://huggingface.co/Tongyi-MAI/Z-Image-Turbo)
(Apache 2.0) on the Orfeu-Art ZeroGPU Space, which the browser calls with the signed-in user's
token (the `art` job). The title is passed only as a lowercase theme and the lyrics not at all,
because Z-Image paints any words it is given. The audio is ready first; artwork failure keeps the gradient thumbnail.
Covers are saved as WebP alongside the audio in the user's private dataset. Songs made before
this keep their DreamLite-base artwork.

Every song can show its lyrics and style, and can be made **public** or private. Public songs
are copied to a public dataset in the user's own account, `<username>/orfeu-shared`
(`index.json` plus each song's MP3 and artwork), which Explore finds through Hugging Face's
dataset search. Explore shows who made each song (their Hugging Face name and picture, linked to
their profile). Making a song private again deletes its files and squashes that dataset's history.

Each Modal backend retains CPU memory snapshots, zero minimum workers, one
maximum L40S worker, and the existing 120-second idle window. Its proxy token
stays on the server. Result downloads use encrypted, expiring tickets tied to
the signed-in user and the Modal app that made the file. A Modal failure is reported; it does
not switch to ZeroGPU.

Hosting more than two ZeroGPU Spaces on one account requires PRO.

Before deploying, configure these Space settings:

- Secret `SESSION_SECRET`: 32 random bytes encoded as 64 hexadecimal characters.
- Variable `APP_ORIGIN`: `https://YOUR_HF_USER-orfeu.hf.space`.
- Variable `MODAL_ENGINE_ORIGIN`: your ACE-Step 1.5 URL. Empty until you set it.
- Variable `MODAL_YUE2_ORIGIN`: your YuE2 URL. Empty until you set it.
- Variables `MODAL_TRANSCREVER_ORIGIN` and `MODAL_SEPARAR_ORIGIN`: empty until those actions have a deploy.
- Secrets `MODAL_PROXY_KEY` and `MODAL_PROXY_SECRET`: one Modal proxy auth token (`wk-…` and `ws-…`) that opens both apps. Without them every generation answers "The Modal GPU connection is not configured."
- Optional `NEXT_PUBLIC_HF_*_SPACE` and `NEXT_PUBLIC_HF_*_ORIGIN` overrides for each engine, read at build time; see `env.example`.

The app publishes its own OAuth client as a Client ID Metadata Document at
`/oauth/client`; set the Space variable `HF_OAUTH_CLIENT_ID` to
`https://YOUR_HF_USER-orfeu.hf.space/oauth/client` (locally the engine's older client is used).
Sign-in uses authorization code with PKCE and asks for `openid profile read-repos write-repos
manage-repos`, so it can keep pieces in a private dataset in the
user's own account, `<username>/orfeu-pecas`. No owner Hugging Face token is required or used.

User access tokens are encrypted in HttpOnly cookies and expire within eight hours. The
browser calls the engine Spaces and the Hub itself, so `/api/auth/token` hands the
signed-in user's own token to this app's pages (same-origin requests only). Engine calls
come from each user's own connection: calls made from this Space's shared address were
rate-limited by Hugging Face. Serve the app over HTTPS and keep the session secret stable
across restarts. Login opens the app at its own origin so it does not depend on
third-party cookies. Backend score downloads expire after 24 hours.

### The Flutter app

The Orfeu Flutter app (`orfeu_app` in this repository) signs in with Hugging Face on the
device, using this app's OAuth client and the `orfeu://oauth/callback` redirect listed in
`/oauth/client`, or with a pasted access token. It calls the authenticated routes
(`/api/modal/jobs` and `/api/modal/file`) with the user's token as
`Authorization: Bearer hf_…`. The server checks the token with Hugging Face's `whoami-v2`, keeps
the answer for five minutes, and skips the same-origin check for these requests, which carry no
cookie. A request with an `Authorization` header never falls back to the session cookie.

Songs and scores saved by the app keep FLAC audio and name it in the entry's `audio` field
(`songs/<id>.flac`); the library reads that field and otherwise uses `<id>.mp3`.

## Limits

Audio for transcription must be 5 seconds to 10 minutes and under 100 MB. Audio sent
from the studio must be 3 seconds to 4 minutes (stem splits up to 6 minutes). The whole recording is
validated and submitted; longer input is rejected, not silently truncated.

ACE-Step 1.5 and YuE2-Turbo generation uses Modal and does not consume the user's
Hugging Face ZeroGPU allowance. Remaining ZeroGPU jobs use that user's allowance.
Each Modal model has one GPU worker and queues inference requests. ACE-Step 1.5 rewrites
3 to 90 seconds at a time.

A band follows the beat grid and chords measured from your take, not its phrasing, because
ACE-Step's Singing2Accompaniment ControlNet is unreleased. Steady singing follows well; a take
with no clear pulse falls back to matching its key only. Studio edits send at most four minutes
of audio at once.

SheetSage2 produces melody and chord lead sheets, not a complete orchestral score.
Review AI notation before performing. The model weights are CC BY-NC 4.0
(non-commercial). Fonts are distributed by [Fontshare](https://www.fontshare.com/licenses).

## Checks

`npm run typecheck` and `npm run build` verify the production frontend, and
`node scripts/waveform.test.mjs` the studio's waveform, time and selection helpers.

Orfeu accounts ([docs/orfeu-accounts.md](docs/orfeu-accounts.md)) can be exercised without a
Supabase project: `scripts/fake-supabase.mjs` stands in for one, and
`node --test scripts/auth-flow.test.mjs` runs sign-in, renewal, sign-out and the library
token against it and a running copy of the app (the commands are at the top of the
stand-in). That checks the app's side only, so sign in against the real project too.

Before publishing, verify real Hugging Face login, Orfeu account sign-in with each method
the project has on, full audio processing, score playback and editing, both themes,
keyboard controls and reduced motion.
