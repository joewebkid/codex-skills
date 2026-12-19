**English** · [Русский](README.ru.md)

# Eleven skills for Codex

Start with Git, Node.js 22.16+ with npm, Codex CLI on PATH and internet access. Choose a language and skill numbers in your terminal. Selecting Yandex SEO on Windows offers Local Browser as an optional companion.

```sh
npx github:joewebkid/codex-skills
```

## Quick start

Choose one command. The first installs the full set for your user, the second adds two skills to the current project. Restart Codex afterwards.

```sh
npx github:joewebkid/codex-skills install all --en
npx github:joewebkid/codex-skills install ui-research article-writer --project --en
```

Installation copies files from [pinned commits](catalog.json). Set up only the tools you use. Separate setup commands keep model downloads, account connections and MCP registration under your control. Charlotka on Windows needs PowerShell 7. Python 3.10 or 3.11 is recommended for Voice Director.

```sh
npx github:joewebkid/codex-skills setup project-orchestrator --en
npx github:joewebkid/codex-skills setup image-compression --en
npx github:joewebkid/codex-skills setup local-browser work --en
```

Each new ID creates a separate profile. MCP registration is user-wide. Sign in to your services yourself. Keep credentials private. For Telegram use a personal settings file outside your project.

| Documentation | Name | After installation |
| --- | --- | --- |
| [Project Orchestrator](https://github.com/joewebkid/project-orchestrator) | `project-orchestrator` | Coordinate work across agents. Run `setup project-orchestrator` for six optional roles. |
| [Yandex SEO](https://github.com/joewebkid/yandex-seo) | `yandex-seo` | Analyze exports offline or connect your own Yandex account. Local Browser is optional. |
| [Article Writer](https://github.com/joewebkid/article-writer) | `article-writer` | Write and review English and Russian articles. Humanizer is included. |
| [Blog Editor](https://github.com/joewebkid/blog-editor) | `blog-editor` | Start with a local draft. Connect your own CMS only when needed. |
| [Local Browser](https://github.com/joewebkid/local-browser) | `local-browser` | Windows, Chrome and PowerShell 7. Run `setup local-browser work` to register an isolated profile. |
| [Image Compression](https://github.com/joewebkid/image-compression) | `image-compression` | Run `setup image-compression` or compress once. Windows x64 downloads tools. Linux/macOS require Python 3.10+ and venv for Pillow. |
| [Codex Notify](https://github.com/joewebkid/codex-notify) | `codex-notify` | Run `setup codex-notify`, then fill in your own Telegram bot token and chat ID locally. |
| [UI Research](https://github.com/joewebkid/ui-research) | `ui-research` | Compare interfaces using public sources or supplied screenshots. |
| [Voice Director](https://github.com/joewebkid/voice-director) | `voice-director` | Local speech production. Run `setup voice-director` with Python and select models before downloading. |
| [Charlotka Game Testing](https://github.com/joewebkid/charlotka-game-testing) | `charlotka-game-testing` | Run `setup charlotka-game-testing` for the Python toolkit. Supply your emulator and game separately. |
| [Shorts Studio](https://github.com/joewebkid/shorts-studio) | `shorts-studio` | Run `setup shorts-studio` with Python 3.10+ for the local renderer. Local Browser and Voice Director are optional. |

## Check, update and remove

```sh
npx github:joewebkid/codex-skills doctor all --en
npx github:joewebkid/codex-skills update all --en
npx github:joewebkid/codex-skills remove ui-research --en
```

Use space-separated installed names instead of all for a subset. Repeat `--project` for project operations. Doctor checks exact SKILL.md discovery through Codex. ENABLED means the file is active. UNCHECKED means the CLI did not respond. OTHER COPY points to a different installation. Test external connections separately using each guide.

Defaults to `$CODEX_HOME/skills` or `~/.codex/skills`. Project installs use `.agents/skills`. Local receipts live in `$CODEX_HOME/joe-skills`. Use one installation method per skill. Updates skip absent skills. Updates and removal protect manual and modified copies. Previous versions move to the adjacent joe-skills-backups directory. MCP settings, agent roles, models and profile data remain in place. Disconnect related MCP entries and hooks before removing skills.
