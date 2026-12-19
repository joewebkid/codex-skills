[English](README.md) · **Русский**

# Одиннадцать скиллов для Codex

Нужны Git, Node.js 22.16+ с npm, Codex CLI в PATH и интернет. Откройте терминал, выберите язык и номера скиллов. Для Яндекс SEO на Windows мастер предложит добавить Local Browser.

```sh
npx github:joewebkid/codex-skills
```

## Быстрый старт

Выберите одну из команд установки. Первая ставит весь набор для пользователя, вторая добавляет два скилла только в текущий проект. Затем перезапустите Codex.

```sh
npx github:joewebkid/codex-skills install all --ru
npx github:joewebkid/codex-skills install ui-research article-writer --project --ru
```

Установка копирует файлы из [закреплённых коммитов](catalog.json). Настраивайте только нужные инструменты. Команда setup запускается отдельно, чтобы вы контролировали загрузку моделей, подключение аккаунтов и регистрацию MCP. Для Charlotka на Windows нужен PowerShell 7. Для Voice Director рекомендуем Python 3.10 или 3.11.

```sh
npx github:joewebkid/codex-skills setup project-orchestrator --ru
npx github:joewebkid/codex-skills setup image-compression --ru
npx github:joewebkid/codex-skills setup local-browser work --ru
```

Каждый новый ID создаёт отдельный профиль. Регистрация MCP действует для всего пользователя. Войдите в сервисы самостоятельно. Токены и пароли остаются у вас. Для Telegram используйте личный файл настроек вне проекта.

| Документация | Имя | После установки |
| --- | --- | --- |
| [Project Orchestrator](https://github.com/joewebkid/project-orchestrator/blob/main/README.ru.md) | `project-orchestrator` | Координация агентов. Для установки шести ролей выполните `setup project-orchestrator`. |
| [Yandex SEO](https://github.com/joewebkid/yandex-seo/blob/main/README.ru.md) | `yandex-seo` | Анализ выгрузок без подключения или работа с вашим аккаунтом Яндекса. Local Browser по желанию. |
| [Article Writer](https://github.com/joewebkid/article-writer/blob/main/README.ru.md) | `article-writer` | Подготовка и редактура статей на двух языках. Humanizer уже внутри. |
| [Blog Editor](https://github.com/joewebkid/blog-editor/blob/main/README.ru.md) | `blog-editor` | Начните с локального черновика. Подключайте свою CMS по необходимости. |
| [Local Browser](https://github.com/joewebkid/local-browser/blob/main/README.ru.md) | `local-browser` | Windows, Chrome и PowerShell 7. Команда `setup local-browser work` регистрирует отдельный профиль. |
| [Image Compression](https://github.com/joewebkid/image-compression/blob/main/README.ru.md) | `image-compression` | Выполните `setup image-compression` или запустите первое сжатие. Windows x64 загрузит инструменты. На Linux/macOS для Pillow нужны Python 3.10+ и venv. |
| [Codex Notify](https://github.com/joewebkid/codex-notify/blob/main/README.ru.md) | `codex-notify` | Выполните `setup codex-notify`, затем локально укажите токен своего Telegram-бота и ID чата. |
| [UI Research](https://github.com/joewebkid/ui-research/blob/main/README.ru.md) | `ui-research` | Сравнение интерфейсов по открытым источникам или вашим скриншотам. |
| [Voice Director](https://github.com/joewebkid/voice-director/blob/main/README.ru.md) | `voice-director` | Локальная озвучка. Для `setup voice-director` нужен Python. Выберите модели перед загрузкой. |
| [Charlotka Game Testing](https://github.com/joewebkid/charlotka-game-testing/blob/main/README.ru.md) | `charlotka-game-testing` | Запустите `setup charlotka-game-testing` для подготовки инструментов на Python. Эмулятор и игру предоставляете вы. |
| [Shorts Studio](https://github.com/joewebkid/shorts-studio/blob/main/README.ru.md) | `shorts-studio` | Выполните `setup shorts-studio` с Python 3.10+ для рендера. Local Browser и Voice Director по желанию. |

## Проверка, обновление и удаление

```sh
npx github:joewebkid/codex-skills doctor all --ru
npx github:joewebkid/codex-skills update all --ru
npx github:joewebkid/codex-skills remove ui-research --ru
```

Вместо all укажите установленные имена через пробел. Для проекта повторяйте флаг `--project`. Doctor проверяет видимость конкретного SKILL.md через Codex. ENABLED означает, что файл активен. UNCHECKED означает, что Codex CLI не ответил. OTHER COPY указывает на другую установку. Проверяйте внешние подключения по отдельным инструкциям.

По умолчанию файлы попадают в `$CODEX_HOME/skills` или `~/.codex/skills`. Для проекта используется `.agents/skills`. Локальные квитанции хранятся в `$CODEX_HOME/joe-skills`. Не смешивайте способы установки. Обновление пропускает отсутствующие скиллы. Ручные и изменённые копии защищены от замены и удаления. Предыдущая версия перемещается в соседнюю папку joe-skills-backups. Настройки MCP, роли, модели и данные профилей остаются на месте. Перед удалением отключите связанные MCP и хуки.
