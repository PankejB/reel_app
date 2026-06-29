# SocialVibe AI Studio

> An **AI Creative Operating System** for short-form content. Model-agnostic. Plugin-extensible. A coalition of AI agents analyzes, decides, and executes — you make the creative calls.

![SocialVibe AI Studio Demo](public/demo.gif)

SocialVibe AI Studio is not another video editor with AI features bolted on. It is an operating system where every capability is an AI agent that acts on intent, and manual tools are the escape hatch — never the primary path.

## 🚀 One-Click Install & Run

Pick whichever option suits you — all of them get you running in under 2 minutes.

### Option 1 — One-command local setup (macOS / Linux / WSL)

```bash
git clone https://github.com/PankejB/reel_app.git && cd reel_app && ./setup.sh
```

That's it. `setup.sh` automatically:
1. Installs Bun (if missing)
2. Installs all dependencies
3. Generates the Prisma client
4. Creates the SQLite database
5. Starts the dev server at **http://localhost:3000**

> **Windows:** double-click `setup.bat` or run `git clone ... && cd reel_app && setup.bat`

### Option 2 — One-click cloud dev (GitHub Codespaces)

[![Open in GitHub Codespaces](https://github.com/codespaces/badge.svg)](https://codespaces.new/PankejB/reel_app?quickstart=1)

Opens a full VS Code environment in your browser with everything pre-installed. The dev server auto-forwards to a public URL. No local setup required.

### Option 3 — One-click deploy (Vercel)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/PankejB/reel_app&project-name=socialvibe-ai-studio&repository-name=socialvibe-ai-studio)

Clones the repo to your GitHub and deploys a live URL on Vercel in one click. The `vercel.json` config handles build + database setup automatically.

### Option 4 — Instant dev in browser (StackBlitz)

[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz.svg)](https://stackblitz.com/github/PankejB/reel_app)

Runs the full app in your browser — no install, no terminal. The `.stackblitzrc` boots the setup script and dev server automatically.

---

### Manual setup (if you prefer)

```bash
git clone https://github.com/PankejB/reel_app.git
cd reel_app
bun install          # install dependencies
bun run db:generate  # generate Prisma client
bun run db:push      # create the database
bun run dev          # start dev server → http://localhost:3000
```

Or use the npm script shortcut: `bun run setup` (setup only) or `bun run setup:start` (setup + start).

---


## Key Architectural Principle — Model-Agnostic by Design

**Every AI capability is accessed through a standardized provider interface.** Replacing one model with another requires **no changes to business logic or the UI**. New AI providers are installable as plugins.

```
┌─────────────────────────────────────────────────────────┐
│  UI / Agents / Business Logic                            │
│  (depend ONLY on capability interfaces — never SDKs)     │
├─────────────────────────────────────────────────────────┤
│  Provider Registry  ←  resolves active provider per cap  │
├─────────────────────────────────────────────────────────┤
│  LLMProvider  │  VLMProvider  │  ImageGenProvider  │ ... │
│  (interface)  │  (interface)  │  (interface)       │     │
├─────────────────────────────────────────────────────────┤
│  z-ai-llm  │  ollama  │  openai  │  claude  │  comfyui  │
│  (built-in) │  (plugin)│  (plugin)│  (plugin)│  (plugin) │
└─────────────────────────────────────────────────────────┘
```

The 7 standardized capabilities:

| Capability | Interface | Example Providers |
|---|---|---|
| `llm.chat` | `LLMProvider` | Z.ai GLM, Ollama, llama.cpp, LM Studio, OpenAI, Gemini, Claude, GLM, DeepSeek, Grok, Mistral, OpenRouter |
| `vlm.understand` | `VLMProvider` | Z.ai Vision, Gemini, Claude, SAM2 |
| `image.generate` | `ImageGenProvider` | Z.ai Image Gen, ComfyUI, FLUX, SDXL, OpenAI DALL·E |
| `asr.transcribe` | `ASRProvider` | Z.ai ASR, Faster-Whisper, Whisper |
| `tts.speak` | `TTSProvider` | Z.ai TTS, Piper, XTTS, Coqui |
| `video.understand` | `VideoUnderstandingProvider` | Z.ai Video, Gemini |
| `web.search` | `WebSearchProvider` | Z.ai Search |

**Swapping providers is a registry change.** Agents, API routes, and the UI never import a concrete SDK — they ask the registry for "the active `llm.chat` provider" and get back an interface.

## Features

- **Natural-language command bar** — state an intent, the Creative Director agent interprets it into a multi-step plan with the right specialist agents and capabilities
- **AI agent coalition** — Creative Director, Video Editor, Background Artist, Fashion Expert, Script Writer, Voice Artist, Thumbnail Artist, Marketing Expert, Brand Manager, SEO Specialist
- **Media analysis** — import images/video, AI analyzes scenes, highlights, issues, and detects product details to preserve (Fashion Mode)
- **Background Studio** — generate realistic environments with Fashion Mode preserving fabric, color, embroidery, jewelry
- **Script & Hooks Studio** — generate hooks, captions, CTAs, hashtags in your brand voice
- **Thumbnail Studio** — generate multiple click-worthy thumbnail options
- **Voiceover Studio** — TTS in any voice
- **SEO Studio** — titles, descriptions, hashtags + live web search for trending context
- **Brand Memory** — persist brand identity (colors, fonts, tone, CTA) and auto-apply to projects
- **Provider Manager** — view capabilities, active providers, and install community plugins
- **Auditable AI decision log** — every AI action recorded with rationale, provider, and model; reversible
- **Proactive suggestions** — agents surface observations ("I found 3 boring sections", "detected product details to preserve")
- **Multi-platform export presets** — Reel, Shorts, TikTok, Square, Landscape

## Tech Stack

- **Framework:** Next.js 16 (App Router) + TypeScript 5
- **Styling:** Tailwind CSS 4 + shadcn/ui
- **Database:** Prisma ORM + SQLite (migrates to PostgreSQL for agency deployments)
- **AI:** z-ai-web-dev-sdk (default providers) — swappable for any provider via plugins
- **State:** Zustand
- **Animation:** Framer Motion
- **Icons:** Lucide

## Getting Started

```bash
# Install dependencies
bun install

# Push the database schema
bun run db:push

# Start the dev server
bun run dev
```

The app runs at `http://localhost:3000`.

## Project Structure

```
src/
├── app/
│   ├── api/                    # API routes (typed, use providers via AI accessor)
│   │   ├── projects/           # Project CRUD
│   │   ├── media/              # Upload, analyze, delete
│   │   ├── command/            # Natural-language command interpretation
│   │   ├── agents/             # Specialist agent endpoints (script, bg, thumbnails, seo, voiceover, captions)
│   │   ├── brand/              # Brand memory CRUD
│   │   ├── providers/          # Provider registry + installable catalog
│   │   ├── export/             # Multi-platform export presets
│   │   ├── upload/             # Media upload
│   │   ├── suggestions/        # Dismiss/apply suggestions
│   │   └── decisions/          # Revert AI decisions
│   ├── page.tsx                # The single-route app (view router)
│   └── layout.tsx
├── lib/
│   ├── providers/              # ← THE MODEL-AGNOSTIC CORE
│   │   ├── types.ts            # Standardized capability interfaces
│   │   ├── registry.ts         # Provider registry (resolves active provider)
│   │   ├── index.ts            # Bootstrap + provider manifests
│   │   └── zai/                # Default z-ai-web-dev-sdk backed providers
│   │       ├── llm.ts
│   │       ├── vlm.ts
│   │       ├── image-gen.ts
│   │       ├── asr.ts
│   │       ├── tts.ts
│   │       ├── video.ts
│   │       └── search.ts
│   ├── agents/                 # AI agent coalition (use interfaces only)
│   │   ├── types.ts            # Agent base contract + decision logger
│   │   ├── creative-director.ts# Intent interpretation + plan generation
│   │   ├── media-analyst.ts    # VLM/Video analysis
│   │   └── specialists.ts      # Script, Background, Thumbnail, SEO, Voice, Captions
│   ├── db.ts                   # Prisma client
│   └── api-client.ts           # Typed frontend API client
├── stores/
│   └── app-store.ts            # Zustand store
└── components/
    └── studio/                 # UI components
        ├── app-shell.tsx       # Sidebar + header + command bar
        ├── command-bar.tsx     # Natural-language surface
        ├── home-view.tsx       # Dashboard
        ├── project-view.tsx    # Workspace
        ├── background-studio.tsx
        ├── script-studio.tsx
        ├── thumbnail-studio.tsx
        ├── voiceover-studio.tsx
        ├── seo-studio.tsx
        ├── brand-view.tsx
        ├── providers-view.tsx  # Provider/Plugin manager
        └── toast-tray.tsx
```

## 🔌 Example Providers (Ollama & OpenAI) — Ready to Use

The repo ships with **real, working provider implementations** for Ollama and OpenAI in [`src/lib/providers/examples/`](src/lib/providers/examples/). They activate automatically when you set environment variables — no code changes.

### Enable Ollama (local, offline, free)

1. Install [Ollama](https://ollama.com) → `ollama pull llama3.2`
2. Create `.env.local` (copy from `.env.example`):
   ```bash
   ENABLE_OLLAMA=true
   OLLAMA_MODEL=llama3.2
   OLLAMA_DEFAULT=true   # make it the default LLM
   ```
3. Restart `bun run dev` → all agents now use your local model

### Enable OpenAI (cloud — GPT-4o, DALL·E, Whisper, TTS)

1. Get an API key from https://platform.openai.com/api-keys
2. Add to `.env.local`:
   ```bash
   OPENAI_API_KEY=sk-your-key-here
   OPENAI_DEFAULT=true   # make OpenAI the default for all 4 capabilities
   ```
3. Restart `bun run dev` → four OpenAI providers activate (LLM, Image, ASR, TTS)

See [`src/lib/providers/examples/README.md`](src/lib/providers/examples/README.md) for the full env var reference and a guide to writing your own provider.

---

## How to Add a New AI Provider (Plugin)

1. Implement the relevant interface(s) from `src/lib/providers/types.ts`:

```typescript
import type { LLMProvider, ChatMessage, LLMResponse } from "@/lib/providers/types";

export class MyOllamaProvider implements LLMProvider {
  readonly capability = "llm.chat" as const;
  readonly displayName = "Ollama (Local)";
  readonly description = "Run Llama, Qwen locally. Offline, free.";
  readonly offline = true;
  readonly free = true;

  async chat(messages: ChatMessage[], options?): Promise<LLMResponse> {
    // call your local Ollama instance
    const res = await fetch("http://localhost:11434/api/chat", { ... });
    return { content: res.message.content, role: "assistant", model: res.model };
  }
}
```

2. Register it in the bootstrap (`src/lib/providers/index.ts`):

```typescript
registry.register("llm.chat", new MyOllamaProvider(), {
  slug: "ollama",
  isDefault: false, // user can promote it to default in the UI
  enabled: true,
});
```

3. **Done.** Every agent, API route, and UI component now uses Ollama when it's the active provider. No other code changes. This is the model-agnostic guarantee.

## The AI Agent Coalition

Agents are the "team members" of the Creative OS. Each owns a domain and uses provider interfaces only — never concrete SDKs.

| Agent | Domain | Uses |
|---|---|---|
| Creative Director | Strategy & coordination | `llm.chat` |
| Video Editor | Cutting & pacing | `vlm.understand`, `video.understand`, `asr.transcribe` |
| Background Artist | Environments | `image.generate`, `vlm.understand` |
| Fashion Expert | Apparel preservation | `vlm.understand` |
| Script Writer | Copy & hooks | `llm.chat` |
| Voice Artist | Voiceover | `tts.speak` |
| Thumbnail Artist | Click-worthy covers | `llm.chat` + `image.generate` |
| Marketing Expert | Platform strategy | `llm.chat`, `web.search` |
| Brand Manager | Identity consistency | `llm.chat` |
| SEO Specialist | Discoverability | `llm.chat`, `web.search` |

---

## 🪟 Windows Setup Guide

SocialVibe AI Studio runs fully on Windows 10/11. You have two paths.

### Path A — Automated (recommended, ~2 minutes)

1. **Install Git** from https://git-scm.com/download/win (default options are fine).

2. Open **Command Prompt** (not PowerShell — `setup.bat` uses CMD syntax) and run:

   ```cmd
   git clone https://github.com/PankejB/reel_app.git
   cd reel_app
   setup.bat
   ```

3. `setup.bat` automatically:
   - Enables git longpaths (avoids "Filename too long" errors)
   - Relaxes PowerShell execution policy for your user (needed to install Bun)
   - Installs **Bun** (the JavaScript runtime)
   - Installs all dependencies (`bun install`)
   - Generates the Prisma client
   - Creates the SQLite database
   - Starts the dev server at **http://localhost:3000**

   > ⚠️ **First-run note:** When Bun installs, the script will tell you to **close and reopen your terminal** so Bun is picked up from your PATH. After reopening, `cd reel_app` and run `setup.bat` again — it skips the Bun install and finishes setup.

### Path B — Manual step-by-step

If the automated script doesn't work, here's the manual path:

1. **Install Git** — https://git-scm.com/download/win
2. **Install Bun** — open PowerShell and run:
   ```powershell
   powershell -c "irm bun.sh/install.ps1 | iex"
   ```
   Close and reopen your terminal afterward. Verify with `bun --version`.
3. **Clone & set up:**
   ```cmd
   git clone https://github.com/PankejB/reel_app.git
   cd reel_app
   bun install
   bun run db:generate
   bun run db:push
   mkdir public\uploads
   bun run dev
   ```
4. Open **http://localhost:3000** in your browser.

---

## 🛠️ Windows Troubleshooting

Every common Windows issue and its fix:

### 1. `'bun' is not recognized as an internal or external command`

**Cause:** Bun isn't on your PATH yet.

**Fix (try in order):**
1. **Close and reopen your terminal** — most common fix (PATH refreshes on restart)
2. If that doesn't work, manually add Bun to PATH:
   - Press `Win + S` → type "Environment Variables" → open it
   - Under "User variables", select `Path` → Edit → New
   - Add: `%USERPROFILE%\.bun\bin`
   - Click OK → restart your terminal
3. Verify: `bun --version` should print a version number

### 2. `running scripts is disabled on this system` (PowerShell error)

**Cause:** Windows restricts PowerShell scripts by default.

**Fix:** Open PowerShell and run:
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```
Type `Y` to confirm. Then retry the Bun install.

> The `setup.bat` script does this automatically for you.

### 3. `Filename too long` errors during `git clone`

**Cause:** Windows has a 260-character path limit by default; the project's nested dependencies exceed it.

**Fix:** Enable git long paths:
```cmd
git config --system core.longpaths true
```
If that fails (permissions), run Command Prompt as Administrator, or use the user-level config:
```cmd
git config --global core.longpaths true
```
Then re-clone.

> The `setup.bat` script does this automatically.

### 4. `LF will be replaced by CRLF` warnings

**Cause:** Git normalizing line endings between Unix and Windows.

**Fix:** This is **harmless — ignore it.** If the warnings annoy you, silence them:
```cmd
git config --global core.autocrlf true
```

### 5. Port 3000 already in use

**Cause:** Another app is using port 3000.

**Fix:** Either close the other app, or change the port. Edit `package.json`:
```json
"dev": "next dev -p 3001 2>&1 | tee dev.log"
```
Then run `bun run dev` and open **http://localhost:3001**

To find what's using port 3000:
```cmd
netstat -ano | findstr :3000
```

### 6. Prisma database errors (`db:push` fails)

**Cause:** Corrupted or locked DB file.

**Fix:** Delete the DB and retry:
```cmd
del db\custom.db
del db\custom.db-journal
bun run db:push
```

### 7. Antivirus / Windows Defender flags Bun

**Cause:** Bun's compiled binary sometimes triggers heuristics.

**Fix:** Add an exclusion for the Bun folder:
- Press `Win + S` → "Windows Security" → Virus & threat protection
- Manage settings → Add or remove exclusions → Add an exclusion → **Folder**
- Select: `%USERPROFILE%\.bun`

**Fallback:** Use Node.js + npm instead of Bun:
```cmd
npm install
npx prisma generate
npx prisma db push
npx next dev -p 3000
```

### 8. Blank page in browser

**Cause:** Stale build cache.

**Fix:** Clear the `.next` cache and restart:
```cmd
rmdir /s /q .next
bun run dev
```

### 9. `EACCES` or permission errors

**Cause:** A file/folder is locked (often by another process or antivirus).

**Fix:**
1. Close all editors and terminals using the folder
2. Temporarily disable antivirus real-time protection
3. Run Command Prompt as Administrator
4. Retry `setup.bat`

### 10. Upload fails in the app

**Cause:** The `public\uploads` folder doesn't exist.

**Fix:**
```cmd
mkdir public\uploads
```

### 11. AI features return errors

**Cause:** The app uses `z-ai-web-dev-sdk` for AI capabilities, which requires an internet connection.

**Fix:**
- Check your internet connection
- Check the terminal for the exact error message
- If behind a corporate proxy, set `HTTPS_PROXY` environment variable

### 12. `setup.bat` exits after installing Bun

**Cause:** This is by design — Bun needs a PATH refresh.

**Fix:** Close the terminal, open a new one, `cd reel_app`, and run `setup.bat` again. The second run skips the Bun install and completes setup.

---

## ✅ Verifying it works

After successful setup, you should see:

**Terminal:**
```
▲ Next.js 16.1.x (Turbopack)
- Local:        http://localhost:3000
✓ Ready in <1s
```

**Browser at http://localhost:3000:**
- The SocialVibe AI Studio dashboard loads
- You can create a project, import media, use AI studios
- The command bar accepts natural language ("make this a viral reel")

**Test the AI is working:**
1. Click **New Project** → name it → Create
2. Click **Import** → upload any image
3. Click **Analyze** on the image → the VLM analyzes it and shows observations

---

## 🔄 Stopping, restarting, and updating

**Stop the dev server:** Press `Ctrl + C` in the terminal

**Restart later:** Open terminal → `cd reel_app` → `bun run dev` (no need to re-run setup)

**Update to the latest version:**
```cmd
cd reel_app
git pull
setup.bat --no-run
bun run dev
```

---

## 📋 Windows quick troubleshooting checklist

If something breaks, check these in order:

| Problem | Check |
|---|---|
| App won't start | Is `bun run dev` showing errors? Is port 3000 free? |
| `bun` not found | Restart terminal; check PATH includes `%USERPROFILE%\.bun\bin` |
| Database errors | Delete `db\custom.db` and re-run `bun run db:push` |
| AI features fail | Internet connection working? (z-ai SDK needs internet) |
| Upload fails | Does `public\uploads` folder exist? (`mkdir public\uploads`) |
| Blank page | Clear `.next` folder (`rmdir /s /q .next`) and restart |
| Long path errors | Run `git config --global core.longpaths true` |
| Script disabled | Run `Set-ExecutionPolicy RemoteSigned -Scope CurrentUser` |

---

## License

MIT
