// Modules 07, 08, 09 — Docker, Docker Compose, CI/CD (39 lessons total)
window.BOOTCAMP_M07_M09 = [
  // =========================================================================
  // MODULE 07: Docker: образы и контейнеры (12 items)
  // =========================================================================
  {
    id: "m07",
    num: "07",
    title: "Docker: образы и контейнеры",
    interviewTopic: "Docker",
    lessons: [
      // 07.01 [theory]
      {
        id: "m07-l01-docker-arch",
        kind: "theory",
        category: "Docker · Теория",
        title: "Docker: архитектура и принципы",
        durationMin: 16,
        videos: [
          { title: "ВСЁ ЧТО НАДО ЗНАТЬ ПРО DOCKER", url: "https://www.youtube.com/watch?v=vBD4jzv0oJ0" }
        ],
        steps: [
          {
            title: "Контейнер против виртуальной машины: общее ядро Linux",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "Виртуальная машина (VM) эмулирует целое железо через гипервизор и запускает полноценную гостевую ОС с собственным ядром. На это уходят гигабайты RAM и десятки секунд старта. **Контейнер** — это не мини-VM, а обычный процесс Linux, который работает напрямую на ядре хоста, но помещён в изолированное окружение."
              },
              {
                type: "visual-files",
                title: "Сравнение: Виртуальная машина vs Контейнер",
                variant: "mint",
                rows: [
                  { name: "Виртуальная машина", note: "Своё ядро ОС, старт 30–60 сек, накладные расходы от 512 МБ RAM", status: "" },
                  { name: "Docker-контейнер", note: "Общее ядро хоста, старт за миллисекунды, почти нулевой оверхед", status: "good" },
                  { name: "Образ (Image)", note: "Неизменяемый шаблон с бинарником, библиотеками и конфигами", status: "good" },
                  { name: "Контейнер (Container)", note: "Запущенный экземпляр образа с тонким слоем записи сверху", status: "" }
                ]
              },
              {
                type: "callout",
                variant: "mint",
                title: "Главный вывод",
                text: "Контейнеризация решает проблему «у меня на ноутбуке работало»: разработчик, тестировщик и продакшн запускают один и тот же неизменяемый образ с идентичными библиотеками."
              }
            ]
          },
          {
            title: "Архитектура Docker: CLI → dockerd → containerd → runc",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "Команда `docker` в терминале — это лишь тонкий клиент (CLI). Он отправляет HTTP-запрос через Unix-сокет `/var/run/docker.sock` демону **dockerd**. Дальше цепочка делегирует работу стандартизованным компонентам OCI:"
              },
              {
                type: "visual-files",
                title: "Цепочка запуска контейнера под капотом",
                variant: "",
                rows: [
                  { name: "1. docker CLI", note: "Разбирает флаги и шлёт REST-запрос в /var/run/docker.sock", status: "" },
                  { name: "2. dockerd (Docker Daemon)", note: "Управляет образами, сетями, томами и API", status: "" },
                  { name: "3. containerd", note: "Управляет полным жизненным циклом контейнеров и загрузкой слоёв", status: "good" },
                  { name: "4. runc (OCI runtime)", note: "Создаёт namespaces и cgroups в ядре Linux и стартует процесс", status: "good" }
                ]
              },
              {
                type: "paragraph",
                text: "Попробуйте посмотреть список образов и контейнеров в интерактивном терминале — клиент `docker` опросит демон и вернёт таблицу состояния:"
              },
              {
                type: "code",
                lang: "bash",
                code: "docker images\ndocker ps -a"
              }
            ]
          },
          {
            title: "Три кита ядра Linux: Namespaces, cgroups и OverlayFS",
            estMin: 5,
            blocks: [
              {
                type: "paragraph",
                text: "Магия Docker целиком построена на встроенных механизмах ядра Linux. Их три:"
              },
              {
                type: "list",
                items: [
                  "**Namespaces** — изоляция видимости. `PID` даёт контейнеру собственную нумерацию процессов (внутри он видит себя как PID 1), `NET` выдаёт собственный сетевой стек и интерфейсы, `MNT` изолирует точки монтирования, `UTS` — hostname, `IPC` — межпроцессную память.",
                  "**cgroups (Control Groups)** — квотирование ресурсов. Задают жёсткий потолок CPU, оперативной памяти и I/O, чтобы один взбесившийся микросервис не парализовал весь сервер.",
                  "**OverlayFS (Union File System)** — слоёная файловая система. Нижние слои образа (`lowerdir`) общие и доступны только на чтение; при старте контейнера поверх них монтируется тонкий записываемый слой (`upperdir`). Если изменить файл из базового образа, срабатывает механизм **Copy-on-Write (CoW)**."
                ]
              },
              {
                type: "case",
                title: "Из практики: контейнер без лимита RAM разбудил OOM Killer",
                text: "На продакшн-ноде рядом крутились PostgreSQL и новый Python-воркер. Воркеру забыли задать ограничение cgroups по памяти (`--memory`), в коде случилась утечка, и процесс съел все 16 ГБ RAM. Ядро Linux вызвало **OOM Killer**, который по эвристике `oom_score` прибил самый «жирный» процесс на сервере — базу данных. Всегда задавайте лимиты памяти для каждого контейнера."
              }
            ]
          },
          {
            title: "Словарик архитектуры Docker",
            estMin: 3,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "dockerd", desc: "Фоновый демон Docker, принимающий команды от CLI по сокету `/var/run/docker.sock`." },
                  { term: "containerd", desc: "Отраслевой менеджер жизненного цикла контейнеров, который используется и в Docker, и в Kubernetes." },
                  { term: "Namespaces", desc: "Механизм ядра Linux, ограничивающий то, что процесс может **видеть** (процессы, сеть, файлы)." },
                  { term: "cgroups", desc: "Механизм ядра Linux, ограничивающий то, сколько ресурсов процесс может **потреблять** (CPU, RAM)." },
                  { term: "OverlayFS", desc: "Слоёная ФС, склеивающая read-only слои образа и записываемый слой контейнера через Copy-on-Write." }
                ]
              }
            ]
          }
        ]
      },

      // 07.02 [theory]
      {
        id: "m07-l02-docker-commands",
        kind: "theory",
        category: "Docker · Теория",
        title: "Команды: run, ps, logs, exec, restart, PID 1, prune",
        durationMin: 15,
        videos: [
          { title: "DOCKER ЗА 14 МИНУТ", url: "https://www.youtube.com/watch?v=rQbRpedFgDA" }
        ],
        steps: [
          {
            title: "Жизненный цикл контейнера: pull, run, ps, stop, rm",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "Каждый контейнер проходит путь: скачивание образа (`docker pull`) → создание и запуск (`docker run`) → наблюдение (`docker ps`) → остановка (`docker stop`) → удаление (`docker rm`). Флаг `-d` запускает контейнер в фоне (detached), `--name` даёт читаемое имя, а `-p 8080:80` пробрасывает порт `8080` хоста на порт `80` внутри контейнера."
              },
              {
                type: "code",
                lang: "bash",
                code: "docker pull nginx:1.25-alpine\ndocker run -d --name web-demo nginx:1.25-alpine\ndocker ps\ndocker stop web-demo\ndocker rm web-demo"
              },
              {
                type: "callout",
                variant: "mint",
                title: "Почему `docker ps` не показывает упавший контейнер?",
                text: "Обычный `docker ps` выводит только контейнеры в статусе `Up`. Если приложение упало сразу после старта, ищите его через `docker ps -a` (all) — там будет код выхода `Exited (1)` или `Exited (137)` (убит по OOM)."
              }
            ]
          },
          {
            title: "Диагностика: logs, exec и restart",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "Когда контейнер ведёт себя странно, первые две команды инженера — `docker logs` (читать stdout/stderr процесса) и `docker exec -it <name> sh` (зайти внутрь работающего контейнера для отладки сети, файлов или переменных окружения)."
              },
              {
                type: "visual-files",
                title: "Шпаргалка ежедневных команд диагностики",
                variant: "mint",
                rows: [
                  { name: "docker logs -f --tail 50 api", note: "Последние 50 строк логов в реальном времени", status: "good" },
                  { name: "docker exec -it api sh", note: "Интерактивный shell внутри уже запущенного контейнера", status: "good" },
                  { name: "docker restart api", note: "Мягкая перезагрузка (SIGTERM → повторный старт)", status: "" },
                  { name: "docker rm -f api", note: "Принудительная остановка (SIGKILL) и удаление", status: "bad" }
                ]
              },
              {
                type: "code",
                lang: "bash",
                code: "docker run -d --name diag-redis redis:7-alpine\ndocker logs diag-redis\ndocker exec -it diag-redis sh\ndocker restart diag-redis\ndocker rm -f diag-redis"
              }
            ]
          },
          {
            title: "Ловушка PID 1 и graceful shutdown",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "Внутри контейнера главный процесс получает **PID 1**. В Linux процесс с PID 1 особенный: ядро не применяет к нему стандартные обработчики сигналов `SIGTERM` и `SIGINT`, если процесс сам на них не подписался. При вызове `docker stop` Docker отправляет `SIGTERM` именно процессу с PID 1 и ждёт 10 секунд; если процесс не завершился — прилетает беспощадный `SIGKILL`."
              },
              {
                type: "case",
                title: "Из практики: почему деплой тормозит ровно на 10 секунд и рвёт платежи",
                text: "Команда запускала Node.js через обёртку `/bin/sh -c \"node server.js\"`. Оболочка `sh` заняла PID 1 и просто игнорировала `SIGTERM`. На каждом релизе `docker stop` зависал ровно на 10 секунд, а затем добивал контейнер через `SIGKILL` — активные платёжные транзакции обрывались на полуслове. Решение: запускать бинарник напрямую в exec-форме (`CMD [\"node\", \"server.js\"]`) или использовать лёгкий init-процесс (`--init` / `tini`)."
              }
            ]
          },
          {
            title: "Уборка диска: docker system prune и словарик",
            estMin: 3,
            blocks: [
              {
                type: "paragraph",
                text: "Остановленные контейнеры, «висячие» слои (`<none>` / dangling images) и кэш сборок незаметно съедают десятки гигабайт в `/var/lib/docker`. Команда `docker system prune` безопасно удаляет остановленные контейнеры, неиспользуемые сети и бесхозные слои (флаг `-a` удалит вообще все образы без запущенных контейнеров — будьте осторожны на проде!)."
              },
              {
                type: "code",
                lang: "bash",
                code: "docker ps -a\ndocker system prune"
              },
              {
                type: "glossary",
                items: [
                  { term: "PID 1", desc: "Главный процесс контейнера. Контейнер живёт ровно столько, сколько живёт его PID 1." },
                  { term: "SIGTERM / SIGKILL", desc: "Сигнал мягкого завершения (15) и принудительного мгновенного убийства процесса (9)." },
                  { term: "Exit Code 137", desc: "128 + 9 (SIGKILL): чаще всего означает, что контейнер убили по нехватке RAM (OOMKilled)." },
                  { term: "Dangling image", desc: "Безымянный слой `<none>:<none>`, оставшийся после пересборки образа с тем же тегом." }
                ]
              }
            ]
          }
        ]
      },

      // 07.03 [practice]
      {
        id: "m07-l03-practice-first-containers",
        kind: "practice",
        category: "Практика · Docker",
        title: "Практика: первые контейнеры приложения",
        durationMin: 8,
        lab: {
          goal: "Очистить старый остановленный контейнер `old-cache`, загрузить образ `alpine:3.20`, поднять `frontend` на порту `8080:80` и `cache` из `redis:7-alpine`, проверить логи.",
          briefing: "На сервере остался мусор после тестового запуска, а нужно поднять базовые контейнеры приложения:\n\n1. Посмотрите все контейнеры (`docker ps -a`) и очистите остановленный `old-cache` через `docker system prune` (или `docker rm old-cache`).\n2. Скачайте образ `alpine:3.20` командой `docker pull alpine:3.20`.\n3. Запустите контейнер `frontend` из `nginx:1.25-alpine` в фоне с пробросом порта `8080:80`.\n4. Запустите контейнер `cache` из `redis:7-alpine` в фоне и посмотрите логи `frontend` (`docker logs frontend`).",
          hints: [
            "Сначала проверьте список: `docker ps -a`, затем удалите остановленные контейнеры: `docker system prune`.",
            "Загрузка образа: `docker pull alpine:3.20`.",
            "Запуск: `docker run -d --name frontend -p 8080:80 nginx:1.25-alpine` и `docker run -d --name cache redis:7-alpine`, затем `docker logs frontend`."
          ],
          solution: "docker ps -a\ndocker system prune\ndocker pull alpine:3.20\ndocker run -d --name frontend -p 8080:80 nginx:1.25-alpine\ndocker run -d --name cache redis:7-alpine\ndocker logs frontend\ndocker ps",
          envSpec: {
            initialCwd: "/home/devops",
            docker: {
              images: [
                { repo: "nginx", tag: "1.25-alpine", id: "a91f3c2d8b10", size: "42.6MB" },
                { repo: "redis", tag: "7-alpine", id: "c34a19d82f11", size: "35.4MB" }
              ],
              containers: [
                {
                  id: "d81e4a092c11",
                  image: "redis:6-alpine",
                  name: "old-cache",
                  status: "Exited (0) 3 days ago",
                  ports: "",
                  hostPort: null,
                  logs: ["[old-cache] Shutdown complete"]
                }
              ],
              networks: ["bridge", "host"],
              volumes: [],
              pushed: [],
              scanned: []
            }
          },
          checks: [
            {
              label: "Остановленный контейнер old-cache удалён",
              check: (e) => !e.docker.containers.some((c) => c.name === "old-cache")
            },
            {
              label: "Загружен образ alpine:3.20",
              check: (e) => e.docker.images.some((i) => i.repo === "alpine" && i.tag === "3.20")
            },
            {
              label: "Работают контейнеры frontend (порт 8080) и cache, логи проверены",
              check: (e) =>
                e.docker.containers.some((c) => c.name === "frontend" && c.status.startsWith("Up") && c.hostPort === 8080) &&
                e.docker.containers.some((c) => c.name === "cache" && c.status.startsWith("Up")) &&
                e.history.some((h) => h.includes("docker logs"))
            }
          ]
        }
      },

      // 07.04 [theory]
      {
        id: "m07-l04-dockerfile",
        kind: "theory",
        category: "Docker · Теория",
        title: "Dockerfile: инструкции, слои, кэш, CMD и ENTRYPOINT, ARG и ENV",
        durationMin: 18,
        videos: [
          { title: "Практика по DOCKER | Разбор DOCKER за 35 минут", url: "https://www.youtube.com/watch?v=4Fz27eqhgqU" }
        ],
        steps: [
          {
            title: "Анатомия Dockerfile: FROM, WORKDIR, COPY, RUN, EXPOSE",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "`Dockerfile` — это декларативный рецепт сборки образа. Каждая ключевая инструкция (`FROM`, `COPY`, `RUN`) добавляет поверх предыдущего новый неизменяемый слой. Порядок этих строк напрямую влияет и на скорость сборки, и на итоговый размер образа."
              },
              {
                type: "code",
                lang: "dockerfile",
                runnable: false,
                code: "FROM python:3.12-alpine\nWORKDIR /app\n\n# 1. Сначала только список зависимостей (меняется редко)\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\n\n# 2. Исходный код (меняется в каждом коммите)\nCOPY . .\n\nEXPOSE 8000\nCMD [\"python\", \"app.py\"]"
              },
              {
                type: "callout",
                variant: "mint",
                title: "Зачем `WORKDIR` вместо `RUN cd /app`?",
                text: "Каждая инструкция `RUN` запускает отдельный слой и отдельный subshell — `RUN cd /app` забудется на следующей строке! `WORKDIR /app` создаст папку автоматически и сделает её текущей для всех последующих `COPY`, `RUN`, `CMD` и `docker exec`."
              }
            ]
          },
          {
            title: "Кэш слоёв и почему порядок COPY решает всё",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "Docker хэширует каждую инструкцию и контрольную сумму копируемых файлов. Если слой не менялся — берётся готовый кэш за миллисекунду. **Но как только один слой изменился, кэш инвалидируется для всех слоёв ниже него.**"
              },
              {
                type: "visual-files",
                title: "Антипаттерн vs правильный порядок слоёв",
                variant: "warn",
                rows: [
                  { name: "COPY . .  →  RUN pip install", note: "Любая правка в README заново качает 150 пакетов (5 мин)", status: "bad" },
                  { name: "COPY requirements.txt → RUN pip → COPY . .", note: "При правке кода зависимости берутся из кэша (2 сек)", status: "good" },
                  { name: "Отдельный RUN apt update и RUN apt install", note: "Кэш apt update протухает — объединяйте через && в один RUN", status: "bad" }
                ]
              },
              {
                type: "case",
                title: "Из практики: сборка замедлилась с 12 секунд до 6 минут",
                text: "В фронтенд-проекте поставили `COPY . .` перед `RUN npm ci`. При каждом мелком фиксе CSS переустанавливался весь `node_modules`, да ещё и копировалась локальная папка `.git` на 400 МБ, потому что не было `.dockerignore`. Перенос `COPY package*.json ./` наверх и добавление `.dockerignore` ускорили CI в 30 раз."
              }
            ]
          },
          {
            title: "CMD vs ENTRYPOINT и shell-форма против exec-формы",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "`ENTRYPOINT` задаёт основной неизменяемый исполняемый файл контейнера (превращает контейнер в «бинарник»), а `CMD` задаёт аргументы по умолчанию для `ENTRYPOINT` — их легко переопределить в конце `docker run myimg --port=9000`."
              },
              {
                type: "visual-files",
                title: "Формы записи запуска",
                variant: "mint",
                rows: [
                  { name: "CMD [\"python\", \"app.py\"]", note: "Exec-форма: python получает PID 1 и корректный SIGTERM", status: "good" },
                  { name: "CMD python app.py", note: "Shell-форма: запускается /bin/sh -c, сигналы теряются", status: "bad" },
                  { name: "ENTRYPOINT [\"/app/api\"] + CMD [\"--env=prod\"]", note: "Лучшая связка: бинарник фиксирован, флаги переопределяются", status: "good" }
                ]
              }
            ]
          },
          {
            title: "ARG vs ENV и роль .dockerignore",
            estMin: 3,
            blocks: [
              {
                type: "paragraph",
                text: "Переменные в Dockerfile делятся на два мира. `ARG` существует **только во время `docker build`** (например, версия Go или URL зеркала пакетов) и передаётся через `--build-arg`. `ENV` зашивается внутрь образа и доступна приложению во время работы контейнера (переопределяется через `docker run -e KEY=VAL`)."
              },
              {
                type: "code",
                lang: "dockerfile",
                runnable: false,
                code: "ARG APP_VERSION=1.0.0\nENV APP_ENV=production\nENV PORT=8000\nLABEL version=\"${APP_VERSION}\""
              },
              {
                type: "callout",
                variant: "warn",
                title: "Никогда не храните пароли в ARG или ENV!",
                text: "Значение `ARG` остаётся в метаданных слоёв и легко читается командой `docker history --no-trunc`. Кроме того, всегда создавайте `.dockerignore` (`.git`, `.env`, `node_modules`, `__pycache__`), иначе секретный `.env` с ноутбука случайно улетит внутрь образа через `COPY . .`."
              }
            ]
          },
          {
            title: "Словарик Dockerfile",
            estMin: 3,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "Build context", desc: "Каталог (обычно `.`), который Docker CLI целиком упаковывает и отправляет демону перед сборкой." },
                  { term: ".dockerignore", desc: "Список файлов и папок, которые не попадут в build context (ускоряет сборку и защищает `.env` и `.git`)." },
                  { term: "COPY vs ADD", desc: "Всегда выбирайте прозрачный `COPY`; `ADD` умеет неявно распаковывать tar-архивы и качать URL, что создаёт сюрпризы." },
                  { term: "EXPOSE", desc: "Документация того, какой порт слушает приложение внутри контейнера (сам по себе порт наружу не открывает)." }
                ]
              }
            ]
          }
        ]
      },

      // 07.05 [practice]
      {
        id: "m07-l05-practice-backend-image",
        kind: "practice",
        category: "Практика · Docker",
        title: "Практика: образ бэкенда",
        durationMin: 9,
        lab: {
          goal: "Создать `.dockerignore`, написать грамотный `Dockerfile` с кэшированием `requirements.txt` и exec-формой `CMD`, собрать `backend:1.0` и запустить `backend-api` на порту `8000`.",
          briefing: "В папке `/home/devops/backend` лежат `app.py` и `requirements.txt`.\n\n1. Создайте `.dockerignore`, исключив `.git` и `__pycache__`.\n2. Напишите `Dockerfile` на базе `python:3.12-alpine`: задайте `WORKDIR /app`, сначала скопируйте `requirements.txt` и установите зависимости, затем `COPY . .`, и запустите приложение exec-формой `CMD [\"python\", \"app.py\"]`.\n3. Соберите образ `docker build -t backend:1.0 .`.\n4. Запустите контейнер `backend-api` в фоне с портом `8000:8000`.",
          hints: [
            "Создать `.dockerignore`: `echo \".git\\n__pycache__\\n.env\" > .dockerignore`.",
            "Чтобы сохранить двойные кавычки в `CMD`, оберните текст в одинарные кавычки: `echo 'FROM python:3.12-alpine\\nWORKDIR /app\\nCOPY requirements.txt .\\nRUN pip install --no-cache-dir -r requirements.txt\\nCOPY . .\\nEXPOSE 8000\\nCMD [\"python\", \"app.py\"]' > Dockerfile` (или откройте `nano Dockerfile`).",
            "Сборка и запуск: `docker build -t backend:1.0 .` и `docker run -d --name backend-api -p 8000:8000 backend:1.0`."
          ],
          solution: "echo \".git\\n__pycache__\\n.env\" > .dockerignore\necho 'FROM python:3.12-alpine\\nWORKDIR /app\\nCOPY requirements.txt .\\nRUN pip install --no-cache-dir -r requirements.txt\\nCOPY . .\\nEXPOSE 8000\\nCMD [\"python\", \"app.py\"]' > Dockerfile\ndocker build -t backend:1.0 .\ndocker run -d --name backend-api -p 8000:8000 backend:1.0",
          envSpec: {
            initialCwd: "/home/devops/backend",
            initialFiles: {
              "/home/devops/backend/app.py": "from http.server import HTTPServer, BaseHTTPRequestHandler\nprint('Backend ready on :8000')",
              "/home/devops/backend/requirements.txt": "fastapi==0.115.0\nuvicorn==0.32.0"
            }
          },
          checks: [
            {
              label: "Создан .dockerignore с исключением .git",
              check: (e) => (e.files["/home/devops/backend/.dockerignore"] || "").includes(".git")
            },
            {
              label: "Dockerfile кэширует requirements.txt до COPY . . и использует exec-форму CMD",
              check: (e) => {
                const df = e.files["/home/devops/backend/Dockerfile"] || "";
                const reqIdx = df.indexOf("requirements.txt");
                const copyAllIdx = df.indexOf("COPY . .");
                return /^FROM\s+python/m.test(df) && reqIdx > 0 && copyAllIdx > reqIdx && /CMD\s+\[/.test(df);
              }
            },
            {
              label: "Собран образ backend:1.0 и запущен контейнер backend-api на порту 8000",
              check: (e) =>
                e.docker.images.some((i) => i.repo === "backend" && i.tag === "1.0") &&
                e.docker.containers.some((c) => c.name === "backend-api" && c.status.startsWith("Up") && c.hostPort === 8000)
            }
          ]
        }
      },

      // 07.06 [practice — Mission]
      {
        id: "m07-l06-mission-notifications",
        kind: "practice",
        category: "Миссия · Docker",
        title: "Миссия: уведомления молчат",
        durationMin: 8,
        lab: {
          goal: "Выяснить по статусу и логам, почему сервис уведомлений `notify-svc` не работает, устранить конфликт порта `9090` и поднять `notify-svc`.",
          briefing: "Алерт от поддержки: клиенты перестали получать SMS и email-уведомления после планового обновления.\n\n1. Проверьте состояние всех контейнеров (`docker ps -a`).\n2. Прочитайте логи упавшего `notify-svc` (`docker logs notify-svc`).\n3. Устраните причину конфликта порта `9090` (удалите мешающий старый контейнер).\n4. Верните `notify-svc` в строй (`docker restart notify-svc`) и убедитесь через `docker ps`, что он работает на порту `9090`.",
          hints: [
            "Выполните `docker ps -a` и `docker logs notify-svc` — в логе прямо указано имя контейнера, занявшего порт 9090.",
            "Остановите и удалите `legacy-notify`: `docker stop legacy-notify` и `docker rm legacy-notify` (или `docker rm -f legacy-notify`).",
            "Перезапустите нужный контейнер: `docker restart notify-svc`."
          ],
          solution: "docker ps -a\ndocker logs notify-svc\ndocker stop legacy-notify\ndocker rm legacy-notify\ndocker restart notify-svc\ndocker ps",
          envSpec: {
            hostname: "notify-node-01",
            initialCwd: "/home/devops",
            docker: {
              images: [
                { repo: "notify", tag: "2.1", id: "e19f0a4b2c11", size: "38.2MB" },
                { repo: "notify", tag: "1.0-legacy", id: "9a2b1c4d5e6f", size: "114MB" }
              ],
              containers: [
                {
                  id: "aa12bb34cc56",
                  image: "notify:1.0-legacy",
                  name: "legacy-notify",
                  status: "Up 14 days",
                  ports: "0.0.0.0:9090->9090/tcp",
                  hostPort: 9090,
                  logs: ["[legacy-notify] Old daemon listening on :9090 (deprecated)"]
                },
                {
                  id: "ff98ee76dd54",
                  image: "notify:2.1",
                  name: "notify-svc",
                  status: "Exited (1) 4 minutes ago",
                  ports: "0.0.0.0:9090->9090/tcp",
                  hostPort: 9090,
                  logs: [
                    "[notify-svc] Starting notification worker v2.1...",
                    "[notify-svc] FATAL: listen tcp 0.0.0.0:9090: bind: address already in use",
                    "[notify-svc] HINT: port 9090 is currently held by container 'legacy-notify'"
                  ]
                }
              ],
              networks: ["bridge", "host"],
              volumes: [],
              pushed: [],
              scanned: []
            }
          },
          checks: [
            {
              label: "Проведена диагностика через docker ps / docker logs",
              check: (e) => e.history.some((h) => h.includes("docker logs")) && e.history.some((h) => h.includes("docker ps"))
            },
            {
              label: "Устаревший конфликтующий контейнер legacy-notify остановлен и удалён",
              check: (e) => !e.docker.containers.some((c) => c.name === "legacy-notify")
            },
            {
              label: "Контейнер notify-svc запущен (Up) и слушает порт 9090",
              check: (e) => e.docker.containers.some((c) => c.name === "notify-svc" && c.status.startsWith("Up") && c.hostPort === 9090)
            }
          ]
        }
      },

      // 07.07 [theory]
      {
        id: "m07-l07-multistage-security",
        kind: "theory",
        category: "Docker · Теория",
        title: "Multi-stage, оптимизация, non-root, секреты при сборке",
        durationMin: 16,
        steps: [
          {
            title: "Multi-stage build: с 950 МБ до 18 МБ",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "Компиляторы (`gcc`, `go`, `cargo`, `maven`, `npm`) нужны только в момент сборки. Тащить их в продакшн-контейнер — значит замедлять автоскейлинг, забивать Registry и увеличивать поверхность атаки сотнями лишних утилит. **Multi-stage build** использует несколько инструкций `FROM` в одном `Dockerfile`: на этапе `builder` собирается артефакт, а в чистый финальный образ копируется только он."
              },
              {
                type: "visual-files",
                title: "Эффект оптимизации базового образа для Go-сервиса",
                variant: "mint",
                rows: [
                  { name: "FROM golang:1.22 (один этап)", note: "~860 МБ · компилятор, исходники, десятки CVE", status: "bad" },
                  { name: "Multi-stage → FROM alpine:3.20", note: "~18 МБ · только бинарник, ca-certificates и sh", status: "good" },
                  { name: "Multi-stage → FROM distroless/static", note: "~12 МБ · даже нет shell, минимальная поверхность атаки", status: "good" }
                ]
              },
              {
                type: "code",
                lang: "dockerfile",
                runnable: false,
                code: "# Stage 1: компиляция\nFROM golang:1.22-alpine AS builder\nWORKDIR /src\nCOPY go.mod go.sum ./\nRUN go mod download\nCOPY . .\nRUN CGO_ENABLED=0 go build -o /out/api .\n\n# Stage 2: продакшн-рантайм\nFROM alpine:3.20\nRUN adduser -D -u 10001 appuser\nUSER appuser\nCOPY --from=builder /out/api /usr/local/bin/api\nEXPOSE 8080\nENTRYPOINT [\"/usr/local/bin/api\"]"
              }
            ]
          },
          {
            title: "Безопасность: запуск от non-root пользователя",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "По умолчанию процессы в Docker запускаются от **UID 0 (root)**. Если злоумышленник найдёт уязвимость RCE в приложении и сможет вырваться из контейнера (или получит доступ к примонтированному тому хоста), он окажется `root` с тем же UID 0 на хостовой машине."
              },
              {
                type: "case",
                title: "Из практики: запись в примонтированный каталог от UID 0",
                text: "Веб-приложение в контейнере работало от `root` и имело bind mount в каталог `/opt/shared`. Из-за ошибки загрузки файлов атакующий перезаписал системный скрипт cron. После перевода контейнера на `USER appuser` и флаг `--read-only` для корневой ФС даже при взломе приложения злоумышленник не смог изменить ни одного файла на диске."
              },
              {
                type: "callout",
                variant: "mint",
                title: "Чек-лист безопасного контейнера",
                text: "Создайте бесправного пользователя (`adduser -D appuser`), переключитесь на него (`USER appuser`), выдайте `chown` только на рабочие папки и используйте минимальный базовый образ с фиксированной версией (`alpine:3.20`, а не `alpine:latest`)."
              }
            ]
          },
          {
            title: "Секреты при сборке: BuildKit вместо ARG и COPY",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "Иногда во время `docker build` нужен приватный токен — например, чтобы скачать корпоративный пакет из закрытого PyPI или npm-реестра. **Нельзя** копировать `.npmrc` внутрь образа (даже если удалить его в следующем `RUN rm`, файл навсегда останется в нижнем слое OverlayFS!). Правильный путь — **BuildKit Secret Mounts**:"
              },
              {
                type: "code",
                lang: "dockerfile",
                runnable: false,
                code: "# syntax=docker/dockerfile:1\nFROM node:20-alpine AS builder\nWORKDIR /app\nCOPY package*.json ./\nRUN --mount=type=secret,id=npmrc,target=/root/.npmrc npm ci"
              },
              {
                type: "callout",
                variant: "warn",
                title: "Почему это безопасно",
                text: "Файл из `--mount=type=secret` монтируется в tmpfs только на время выполнения одной инструкции `RUN` и бесследно исчезает — он не попадает ни в слои образа, ни в кэш сборки, ни в `docker history`."
              }
            ]
          },
          {
            title: "Словарик оптимизации и безопасности",
            estMin: 3,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "Multi-stage build", desc: "Сборка в несколько секций `FROM`, чтобы отделить тяжёлые инструменты сборки от лёгкого финального образа." },
                  { term: "Distroless", desc: "Минимальные образы от Google без пакетного менеджера и shell — содержат только рантайм и CA-сертификаты." },
                  { term: "BuildKit", desc: "Современный движок сборки Docker с параллельными этапами, эффективным кэшем и безопасными `--mount=type=secret`." },
                  { term: "Non-root USER", desc: "Инструкция `USER` в Dockerfile, запрещающая запуск процесса от привилегированного UID 0." }
                ]
              }
            ]
          }
        ]
      },

      // 07.08 [practice]
      {
        id: "m07-l08-practice-slim-images",
        kind: "practice",
        category: "Практика · Docker",
        title: "Практика: образы похудели",
        durationMin: 9,
        lab: {
          goal: "Переписать тяжёлый одноэтапный `Dockerfile` в multi-stage build на `alpine:3.20` с `USER appuser` и собрать образ `go-api:slim`.",
          briefing: "В каталоге `/home/devops/go-api` лежит `Dockerfile`, который собирает образ весом почти 900 МБ и запускает процесс от `root`.\n\n1. Посмотрите текущий `Dockerfile` (`cat Dockerfile`).\n2. Перепишите его в **multi-stage**:\n   - Stage 1 (`FROM golang:1.22-alpine AS builder`): компиляция `go build -o /app/server .`.\n   - Stage 2 (`FROM alpine:3.20`): создание пользователя `appuser`, переключение `USER appuser`, копирование бинарника через `COPY --from=builder` и запуск exec-формой `ENTRYPOINT [\"/usr/local/bin/server\"]`.\n3. Соберите новый образ: `docker build -t go-api:slim .` и проверьте `docker images`.",
          hints: [
            "Убедитесь, что в `Dockerfile` ровно две инструкции `FROM` и строка `COPY --from=builder ...`.",
            "Добавьте бесправного пользователя: `RUN adduser -D appuser` и `USER appuser`.",
            "Соберите образ командой `docker build -t go-api:slim .`."
          ],
          solution: "cat Dockerfile\necho 'FROM golang:1.22-alpine AS builder\\nWORKDIR /src\\nCOPY . .\\nRUN go build -o /app/server .\\n\\nFROM alpine:3.20\\nRUN adduser -D appuser\\nUSER appuser\\nCOPY --from=builder /app/server /usr/local/bin/server\\nEXPOSE 8080\\nENTRYPOINT [\"/usr/local/bin/server\"]' > Dockerfile\ndocker build -t go-api:slim .\ndocker images",
          envSpec: {
            initialCwd: "/home/devops/go-api",
            initialFiles: {
              "/home/devops/go-api/Dockerfile": "FROM golang:1.22\nWORKDIR /app\nCOPY . .\nRUN go build -o server .\nCMD ./server",
              "/home/devops/go-api/main.go": "package main\nimport \"fmt\"\nfunc main() { fmt.Println(\"API listening :8080\") }"
            }
          },
          checks: [
            {
              label: "Dockerfile использует multi-stage сборку (2 FROM и COPY --from=)",
              check: (e) => {
                const df = e.files["/home/devops/go-api/Dockerfile"] || "";
                return (df.match(/^FROM\s+\S+/gm) || []).length >= 2 && df.includes("--from=");
              }
            },
            {
              label: "В финальном образе задан non-root USER (не root)",
              check: (e) => {
                const df = e.files["/home/devops/go-api/Dockerfile"] || "";
                return /^USER\s+(?!root\b)\S+/m.test(df);
              }
            },
            {
              label: "Собран оптимизированный образ go-api:slim",
              check: (e) => e.docker.images.some((i) => i.repo === "go-api" && i.tag === "slim")
            }
          ]
        }
      },

      // 07.09 [theory]
      {
        id: "m07-l09-registry-trivy",
        kind: "theory",
        category: "Docker · Теория",
        title: "Registry: push, pull, теги, latest, Trivy",
        durationMin: 15,
        steps: [
          {
            title: "Как устроен Container Registry",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "**Container Registry** — это специализированный «склад» для хранения и раздачи слоёв Docker-образов (Docker Hub, GitLab Container Registry, GitHub GHCR, Harbor, Yandex Container Registry). Благодаря послойному хранению при обновлении приложения сервер скачивает только изменившийся верхний слой кода (~2 МБ), а не весь базовый образ."
              },
              {
                type: "visual-files",
                title: "Анатомия полного имени образа",
                variant: "mint",
                rows: [
                  { name: "registry.corp.local", note: "Адрес Registry (если не указан — подразумевается docker.io)", status: "" },
                  { name: "/payments/billing-api", note: "Namespace (команда или проект) и имя репозитория", status: "" },
                  { name: ":1.4.2  или  @sha256:9f86d0...", note: "Тег версии или неизменяемый криптографический digest", status: "good" }
                ]
              }
            ]
          },
          {
            title: "Почему тег `:latest` запрещён в продакшне",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "Тег `:latest` — это не «самая новая версия», а просто **мутабельный ярлык по умолчанию**, который перезаписывается при каждом пуше без указания тега. Из-за него теряется воспроизводимость и возможность быстро откатиться."
              },
              {
                type: "case",
                title: "Из практики: ночной автоскейлинг выкатил сломанный `:latest`",
                text: "На двух серверах спокойно работал `api:latest`, собранный в понедельник. В среду днём разработчик случайно запушил тестовую сборку под тегом `:latest`. Ночью вырос трафик, автоскейлер поднял третью ноду, она скачала новый `:latest` — и 33% пользователей получили 500-е ошибки, хотя никто не запускал деплой! В продакшне используют только неизменяемые теги: **SemVer (`v1.4.2`)** или **короткий Git SHA (`a1b2c3d`)**."
              },
              {
                type: "list",
                items: [
                  "В `docker-compose.yml` и Kubernetes всегда фиксируйте явный тег (`1.4.2-a1b2c3d`).",
                  "Включайте в Registry политику **Tag Immutability** — запрет перезаписи уже опубликованного тега.",
                  "Настройте **Retention Policy**, чтобы старые образы с веток разработки автоматически удалялись через 30 дней."
                ]
              }
            ]
          },
          {
            title: "Проверка безопасности через Trivy перед публикацией",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "Даже идеальный код приложения может опираться на базовый образ со старой версией `openssl` или `zlib`, содержащей критическую уязвимость (CVE). Утилита **Trivy** сканирует все системные пакеты и зависимости (`pip`, `npm`, `go.mod`) внутри образа до того, как он попадёт в Registry."
              },
              {
                type: "code",
                lang: "bash",
                code: "trivy image nginx:1.25-alpine\ndocker tag nginx:1.25-alpine registry.local/web:1.25\ndocker push registry.local/web:1.25"
              },
              {
                type: "callout",
                variant: "warn",
                title: "Quality Gate в CI",
                text: "В автоматическом пайплайне запускают `trivy image --severity CRITICAL,HIGH --exit-code 1 <image>`: если найдена критическая уязвимость с доступным патчем, сборка падает и не даёт уязвимому образу дойти до продакшна."
              }
            ]
          },
          {
            title: "Словарик Registry и безопасности образов",
            estMin: 3,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "Registry", desc: "Сервер хранения и раздачи OCI/Docker-образов с разграничением прав доступа." },
                  { term: "Image Digest", desc: "Уникальный `sha256`-хэш манифеста образа — гарантирует 100% неизменяемость артефакта." },
                  { term: "CVE", desc: "Common Vulnerabilities and Exposures — международный идентификатор известной уязвимости." },
                  { term: "Trivy", desc: "Популярный open-source сканер уязвимостей в Docker-образах, файловых системах и IaC-конфигах." }
                ]
              }
            ]
          }
        ]
      },

      // 07.10 [practice]
      {
        id: "m07-l10-practice-registry",
        kind: "practice",
        category: "Практика · Docker",
        title: "Практика: склад образов",
        durationMin: 7,
        lab: {
          goal: "Просканировать локальный образ `billing:1.4.0` через `trivy`, протегировать его для корпоративного Registry и отправить командой `docker push`.",
          briefing: "Сборка биллинга `billing:1.4.0` уже лежит локально на сборочном узле, но её нужно проверить на уязвимости и отправить в корпоративный Registry `registry.corp.local`:\n\n1. Проверьте список локальных образов (`docker images`).\n2. Просканируйте `billing:1.4.0` утилитой `trivy image billing:1.4.0`.\n3. Пометьте образ полным именем с адресом Registry: `docker tag billing:1.4.0 registry.corp.local/billing:1.4.0`.\n4. Опубликуйте его: `docker push registry.corp.local/billing:1.4.0`.",
          hints: [
            "Сканирование: `trivy image billing:1.4.0`.",
            "Тегирование: `docker tag billing:1.4.0 registry.corp.local/billing:1.4.0`.",
            "Отправка в Registry: `docker push registry.corp.local/billing:1.4.0`."
          ],
          solution: "docker images\ntrivy image billing:1.4.0\ndocker tag billing:1.4.0 registry.corp.local/billing:1.4.0\ndocker push registry.corp.local/billing:1.4.0",
          envSpec: {
            initialCwd: "/home/devops/release",
            docker: {
              images: [
                { repo: "billing", tag: "1.4.0", id: "f12a8c9012de", size: "24.8MB" },
                { repo: "nginx", tag: "1.25-alpine", id: "a91f3c2d8b10", size: "42.6MB" }
              ],
              containers: [],
              networks: ["bridge", "host"],
              volumes: [],
              pushed: [],
              scanned: []
            }
          },
          checks: [
            {
              label: "Выполнено сканирование billing:1.4.0 через Trivy",
              check: (e) => (e.docker.scanned || []).some((s) => s.includes("billing:1.4.0"))
            },
            {
              label: "Образ помечен тегом registry.corp.local/billing:1.4.0",
              check: (e) => e.docker.images.some((i) => i.repo === "registry.corp.local/billing" && i.tag === "1.4.0")
            },
            {
              label: "Выполнен docker push registry.corp.local/billing:1.4.0",
              check: (e) => (e.docker.pushed || []).includes("registry.corp.local/billing:1.4.0")
            }
          ]
        }
      },

      // 07.11 [practice — Module Final]
      {
        id: "m07-l11-final-region-backend",
        kind: "practice",
        category: "Финал модуля 07",
        title: "Итоговое задание: бэкенд для нового региона",
        durationMin: 12,
        lab: {
          goal: "Упаковать `region-api` по продакшн-стандарту (multi-stage + non-root + exec-форма), собрать `region-api:2.0.0`, поднять контейнер `region-api-eu` на порту `8085`, просканировать Trivy и запушить в `registry.eu.local/region-api:2.0.0`.",
          briefing: "Компания открывает новый регион `eu-west`. Нужно пройти полный путь подготовки образа бэкенда в `/home/devops/region-api`:\n\n1. Создайте multi-stage `Dockerfile`: сборка на `golang:1.22-alpine AS builder`, рантайм на `alpine:3.20` с пользователем `USER appuser`, `COPY --from=builder` и exec-формой `ENTRYPOINT [\"/app/api\"]` (или `CMD [...]`).\n2. Соберите образ `docker build -t region-api:2.0.0 .`.\n3. Проверьте запуск контейнера `region-api-eu` на порту `8085:8080`.\n4. Просканируйте `region-api:2.0.0` через `trivy`.\n5. Протегируйте и отправьте образ в `registry.eu.local/region-api:2.0.0`.",
          hints: [
            "Напишите multi-stage `Dockerfile` через `nano Dockerfile` или `echo '...' > Dockerfile` (не забудьте два `FROM`, `--from=builder`, `USER appuser` и квадратные скобки в `ENTRYPOINT`/`CMD`).",
            "Сборка и тест: `docker build -t region-api:2.0.0 .` → `docker run -d --name region-api-eu -p 8085:8080 region-api:2.0.0`.",
            "Скан и публикация: `trivy image region-api:2.0.0` → `docker tag region-api:2.0.0 registry.eu.local/region-api:2.0.0` → `docker push registry.eu.local/region-api:2.0.0`."
          ],
          solution: "echo 'FROM golang:1.22-alpine AS builder\\nWORKDIR /src\\nCOPY go.mod .\\nCOPY . .\\nRUN go build -o /app/api .\\n\\nFROM alpine:3.20\\nRUN adduser -D appuser\\nUSER appuser\\nCOPY --from=builder /app/api /app/api\\nEXPOSE 8080\\nENTRYPOINT [\"/app/api\"]' > Dockerfile\ndocker build -t region-api:2.0.0 .\ndocker run -d --name region-api-eu -p 8085:8080 region-api:2.0.0\ntrivy image region-api:2.0.0\ndocker tag region-api:2.0.0 registry.eu.local/region-api:2.0.0\ndocker push registry.eu.local/region-api:2.0.0",
          envSpec: {
            hostname: "eu-build-01",
            initialCwd: "/home/devops/region-api",
            initialFiles: {
              "/home/devops/region-api/go.mod": "module region-api\n\ngo 1.22",
              "/home/devops/region-api/main.go": "package main\nimport \"fmt\"\nfunc main() { fmt.Println(\"region-api eu-west :8080\") }"
            }
          },
          checks: [
            {
              label: "Multi-stage Dockerfile с non-root USER и exec-формой запуска",
              check: (e) => {
                const df = e.files["/home/devops/region-api/Dockerfile"] || "";
                return (
                  (df.match(/^FROM\s+\S+/gm) || []).length >= 2 &&
                  df.includes("--from=") &&
                  /^USER\s+(?!root\b)\S+/m.test(df) &&
                  /(ENTRYPOINT|CMD)\s+\[/.test(df)
                );
              }
            },
            {
              label: "Собран образ region-api:2.0.0 и работает контейнер region-api-eu на порту 8085",
              check: (e) =>
                e.docker.images.some((i) => i.repo === "region-api" && i.tag === "2.0.0") &&
                e.docker.containers.some((c) => c.name === "region-api-eu" && c.status.startsWith("Up") && c.hostPort === 8085)
            },
            {
              label: "Выполнено сканирование Trivy и push в registry.eu.local/region-api:2.0.0",
              check: (e) =>
                (e.docker.scanned || []).some((s) => s.includes("region-api:2.0.0")) &&
                (e.docker.pushed || []).includes("registry.eu.local/region-api:2.0.0")
            }
          ]
        }
      },

      // 07.12 [exam]
      {
        id: "m07-l12-exam-docker",
        kind: "exam",
        category: "Квиз · Модуль 07",
        title: "Квиз: Docker",
        durationMin: 5,
        passScore: 4,
        questions: [
          {
            q: "Какие два механизма ядра Linux обеспечивают изоляцию видимости и квотирование CPU/RAM для контейнера?",
            options: [
              "Namespaces (видимость) и cgroups (лимиты ресурсов)",
              "iptables и systemd",
              "Hypervisor и BIOS VT-x"
            ],
            correctIndex: 0,
            explanation: "Namespaces изолируют процессы, сеть и ФС, а cgroups ограничивают потребление CPU, RAM и I/O."
          },
          {
            q: "Почему при использовании shell-формы `CMD python app.py` остановка контейнера часто занимает ровно 10 секунд?",
            options: [
              "PID 1 занимает `/bin/sh -c`, который не передаёт SIGTERM процессу python, и Docker добивает контейнер через SIGKILL спустя 10 с",
              "Python в Docker всегда ждёт 10 секунд перед выходом",
              "Docker всегда пересобирает образ при остановке"
            ],
            correctIndex: 0,
            explanation: "Exec-форма `CMD [\"python\", \"app.py\"]` делает само приложение PID 1, позволяя корректно обработать SIGTERM."
          },
          {
            q: "В каком порядке нужно копировать файлы в Dockerfile, чтобы не терять кэш сборки при каждом изменении исходного кода?",
            options: [
              "Сначала `COPY requirements.txt .` и `RUN pip install`, и только потом `COPY . .`",
              "Сначала `COPY . .`, потом `RUN pip install`",
              "Порядок инструкций не влияет на кэш"
            ],
            correctIndex: 0,
            explanation: "Изменение любого слоя сбрасывает кэш всех последующих слоёв; редко меняющиеся зависимости ставят выше кода."
          },
          {
            q: "Можно ли передать секретный токен в `ARG API_KEY` во время `docker build`, если этот токен не нужен в рантайме?",
            options: [
              "Нет: значение `ARG` остаётся в метаданных истории слоёв (`docker history`); используйте BuildKit `--mount=type=secret`",
              "Да, `ARG` автоматически шифруется AES-256",
              "Да, если добавить `ENV API_KEY=` в конце файла"
            ],
            correctIndex: 0,
            explanation: "Ни `ARG`, ни `ENV` не предназначены для секретов — они видны в истории или инспекции образа."
          },
          {
            q: "Почему в продакшне запрещают деплой тега `:latest` и добавляют шаг `trivy image`?",
            options: [
              "`:latest` мутабелен и ломает воспроизводимость/откаты, а Trivy находит известные CVE до выкатки образа",
              "`:latest` занимает в 2 раза больше места на диске, а Trivy сжимает слои",
              "Docker Hub не разрешает скачивать `:latest`"
            ],
            correctIndex: 0,
            explanation: "Неизменяемые теги (SemVer/Git SHA) гарантируют предсказуемый релиз, а Trivy закрывает критические уязвимости."
          }
        ]
      }
    ]
  },

  // =========================================================================
  // MODULE 08: Docker: compose и другое (11 items)
  // =========================================================================
  {
    id: "m08",
    num: "08",
    title: "Docker: compose и другое",
    interviewTopic: "Docker",
    lessons: [
      // 08.01 [theory]
      {
        id: "m08-l01-volumes",
        kind: "theory",
        category: "Docker Compose · Теория",
        title: "Тома: данные отдельно от контейнера",
        durationMin: 13,
        steps: [
          {
            title: "Почему контейнеры эфемерны и куда пропадают данные",
            estMin: 3,
            blocks: [
              {
                type: "paragraph",
                text: "Всё, что контейнер записывает в собственную файловую систему (верхний слой OverlayFS), **уничтожается вместе с контейнером** при `docker rm`. Для stateless-бэкенда это плюс — его можно мгновенно пересоздать. Но для базы данных, загруженных файлов или метрик Prometheus потеря данных при обновлении версии катастрофична."
              },
              {
                type: "case",
                title: "Из практики: обновление PostgreSQL стёрло базу заказов",
                text: "Инженер запустил `docker run -d --name db postgres:15-alpine` без флага `-v`. Через две недели пришло время обновиться до `postgres:16-alpine`: он выполнил `docker stop db && docker rm db`, запустил новый контейнер и увидел абсолютно пустую базу — каталог `/var/lib/postgresql/data` жил внутри удалённого writable-слоя."
              }
            ]
          },
          {
            title: "Три типа монтирования: Named Volume, Bind Mount и tmpfs",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "Чтобы отделить состояние от жизненного цикла контейнера, в Docker есть три механизма хранения:"
              },
              {
                type: "visual-files",
                title: "Сравнение способов подключения хранилища",
                variant: "mint",
                rows: [
                  { name: "Named Volume (-v pg_data:/var/lib/postgresql/data)", note: "Управляется Docker в /var/lib/docker/volumes — стандарт для БД в проде", status: "good" },
                  { name: "Bind Mount (-v ./nginx.conf:/etc/nginx/nginx.conf:ro)", note: "Прямой путь на хосте — удобно для конфигов (:ro) и локальной разработки", status: "" },
                  { name: "tmpfs (--tmpfs /tmp/secrets)", note: "Живёт только в RAM хоста, никогда не пишется на диск — идеально для секретов", status: "good" }
                ]
              },
              {
                type: "callout",
                variant: "warn",
                title: "Монтируйте конфиги только на чтение (`:ro`)",
                text: "Если вы пробрасываете конфиг Nginx или SSL-сертификат через Bind Mount, добавляйте `:ro` (read-only) — даже скомпрометированный контейнер не сможет изменить файл на хосте."
              }
            ]
          },
          {
            title: "Управление томами в CLI",
            estMin: 3,
            blocks: [
              {
                type: "paragraph",
                text: "Именованные тома существуют независимо от контейнеров: вы можете удалить контейнер, поднять новый из свежей версии образа и подключить тот же том — все таблицы БД останутся на месте. Проверьте работу команд томов в терминале:"
              },
              {
                type: "code",
                lang: "bash",
                code: "docker volume ls\ndocker volume create demo_data\ndocker volume ls"
              }
            ]
          },
          {
            title: "Словарик хранилищ Docker",
            estMin: 3,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "Named Volume", desc: "Именованное хранилище под управлением Docker; переживает удаление и обновление контейнеров." },
                  { term: "Bind Mount", desc: "Монтирование конкретной папки или файла с хостовой ФС внутрь контейнера." },
                  { term: "tmpfs", desc: "Временная файловая система в оперативной памяти хоста; очищается при остановке контейнера." },
                  { term: "Stateless vs Stateful", desc: "Stateless не хранит состояние на диске (API); Stateful хранит (PostgreSQL, Redis AOF, MinIO)." }
                ]
              }
            ]
          }
        ]
      },

      // 08.02 [practice]
      {
        id: "m08-l02-practice-volumes",
        kind: "practice",
        category: "Практика · Docker Compose",
        title: "Практика: тома",
        durationMin: 8,
        lab: {
          goal: "Создать два именованных тома `orders_pgdata` и `uploads_vol` и подключить их при запуске контейнеров `orders-db` и `orders-web`.",
          briefing: "Нужно подготовить персистентное хранение для сервиса заказов:\n\n1. Создайте именованные тома `orders_pgdata` и `uploads_vol` командой `docker volume create`.\n2. Запустите контейнер БД `orders-db` из `postgres:16-alpine`, примонтировав `-v orders_pgdata:/var/lib/postgresql/data`.\n3. Запустите веб-сервер `orders-web` из `nginx:1.25-alpine` на порту `8081:80` с томом `-v uploads_vol:/usr/share/nginx/html`.\n4. Убедитесь, что тома отображаются в `docker volume ls`.",
          hints: [
            "`docker volume create orders_pgdata` и `docker volume create uploads_vol`.",
            "`docker run -d --name orders-db -v orders_pgdata:/var/lib/postgresql/data postgres:16-alpine`.",
            "`docker run -d --name orders-web -p 8081:80 -v uploads_vol:/usr/share/nginx/html nginx:1.25-alpine` и `docker volume ls`."
          ],
          solution: "docker volume create orders_pgdata\ndocker volume create uploads_vol\ndocker run -d --name orders-db -v orders_pgdata:/var/lib/postgresql/data postgres:16-alpine\ndocker run -d --name orders-web -p 8081:80 -v uploads_vol:/usr/share/nginx/html nginx:1.25-alpine\ndocker volume ls",
          envSpec: {
            initialCwd: "/home/devops/db-lab",
            initialFiles: {
              "/home/devops/db-lab/init.sql": "CREATE TABLE orders (id SERIAL PRIMARY KEY, amount INT);"
            },
            docker: {
              images: [
                { repo: "postgres", tag: "16-alpine", id: "b72e91f04c21", size: "245MB" },
                { repo: "nginx", tag: "1.25-alpine", id: "a91f3c2d8b10", size: "42.6MB" }
              ],
              containers: [],
              networks: ["bridge", "host"],
              volumes: ["pg_data"],
              pushed: [],
              scanned: []
            }
          },
          checks: [
            {
              label: "Созданы именованные тома orders_pgdata и uploads_vol",
              check: (e) => e.docker.volumes.includes("orders_pgdata") && e.docker.volumes.includes("uploads_vol")
            },
            {
              label: "Запущен контейнер orders-db с подключением тома orders_pgdata",
              check: (e) =>
                e.docker.containers.some((c) => c.name === "orders-db" && c.status.startsWith("Up")) &&
                e.history.some((h) => h.includes("orders-db") && h.includes("orders_pgdata"))
            },
            {
              label: "Запущен контейнер orders-web на порту 8081 с томом uploads_vol",
              check: (e) =>
                e.docker.containers.some((c) => c.name === "orders-web" && c.status.startsWith("Up") && c.hostPort === 8081) &&
                e.history.some((h) => h.includes("orders-web") && h.includes("uploads_vol"))
            }
          ]
        }
      },

      // 08.03 [theory]
      {
        id: "m08-l03-networks",
        kind: "theory",
        category: "Docker Compose · Теория",
        title: "Сети: как контейнеры находят друг друга",
        durationMin: 14,
        steps: [
          {
            title: "Сетевые драйверы Docker: bridge, host, none",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "У каждого контейнера свой сетевой namespace (`NET`), виртуальный интерфейс `eth0` и локальный `127.0.0.1`. Поэтому обращение к `localhost:5432` внутри контейнера `api` стучится **в сам `api`**, а не в соседний контейнер PostgreSQL! Чтобы контейнеры общались, Docker объединяет их в виртуальные сети."
              },
              {
                type: "visual-files",
                title: "Основные сетевые драйверы",
                variant: "mint",
                rows: [
                  { name: "User-defined bridge", note: "Изолированная подсеть + встроенный DNS по именам контейнеров (основной выбор)", status: "good" },
                  { name: "Default bridge (docker0)", note: "Устаревшая сеть по умолчанию: нет DNS по именам, только ручные IP", status: "bad" },
                  { name: "host (--network host)", note: "Отключает сетевую изоляцию: контейнер делит стек и порты хоста", status: "" },
                  { name: "none (--network none)", note: "Полная изоляция без внешнего интерфейса (для оффлайн-воркеров)", status: "" }
                ]
              }
            ]
          },
          {
            title: "Встроенный DNS `127.0.0.11` и сегментация сетей",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "В пользовательской bridge-сети Docker запускает встроенный DNS-резолвер на адресе `127.0.0.11`. Когда контейнер `api` открывает `postgres://db:5432`, DNS автоматически возвращает текущий внутренний IP контейнера `db`, даже если после перезапуска IP изменился."
              },
              {
                type: "code",
                lang: "bash",
                code: "docker network ls\ndocker network create demo-backend\ndocker network ls"
              },
              {
                type: "callout",
                variant: "mint",
                title: "Сегментация на frontend-net и backend-net",
                text: "Nginx подключают к `frontend-net`, базу данных — только к `backend-net`, а бэкенд API — к обеим сетям. Тогда даже при взломе фронтенд-контейнера у атакующего нет сетевого маршрута к базе данных."
              }
            ]
          },
          {
            title: "Почему базе данных НЕ нужен `-p 5432:5432`",
            estMin: 3,
            blocks: [
              {
                type: "case",
                title: "Из практики: Docker обошёл фаервол UFW и открыл PostgreSQL миру",
                text: "Администратор закрыл порт 5432 в `ufw`, но оставил в `docker run` флаг `-p 5432:5432`. Docker добавляет свои DNAT-правила напрямую в цепочку `PREROUTING` таблицы `iptables` **раньше** правил UFW — база оказалась доступной на публичном IP сервера! Если порт нужен только другим контейнерам в общей сети — не публикуйте `-p` вообще; если нужен локально на хосте — привязывайте строго к `-p 127.0.0.1:5432:5432`."
              }
            ]
          },
          {
            title: "Словарик сетей Docker",
            estMin: 3,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "User-defined bridge", desc: "Пользовательская сеть (`docker network create`), обеспечивающая автоматический DNS-резолвинг по именам." },
                  { term: "127.0.0.11", desc: "Встроенный DNS-сервер Docker внутри пользовательских сетей." },
                  { term: "veth pair", desc: "Пара виртуальных сетевых интерфейсов (как патч-корд), соединяющая namespace контейнера с мостом на хосте." },
                  { term: "Port binding", desc: "Проброс порта `-p [host_ip:]host_port:container_port`; без указания `host_ip` слушает `0.0.0.0`." }
                ]
              }
            ]
          }
        ]
      },

      // 08.04 [practice]
      {
        id: "m08-l04-practice-networks",
        kind: "practice",
        category: "Практика · Docker Compose",
        title: "Практика: сети",
        durationMin: 8,
        lab: {
          goal: "Создать изолированные сети `frontend-net` и `backend-net`, запустить `api-db` внутри `backend-net` без публикации порта наружу и `api-gateway` в `frontend-net` на порту `8082:80`.",
          briefing: "Разделите сеть приложения на два изолированных контура:\n\n1. Создайте сети `frontend-net` и `backend-net` (`docker network create`).\n2. Запустите контейнер базы `api-db` из `postgres:16-alpine` в сети `--network backend-net` **без проброса портов `-p`**.\n3. Запустите входной шлюз `api-gateway` из `nginx:1.25-alpine` в сети `--network frontend-net` с портом `-p 8082:80`.\n4. Проверьте список сетей командой `docker network ls`.",
          hints: [
            "`docker network create frontend-net` и `docker network create backend-net`.",
            "`docker run -d --name api-db --network backend-net postgres:16-alpine` (без `-p`!).",
            "`docker run -d --name api-gateway --network frontend-net -p 8082:80 nginx:1.25-alpine`."
          ],
          solution: "docker network create frontend-net\ndocker network create backend-net\ndocker run -d --name api-db --network backend-net postgres:16-alpine\ndocker run -d --name api-gateway --network frontend-net -p 8082:80 nginx:1.25-alpine\ndocker network ls",
          envSpec: {
            initialCwd: "/home/devops/net-lab",
            docker: {
              images: [
                { repo: "postgres", tag: "16-alpine", id: "b72e91f04c21", size: "245MB" },
                { repo: "nginx", tag: "1.25-alpine", id: "a91f3c2d8b10", size: "42.6MB" }
              ],
              containers: [],
              networks: ["bridge", "host"],
              volumes: [],
              pushed: [],
              scanned: []
            }
          },
          checks: [
            {
              label: "Созданы изолированные сети frontend-net и backend-net",
              check: (e) => e.docker.networks.includes("frontend-net") && e.docker.networks.includes("backend-net")
            },
            {
              label: "Контейнер api-db запущен в backend-net без публикации порта наружу",
              check: (e) =>
                e.docker.containers.some((c) => c.name === "api-db" && c.status.startsWith("Up") && !c.hostPort) &&
                e.history.some((h) => h.includes("api-db") && h.includes("backend-net"))
            },
            {
              label: "Контейнер api-gateway запущен в frontend-net на порту 8082",
              check: (e) =>
                e.docker.containers.some((c) => c.name === "api-gateway" && c.status.startsWith("Up") && c.hostPort === 8082) &&
                e.history.some((h) => h.includes("api-gateway") && h.includes("frontend-net"))
            }
          ]
        }
      },

      // 08.05 [theory]
      {
        id: "m08-l05-compose-basics",
        kind: "theory",
        category: "Docker Compose · Теория",
        title: "Compose: весь стек в одном файле",
        durationMin: 15,
        videos: [
          { title: "Практика по DOCKER | Разбор DOCKER за 35 минут", url: "https://www.youtube.com/watch?v=4Fz27eqhgqU" }
        ],
        steps: [
          {
            title: "Декларативное описание стека в compose.yaml",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "Запускать пять связанных контейнеров длинными командами `docker run` неудобно и чревато ошибками: забудете один флаг `-v` или `--network` — стек сломается. **Docker Compose** описывает все сервисы, сети, тома и переменные окружения в одном файле `compose.yaml` (инфраструктура как код в Git) и поднимает всё одной командой `docker compose up -d`."
              },
              {
                type: "code",
                lang: "yaml",
                runnable: false,
                code: "services:\n  web:\n    image: nginx:1.25-alpine\n    ports:\n      - \"8080:80\"\n    depends_on:\n      - api\n    networks: [front]\n\n  api:\n    image: myorg/shop-api:1.2.0\n    env_file: .env\n    depends_on:\n      - db\n    networks: [front, back]\n\n  db:\n    image: postgres:16-alpine\n    environment:\n      POSTGRES_PASSWORD: ${DB_PASS}\n    volumes:\n      - pg_data:/var/lib/postgresql/data\n    networks: [back]\n\nvolumes:\n  pg_data:\nnetworks:\n  front:\n  back:"
              }
            ]
          },
          {
            title: "Ключевые секции: services, networks, volumes и .env",
            estMin: 4,
            blocks: [
              {
                type: "visual-files",
                title: "Четыре опоры compose.yaml",
                variant: "mint",
                rows: [
                  { name: "services:", note: "Описание контейнеров; имя сервиса сразу становится его DNS-именем в сети", status: "good" },
                  { name: "volumes:", note: "Объявление именованных томов (переживают docker compose down!)", status: "good" },
                  { name: "networks:", note: "Общая сеть создаётся автоматически, либо сегментируется вручную", status: "" },
                  { name: ".env / env_file:", note: "Подстановка ${VAR} в compose.yaml без хранения паролей в Git", status: "" }
                ]
              },
              {
                type: "callout",
                variant: "warn",
                title: "Осторожно с `docker compose down -v`!",
                text: "Обычный `docker compose down` останавливает и удаляет контейнеры и сети, но **сохраняет тома**. Флаг `-v` (`--volumes`) удалит ещё и все именованные тома вместе с базой данных — никогда не запускайте его на продакшне."
              }
            ]
          },
          {
            title: "Ловушка простого `depends_on`",
            estMin: 4,
            blocks: [
              {
                type: "case",
                title: "Из практики: `depends_on: [db]` не спас от падения при холодном старте",
                text: "Команда указала `depends_on: [db]`, ожидая, что бэкенд дождётся PostgreSQL. Но обычный `depends_on` ждёт лишь **запуска процесса контейнера** (0.2 сек), а Postgres инициализирует кластер и открывает сокет через 4–6 секунд. Бэкенд ловил `Connection refused` и падал. В следующем уроке мы исправим это через `healthcheck` + `condition: service_healthy`."
              }
            ]
          },
          {
            title: "Основные команды Compose и словарик",
            estMin: 3,
            blocks: [
              {
                type: "list",
                items: [
                  "`docker compose config` — проверяет синтаксис YAML и показывает итоговый файл после подстановки `.env`;",
                  "`docker compose up -d` — создаёт/обновляет только изменившиеся контейнеры и запускает их в фоне;",
                  "`docker compose ps` — показывает статус сервисов текущего проекта;",
                  "`docker compose logs -f api` — читает логи конкретного сервиса;",
                  "`docker compose down` — останавливает и удаляет контейнеры и сети стека."
                ]
              },
              {
                type: "glossary",
                items: [
                  { term: "compose.yaml", desc: "Актуальное стандартное имя файла спецификации Compose v2 (устаревшее `docker-compose.yml` всё ещё поддерживается)." },
                  { term: "Service DNS", desc: "Имя сервиса под `services:` (например `db`), по которому соседние контейнеры обращаются к нему по сети." },
                  { term: "env_file", desc: "Внешний файл с переменными окружения, передаваемыми внутрь контейнера." }
                ]
              }
            ]
          }
        ]
      },

      // 08.06 [practice]
      {
        id: "m08-l06-practice-first-compose",
        kind: "practice",
        category: "Практика · Docker Compose",
        title: "Практика: первый compose",
        durationMin: 9,
        lab: {
          goal: "Написать `compose.yaml` с сервисами `web` и `db` и именованным томом `pg_data`, проверить его через `docker compose config` и запустить стек.",
          briefing: "В папке `/home/devops/first-stack` уже лежит файл `.env`. Соберите свой первый стек Docker Compose:\n\n1. Создайте файл `compose.yaml` с двумя сервисами:\n   - `web`: образ `nginx:1.25-alpine`, порт `8080:80`, зависимость `depends_on: [db]`.\n   - `db`: образ `postgres:16-alpine`, монтирование тома `pg_data:/var/lib/postgresql/data`.\n   - Верхнеуровневая секция `volumes:` с томом `pg_data:`.\n2. Проверьте конфиг командой `docker compose config`.\n3. Поднимите стек: `docker compose up -d` и проверьте `docker compose ps`.",
          hints: [
            "Создайте `compose.yaml` через `nano compose.yaml` или `echo '...' > compose.yaml`.",
            "Проверьте валидность: `docker compose config`.",
            "Запуск и проверка: `docker compose up -d` → `docker compose ps`."
          ],
          solution: "echo 'services:\\n  web:\\n    image: nginx:1.25-alpine\\n    ports:\\n      - \"8080:80\"\\n    depends_on:\\n      - db\\n  db:\\n    image: postgres:16-alpine\\n    volumes:\\n      - pg_data:/var/lib/postgresql/data\\nvolumes:\\n  pg_data:' > compose.yaml\ndocker compose config\ndocker compose up -d\ndocker compose ps",
          envSpec: {
            initialCwd: "/home/devops/first-stack",
            initialFiles: {
              "/home/devops/first-stack/.env": "POSTGRES_PASSWORD=dev_secret_123\nAPP_PORT=8080"
            }
          },
          checks: [
            {
              label: "Создан compose.yaml с сервисами web, db и секцией volumes (pg_data)",
              check: (e) => {
                const c = e.files["/home/devops/first-stack/compose.yaml"] || "";
                return c.includes("services:") && c.includes("web:") && c.includes("db:") && c.includes("volumes:") && c.includes("pg_data");
              }
            },
            {
              label: "Конфигурация проверена через docker compose config",
              check: (e) => e.history.some((h) => h.includes("compose config"))
            },
            {
              label: "Стек запущен: контейнеры stack-web-1 и stack-db-1 в статусе Up",
              check: (e) =>
                e.docker.containers.some((c) => c.name === "stack-web-1" && c.status.startsWith("Up")) &&
                e.docker.containers.some((c) => c.name === "stack-db-1" && c.status.startsWith("Up"))
            }
          ]
        }
      },

      // 08.07 [practice — Mission]
      {
        id: "m08-l07-mission-region-down",
        kind: "practice",
        category: "Миссия · Docker Compose",
        title: "Миссия: регион не поднимается",
        durationMin: 10,
        lab: {
          goal: "Диагностировать падение стека региона по логам, убрать конфликтующий `old-proxy`, исправить `DATABASE_URL` на `db:5432` и добавить том `pg_data` в `compose.yaml`, затем перезапустить стек.",
          briefing: "После переноса регионального стека в `/home/devops/region-stack` приложение упало, а при старте `web` ругается на занятый порт `8080`:\n\n1. Посмотрите `docker ps -a` и логи упавшего `stack-app-1` (`docker logs stack-app-1`).\n2. Удалите старый контейнер `old-proxy`, занимающий порт `8080`.\n3. Откройте `compose.yaml` (`cat compose.yaml`): исправьте адрес БД с `127.0.0.1:5432` на имя сервиса `db:5432` и подключите к сервису `db` том `pg_data:/var/lib/postgresql/data` (с секцией `volumes:`).\n4. Выполните `docker compose down`, `docker compose config` и поднимите стек `docker compose up -d`.",
          hints: [
            "Проверьте причины: `docker ps -a` и `docker logs stack-app-1`.",
            "Уберите `old-proxy`: `docker rm -f old-proxy`, замените адрес БД: `sed -i 's/127.0.0.1:5432/db:5432/g' compose.yaml`.",
            "Добавьте том `pg_data` под `db:` (через `nano compose.yaml` или `echo ... >> compose.yaml`), затем `docker compose down` → `docker compose config` → `docker compose up -d`."
          ],
          solution: "docker ps -a\ndocker logs stack-app-1\ndocker rm -f old-proxy\nsed -i 's/127.0.0.1:5432/db:5432/g' compose.yaml\necho '    volumes:\\n      - pg_data:/var/lib/postgresql/data\\nvolumes:\\n  pg_data:' >> compose.yaml\ndocker compose down\ndocker compose config\ndocker compose up -d",
          envSpec: {
            hostname: "region-node-02",
            initialCwd: "/home/devops/region-stack",
            initialFiles: {
              "/home/devops/region-stack/compose.yaml": "services:\n  web:\n    image: nginx:1.25-alpine\n    ports:\n      - \"8080:80\"\n  app:\n    image: region-app:1.2\n    environment:\n      DATABASE_URL: postgres://127.0.0.1:5432/orders\n  db:\n    image: postgres:16-alpine"
            },
            docker: {
              images: [
                { repo: "nginx", tag: "1.25-alpine", id: "a91f3c2d8b10", size: "42.6MB" },
                { repo: "region-app", tag: "1.2", id: "cc812a1f9b03", size: "32.1MB" },
                { repo: "postgres", tag: "16-alpine", id: "b72e91f04c21", size: "245MB" }
              ],
              containers: [
                {
                  id: "90ab12cd34ef",
                  image: "nginx:1.21",
                  name: "old-proxy",
                  status: "Up 6 days",
                  ports: "0.0.0.0:8080->80/tcp",
                  hostPort: 8080,
                  logs: ["[old-proxy] Legacy proxy holding :8080"]
                },
                {
                  id: "11223344aabb",
                  image: "region-app:1.2",
                  name: "stack-app-1",
                  status: "Exited (1) 2 minutes ago",
                  ports: "",
                  hostPort: null,
                  logs: [
                    "[app] Connecting to postgres://127.0.0.1:5432/orders ...",
                    "[app] ERROR: connection to server at '127.0.0.1', port 5432 failed: Connection refused"
                  ]
                }
              ],
              networks: ["bridge", "host"],
              volumes: ["pg_data"],
              pushed: [],
              scanned: []
            }
          },
          checks: [
            {
              label: "Устранён конфликт портов: контейнер old-proxy удалён",
              check: (e) => !e.docker.containers.some((c) => c.name === "old-proxy")
            },
            {
              label: "В compose.yaml исправлен хост БД (db:5432) и подключён том pg_data",
              check: (e) => {
                const c = e.files["/home/devops/region-stack/compose.yaml"] || "";
                return !c.includes("127.0.0.1:5432") && c.includes("db:5432") && c.includes("pg_data");
              }
            },
            {
              label: "Стек Compose переподнят: web, app и db в статусе Up",
              check: (e) =>
                e.docker.containers.some((c) => c.name === "stack-web-1" && c.status.startsWith("Up")) &&
                e.docker.containers.some((c) => c.name === "stack-app-1" && c.status.startsWith("Up")) &&
                e.docker.containers.some((c) => c.name === "stack-db-1" && c.status.startsWith("Up"))
            }
          ]
        }
      },

      // 08.08 [theory]
      {
        id: "m08-l08-compose-prod",
        kind: "theory",
        category: "Docker Compose · Теория",
        title: "Compose в проде: здоровье, перезапуск, логи и выпуски",
        durationMin: 15,
        steps: [
          {
            title: "Политики перезапуска и лимиты ресурсов",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "По умолчанию `restart` в Compose равен `no`: если сервер перезагрузился после обновления ядра или приложение упало с ошибкой — сервис останется мёртвым до ручного вмешательства. Для продакшн-стека обязательно задают политику перезапуска и лимиты RAM/CPU."
              },
              {
                type: "visual-files",
                title: "Политики restart в Docker Compose",
                variant: "mint",
                rows: [
                  { name: "restart: unless-stopped", note: "Поднимает после сбоя и ребута, но уважает ручной docker stop (стандарт)", status: "good" },
                  { name: "restart: always", note: "Поднимает всегда — даже если вы остановили контейнер вручную и ребутнули хост", status: "" },
                  { name: "restart: on-failure:5", note: "Перезапускает до 5 раз только при ненулевом коде выхода (удобно для воркеров)", status: "" },
                  { name: "restart: no", note: "По умолчанию — контейнер не поднимется после сбоя", status: "bad" }
                ]
              }
            ]
          },
          {
            title: "Healthcheck и `depends_on: condition: service_healthy`",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "**Healthcheck** периодически запускает проверочную команду внутри контейнера (например, `pg_isready` для Postgres или `curl -f http://localhost:8080/health` для API). Связка с `condition: service_healthy` гарантирует, что приложение стартует только после реальной готовности базы данных."
              },
              {
                type: "code",
                lang: "yaml",
                runnable: false,
                code: "services:\n  api:\n    image: shop-api:2.1.0\n    restart: unless-stopped\n    mem_limit: 512m\n    depends_on:\n      db:\n        condition: service_healthy\n    logging:\n      driver: json-file\n      options:\n        max-size: \"10m\"\n        max-file: \"3\"\n\n  db:\n    image: postgres:16-alpine\n    restart: unless-stopped\n    healthcheck:\n      test: [\"CMD-SHELL\", \"pg_isready -U postgres\"]\n      interval: 5s\n      timeout: 3s\n      retries: 5\n    volumes:\n      - pg_data:/var/lib/postgresql/data"
              }
            ]
          },
          {
            title: "Ограничение логов: защита диска от 100% заполнения",
            estMin: 4,
            blocks: [
              {
                type: "case",
                title: "Из практики: зацикленный воркер забил 80 ГБ диска за выходные",
                text: "По умолчанию Docker пишет stdout/stderr контейнеров в `/var/lib/docker/containers/<id>/*-json.log` **без какого-либо ограничения размера**. В пятницу вечером сторонний API начал отвечать 503, и воркер печатал по 200 строк stacktrace в секунду. К утру воскресенья диск закончился (`No space left on device`), и встала база данных. Всегда задавайте `max-size: \"10m\"` и `max-file: \"3\"` (либо глобально в `/etc/docker/daemon.json`)."
              },
              {
                type: "callout",
                variant: "warn",
                title: "Совет по выпускам (releases)",
                text: "При выкатке новой версии одного сервиса используйте `docker compose pull api && docker compose up -d --no-deps api` — база данных и соседние сервисы при этом вообще не перезапускаются."
              }
            ]
          },
          {
            title: "Словарик продакшн-Compose",
            estMin: 3,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "healthcheck", desc: "Периодическая проверка готовности приложения, переводящая статус контейнера в `healthy` или `unhealthy`." },
                  { term: "service_healthy", desc: "Условие `depends_on`, ждущее перехода зависимого контейнера в статус `healthy`." },
                  { term: "json-file rotation", desc: "Ограничение размера и числа JSON-файлов логов контейнера через `max-size` и `max-file`." },
                  { term: "--no-deps", desc: "Флаг `docker compose up`, обновляющий один выбранный сервис без перезапуска его зависимостей." }
                ]
              }
            ]
          }
        ]
      },

      // 08.09 [practice]
      {
        id: "m08-l09-practice-compose-prod",
        kind: "practice",
        category: "Практика · Docker Compose",
        title: "Практика: Compose в проде",
        durationMin: 9,
        lab: {
          goal: "Доработать `compose.yaml` до продакшн-стандарта: добавить `restart: unless-stopped`, `healthcheck` для `db`, `condition: service_healthy` для `api` и ротацию логов (`max-size`, `max-file`).",
          briefing: "В `/home/devops/prod-stack/compose.yaml` лежит черновой конфиг от разработчиков — его опасно выпускать на продакшн.\n\n1. Посмотрите текущий `compose.yaml`.\n2. Добавьте обоим сервисам (`api` и `db`) политику `restart: unless-stopped`.\n3. Добавьте `healthcheck` в сервис `db` (`pg_isready -U postgres`) и условие `condition: service_healthy` в `depends_on` сервиса `api`.\n4. Ограничьте размер логов через `logging:` (`max-size: \"10m\"`, `max-file: \"3\"`).\n5. Провалидируйте конфиг (`docker compose config`) и запустите стек (`docker compose up -d`).",
          hints: [
            "Проверьте текущий файл: `cat compose.yaml`.",
            "Отредактируйте через `nano compose.yaml` или перезапишите файл целиком командой `echo '...' > compose.yaml`.",
            "После правки выполните `docker compose config` и `docker compose up -d`."
          ],
          solution: "echo 'services:\\n  api:\\n    image: shop-api:2.1\\n    restart: unless-stopped\\n    ports:\\n      - \"8080:8080\"\\n    depends_on:\\n      db:\\n        condition: service_healthy\\n    logging:\\n      driver: json-file\\n      options:\\n        max-size: \"10m\"\\n        max-file: \"3\"\\n  db:\\n    image: postgres:16-alpine\\n    restart: unless-stopped\\n    healthcheck:\\n      test: [\"CMD-SHELL\", \"pg_isready -U postgres\"]\\n      interval: 5s\\n      retries: 5\\n    volumes:\\n      - prod_pg:/var/lib/postgresql/data\\nvolumes:\\n  prod_pg:' > compose.yaml\ndocker compose config\ndocker compose up -d",
          envSpec: {
            initialCwd: "/home/devops/prod-stack",
            initialFiles: {
              "/home/devops/prod-stack/compose.yaml": "services:\n  api:\n    image: shop-api:2.1\n    ports:\n      - \"8080:8080\"\n  db:\n    image: postgres:16-alpine"
            }
          },
          checks: [
            {
              label: "Добавлены restart: unless-stopped и ограничение логов (max-size, max-file)",
              check: (e) => {
                const c = e.files["/home/devops/prod-stack/compose.yaml"] || "";
                return c.includes("restart: unless-stopped") && c.includes("max-size") && c.includes("max-file");
              }
            },
            {
              label: "Настроен healthcheck для db и condition: service_healthy",
              check: (e) => {
                const c = e.files["/home/devops/prod-stack/compose.yaml"] || "";
                return c.includes("healthcheck:") && c.includes("service_healthy");
              }
            },
            {
              label: "Конфиг проверен (compose config) и сервисы api и db запущены",
              check: (e) =>
                e.history.some((h) => h.includes("compose config")) &&
                e.docker.containers.some((c) => c.name === "stack-api-1" && c.status.startsWith("Up")) &&
                e.docker.containers.some((c) => c.name === "stack-db-1" && c.status.startsWith("Up"))
            }
          ]
        }
      },

      // 08.10 [practice — Module Final]
      {
        id: "m08-l10-final-stack-acceptance",
        kind: "practice",
        category: "Финал модуля 08",
        title: "Итоговое задание: приёмка стека",
        durationMin: 11,
        lab: {
          goal: "Провести продакшн-приёмку стека: создать том `prod_db_vol` и сеть `prod_net`, закрыть наружный порт `5432:5432` у БД, добавить `restart`, `healthcheck` и `max-size` для логов, поднять стек `web + api + db`.",
          briefing: "Команда разработки сдаёт новый биллинговый стек в `/home/devops/acceptance`, но аудит выявил 4 проблемы:\n\n1. Создайте именованный том `prod_db_vol` и изолированную сеть `prod_net`.\n2. Откройте `compose.yaml` и **уберите публикацию порта `5432:5432`** у сервиса `db` (база не должна торчать в интернет!).\n3. Добавьте `restart: unless-stopped`, `healthcheck` для `db` + `condition: service_healthy` для `api`, том `prod_db_vol` и ограничение логов `max-size` / `max-file`.\n4. Проверьте конфиг `docker compose config`, поднимите стек `docker compose up -d` и убедитесь через `docker compose ps`.",
          hints: [
            "Сначала создайте ресурсы: `docker volume create prod_db_vol` и `docker network create prod_net`.",
            "Убедитесь, что в `compose.yaml` вообще нет строки `5432:5432`, зато есть `restart: unless-stopped`, `healthcheck:`, `service_healthy`, `prod_db_vol` и `max-size`.",
            "Завершите проверкой и стартом: `docker compose config` → `docker compose up -d` → `docker compose ps`."
          ],
          solution: "docker volume create prod_db_vol\ndocker network create prod_net\necho 'services:\\n  web:\\n    image: nginx:1.25-alpine\\n    restart: unless-stopped\\n    ports:\\n      - \"80:80\"\\n    logging:\\n      driver: json-file\\n      options:\\n        max-size: \"10m\"\\n        max-file: \"3\"\\n  api:\\n    image: billing-api:3.0\\n    restart: unless-stopped\\n    depends_on:\\n      db:\\n        condition: service_healthy\\n    logging:\\n      driver: json-file\\n      options:\\n        max-size: \"10m\"\\n        max-file: \"3\"\\n  db:\\n    image: postgres:16-alpine\\n    restart: unless-stopped\\n    healthcheck:\\n      test: [\"CMD-SHELL\", \"pg_isready -U postgres\"]\\n      interval: 5s\\n      retries: 5\\n    volumes:\\n      - prod_db_vol:/var/lib/postgresql/data\\nvolumes:\\n  prod_db_vol:' > compose.yaml\ndocker compose config\ndocker compose up -d\ndocker compose ps",
          envSpec: {
            hostname: "prod-billing-01",
            initialCwd: "/home/devops/acceptance",
            initialFiles: {
              "/home/devops/acceptance/compose.yaml": "services:\n  web:\n    image: nginx:1.25-alpine\n    ports:\n      - \"80:80\"\n  api:\n    image: billing-api:3.0\n  db:\n    image: postgres:16-alpine\n    ports:\n      - \"5432:5432\""
            }
          },
          checks: [
            {
              label: "Созданы том prod_db_vol и сеть prod_net",
              check: (e) => e.docker.volumes.includes("prod_db_vol") && e.docker.networks.includes("prod_net")
            },
            {
              label: "Порт 5432:5432 убран; добавлены restart, healthcheck, prod_db_vol и max-size",
              check: (e) => {
                const c = e.files["/home/devops/acceptance/compose.yaml"] || "";
                return (
                  !c.includes("5432:5432") &&
                  c.includes("restart: unless-stopped") &&
                  c.includes("healthcheck:") &&
                  c.includes("prod_db_vol") &&
                  c.includes("max-size")
                );
              }
            },
            {
              label: "Конфиг проверен и запущен весь стек (web, api, db)",
              check: (e) =>
                e.history.some((h) => h.includes("compose config")) &&
                e.docker.containers.some((c) => c.name === "stack-web-1" && c.status.startsWith("Up")) &&
                e.docker.containers.some((c) => c.name === "stack-api-1" && c.status.startsWith("Up")) &&
                e.docker.containers.some((c) => c.name === "stack-db-1" && c.status.startsWith("Up"))
            }
          ]
        }
      },

      // 08.11 [exam]
      {
        id: "m08-l11-exam-compose",
        kind: "exam",
        category: "Квиз · Модуль 08",
        title: "Квиз: тома, сети и Compose",
        durationMin: 4,
        passScore: 3,
        questions: [
          {
            q: "Какой тип хранилища Docker лучше всего подходит для файлов базы данных PostgreSQL на продакшн-сервере?",
            options: [
              "Named Volume — управляется Docker, не зависит от структуры папок хоста и переживает пересоздание контейнера",
              "tmpfs — данные в оперативной памяти быстрее всего",
              "Записываемый слой самого контейнера"
            ],
            correctIndex: 0,
            explanation: "Named Volume обеспечивает сохранность данных, удобные бэкапы и корректную работу прав доступа."
          },
          {
            q: "Почему контейнер `api` не может подключиться к соседнему контейнеру `db` по адресу `127.0.0.1:5432`?",
            options: [
              "У каждого контейнера свой сетевой namespace: `127.0.0.1` указывает внутрь самого `api`; нужно обращаться по имени сервиса `db:5432`",
              "PostgreSQL не умеет слушать порт 5432 внутри Docker",
              "Docker блокирует весь TCP-трафик между контейнерами"
            ],
            correctIndex: 0,
            explanation: "В пользовательской bridge-сети или сети Compose встроенный DNS `127.0.0.11` резолвит имена сервисов."
          },
          {
            q: "Как гарантировать в `compose.yaml`, что бэкенд запустится только после того, как PostgreSQL реально готов принимать соединения?",
            options: [
              "Добавить `healthcheck` в сервис `db` и указать `depends_on: db: condition: service_healthy`",
              "Просто написать `depends_on: [db]`",
              "Поставить сервис `db` выше `api` в файле"
            ],
            correctIndex: 0,
            explanation: "Обычный `depends_on` ждёт лишь старта контейнера, но не готовности БД внутри него."
          },
          {
            q: "Что случится на продакшн-сервере, если не задать `logging.options.max-size` и `max-file` для контейнеров?",
            options: [
              "JSON-логи могут бесконтрольно разрастись и забить 100% диска хоста",
              "Контейнеры не будут выводить логи в `docker logs`",
              "Docker Compose откажется запускаться с ошибкой валидации"
            ],
            correctIndex: 0,
            explanation: "По умолчанию драйвер `json-file` не ротирует и не ограничивает размер лог-файлов."
          }
        ]
      }
    ]
  },

  // =========================================================================
  // MODULE 09: CI/CD: автоматическая доставка (16 items)
  // =========================================================================
  {
    id: "m09",
    num: "09",
    title: "CI/CD: автоматическая доставка",
    interviewTopic: "CI/CD",
    lessons: [
      // 09.01 [theory]
      {
        id: "m09-l01-cicd-principles",
        kind: "theory",
        category: "CI/CD · Теория",
        title: "Принципы CI/CD",
        durationMin: 13,
        videos: [
          { title: "CI/CD ЗА 13 МИНУТ", url: "https://www.youtube.com/watch?v=OpOqz8NAKDo" }
        ],
        steps: [
          {
            title: "Зачем автоматизировать доставку кода",
            estMin: 3,
            blocks: [
              {
                type: "paragraph",
                text: "Когда релиз делают вручную (зайти по SSH, сделать `git pull`, перезапустить сервис), каждый выпуск превращается в стресс: люди устают, путают окна терминала, забывают прогнать тесты или применить миграцию БД. **CI/CD** переносит всю рутину в воспроизводимый автоматический конвейер (pipeline), который срабатывает на каждый коммит."
              },
              {
                type: "case",
                title: "Из практики: забытая миграция при ручном деплое по SSH",
                text: "В пятницу разработчик вручную обновил код на двух из трёх серверов, а про третий и про миграцию схемы БД забыл. Часть пользователей начала получать ошибки 500, а команда 40 минут пыталась понять, почему один узел ведёт себя иначе. После внедрения CI/CD каждый релиз проходит строго одинаковые шаги за 3 минуты без ручных действий."
              }
            ]
          },
          {
            title: "CI vs Continuous Delivery vs Continuous Deployment",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "Под аббревиатурой CI/CD скрываются три последовательных уровня зрелости процессов:"
              },
              {
                type: "visual-files",
                title: "Три ступени автоматизации доставки",
                variant: "mint",
                rows: [
                  { name: "CI — Continuous Integration", note: "Каждый push/MR автоматически запускает линтер, сборку и автотесты", status: "good" },
                  { name: "CD — Continuous Delivery", note: "Артефакт готов к релизу всегда; выкатка на прод по кнопке (manual gate)", status: "good" },
                  { name: "CD — Continuous Deployment", note: "Любой коммит, прошедший тесты, сам выкатывается в прод без человека", status: "" }
                ]
              },
              {
                type: "callout",
                variant: "mint",
                title: "Что выбирают в реальных компаниях?",
                text: "90% команд используют **Continuous Delivery**: автодеплой на `staging` после мержа в `main` и осознанный клик «Deploy to Prod» (`when: manual`), когда готовы продукт и поддержка."
              }
            ]
          },
          {
            title: "Четыре золотых правила зрелого конвейера",
            estMin: 3,
            blocks: [
              {
                type: "list",
                items: [
                  "**Build Once, Deploy Everywhere** — образ собирается ровно один раз с фиксированным тегом (`$CI_COMMIT_SHORT_SHA`) и без пересборки едет на dev → staging → prod (меняются только конфиги и переменные).",
                  "**Fail Fast** — самые быстрые проверки (линтер, синтаксис, юнит-тесты) стоят первыми, чтобы разработчик узнал об ошибке за 30 секунд, а не через 15 минут.",
                  "**Идемпотентность** — повторный запуск джобы деплоя на ту же версию не ломает окружение.",
                  "**Пайплайн как код** — описание конвейера лежит в том же Git-репозитории (`.gitlab-ci.yml`) и проходит код-ревью."
                ]
              }
            ]
          },
          {
            title: "Словарик CI/CD",
            estMin: 3,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "Pipeline (конвейер)", desc: "Последовательность автоматических стадий от коммита до выкатки." },
                  { term: "Build Once", desc: "Принцип однократной сборки неизменяемого артефакта для всех окружений." },
                  { term: "Quality Gate", desc: "Автоматическая проверка (тесты, Trivy, покрытие), блокирующая дальнейший релиз при провале." },
                  { term: "Rollback", desc: "Быстрый возврат продакшна на предыдущую проверенную версию артефакта." }
                ]
              }
            ]
          }
        ]
      },

      // 09.02 [theory]
      {
        id: "m09-l02-gitlab-ci-basics",
        kind: "theory",
        category: "CI/CD · Теория",
        title: "GitLab CI: сервер, раннеры и первый конвейер",
        durationMin: 15,
        videos: [
          { title: "Что такое деплой?", url: "https://www.youtube.com/watch?v=n5Yk-9hZgXw" }
        ],
        steps: [
          {
            title: "Как работают GitLab и GitLab Runner",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "Сам сервер GitLab **не запускает** ваши тесты и сборки — он хранит код, парсит `.gitlab-ci.yml` и раздаёт задания в очередь. Реальную работу выполняют отдельные агенты — **GitLab Runners**, установленные на сборочных серверах или в Kubernetes."
              },
              {
                type: "visual-files",
                title: "Архитектура выполнения джобы",
                variant: "mint",
                rows: [
                  { name: "1. git push в GitLab", note: "GitLab читает .gitlab-ci.yml и создаёт Pipeline со списком Jobs", status: "" },
                  { name: "2. GitLab Runner (polling API)", note: "Забирает свободную джобу по подходящим tags (например, docker)", status: "good" },
                  { name: "3. Docker Executor", note: "Поднимает чистый контейнер из указанного image:, клонирует репо и выполняет script:", status: "good" },
                  { name: "4. Результат + логи", note: "Стримит вывод в веб-интерфейс GitLab и удаляет временный контейнер", status: "" }
                ]
              }
            ]
          },
          {
            title: "Почему Docker Executor лучше Shell Executor",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "В режиме **Shell Executor** команды бегут прямо на хосте раннера: если одному проекту нужен Python 3.9, а другому Python 3.12, они начинают конфликтовать и мусорить файлами друг друга. **Docker Executor** запускает каждую джобу в свежем изолированном контейнере с нужным образом (`image: python:3.12-alpine`, `image: node:20-alpine`)."
              },
              {
                type: "callout",
                variant: "mint",
                title: "Чистота среды",
                text: "После окончания джобы контейнер уничтожается — никакой «магии локального состояния» на сервере сборки не накапливается."
              }
            ]
          },
          {
            title: "Анатомия первого `.gitlab-ci.yml`",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "Минимальный рабочий конвейер состоит из списка стадий (`stages:`) и джоб (именованных блоков верхнего уровня). Все джобы внутри одной стадии идут **параллельно**, а следующая стадия стартует только если предыдущая завершилась успешно (код возврата `0`)."
              },
              {
                type: "code",
                lang: "yaml",
                runnable: false,
                code: "image: python:3.12-alpine\n\nstages:\n  - lint\n  - test\n\nflake8_check:\n  stage: lint\n  script:\n    - pip install flake8\n    - flake8 src/\n\nunit_tests:\n  stage: test\n  script:\n    - pip install -r requirements.txt\n    - pytest -q"
              },
              {
                type: "list",
                items: [
                  "`stages:` — строгий порядок этапов конвейера;",
                  "`image:` — Docker-образ, внутри которого запустятся команды;",
                  "`before_script:` — подготовительные шаги перед `script:` (например, установка утилиты или логин);",
                  "`rules:` — гибкие условия запуска джобы (только для MR, только в `main`, или при изменении папки `backend/`)."
                ]
              }
            ]
          },
          {
            title: "Словарик GitLab CI",
            estMin: 3,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "GitLab Runner", desc: "Агент-исполнитель, получающий задания от GitLab по HTTPS и запускающий их в выбранном Executor." },
                  { term: "Executor", desc: "Среда выполнения джоб раннера: `docker`, `kubernetes`, `shell`." },
                  { term: "Stage", desc: "Логический этап пайплайна (`lint`, `test`, `build`, `deploy`), объединяющий параллельные джобы." },
                  { term: "Job", desc: "Атомарная задача с `stage`, `image` и списком команд `script`." }
                ]
              }
            ]
          }
        ]
      },

      // 09.03 [practice]
      {
        id: "m09-l03-practice-first-pipeline",
        kind: "practice",
        category: "Практика · CI/CD",
        title: "Практика: первый конвейер",
        durationMin: 8,
        lab: {
          goal: "Создать `.gitlab-ci.yml` с образом `python:3.12-alpine`, стадиями `lint` и `test` и двумя джобами, закоммитить и отправить в GitLab (`git push`).",
          briefing: "В репозитории `/home/devops/hello-ci` лежит Python-сервис `app.py` и тесты `test_app.py`, но CI ещё не настроен.\n\n1. Создайте `.gitlab-ci.yml`:\n   - Укажите `image: python:3.12-alpine`.\n   - Опишите `stages:` со стадиями `lint` и `test`.\n   - Добавьте джобу линтинга (в `stage: lint`) и джобу тестов (в `stage: test`) с секциями `script:`.\n2. Добавьте `.gitlab-ci.yml` в Git (`git add`), сделайте коммит и выполните `git push`.",
          hints: [
            "Можно создать файл через `nano .gitlab-ci.yml` или `echo '...' > .gitlab-ci.yml`.",
            "Проверьте, что в файле есть `image:`, `stages:`, `stage: lint`, `stage: test` и `script:`.",
            "Зафиксируйте изменения: `git add .gitlab-ci.yml`, `git commit -m \"add ci\"`, `git push`."
          ],
          solution: "echo 'image: python:3.12-alpine\\n\\nstages:\\n  - lint\\n  - test\\n\\nflake8_lint:\\n  stage: lint\\n  script:\\n    - flake8 .\\n\\npytest_unit:\\n  stage: test\\n  script:\\n    - pytest -q' > .gitlab-ci.yml\ngit add .gitlab-ci.yml\ngit commit -m \"ci: add lint and test pipeline\"\ngit push",
          envSpec: {
            initialCwd: "/home/devops/hello-ci",
            git: {
              initialized: true,
              repoRoot: "/home/devops/hello-ci",
              branch: "main",
              branches: ["main"],
              staged: [],
              commits: [{ hash: "b102f4a", branch: "main", message: "init app", files: [] }],
              stashes: [],
              remotes: { origin: "git@gitlab.com:team/hello-ci.git" },
              pushed: false,
              conflicts: []
            },
            initialFiles: {
              "/home/devops/hello-ci/app.py": "def add(a, b):\n    return a + b",
              "/home/devops/hello-ci/test_app.py": "from app import add\ndef test_add():\n    assert add(2, 2) == 4"
            }
          },
          checks: [
            {
              label: "Создан .gitlab-ci.yml с image: и стадиями lint и test",
              check: (e) => {
                const c = e.files["/home/devops/hello-ci/.gitlab-ci.yml"] || "";
                return c.includes("image:") && c.includes("stages:") && c.includes("lint") && c.includes("test");
              }
            },
            {
              label: "Описаны джобы для stage: lint и stage: test с командами script:",
              check: (e) => {
                const c = e.files["/home/devops/hello-ci/.gitlab-ci.yml"] || "";
                return c.includes("stage: lint") && c.includes("stage: test") && (c.match(/script:/g) || []).length >= 2;
              }
            },
            {
              label: "Изменения закоммичены и отправлены через git push",
              check: (e) => e.git.commits.length >= 2 && e.git.pushed
            }
          ]
        }
      },

      // 09.04 [theory]
      {
        id: "m09-l04-stages-cache-artifacts",
        kind: "theory",
        category: "CI/CD · Теория",
        title: "Стадии конвейера: lint, test, build, deploy, кеш и артефакты",
        durationMin: 15,
        steps: [
          {
            title: "Полный путь коммита по стадиям",
            estMin: 3,
            blocks: [
              {
                type: "paragraph",
                text: "Поскольку каждая джоба в Docker Executor запускается в **новом чистом контейнере**, файлы, созданные на стадии `build`, не появляются сами собой на стадии `deploy`. Для скорости и передачи файлов в GitLab CI есть два принципиально разных механизма — **cache** и **artifacts**."
              },
              {
                type: "visual-files",
                title: "Классическая структура стадий",
                variant: "mint",
                rows: [
                  { name: "1. lint", note: "Проверка стиля кода, Dockerfile и YAML (~20 сек)", status: "" },
                  { name: "2. test", note: "Юнит- и интеграционные тесты; обязателен строгий fail (без allow_failure!)", status: "good" },
                  { name: "3. build", note: "Сборка бинарника / статики (artifacts) или Docker-образа", status: "" },
                  { name: "4. deploy", note: "Выкатка собранного артефакта на staging и prod", status: "good" }
                ]
              }
            ]
          },
          {
            title: "Cache vs Artifacts: главная ошибка начинающих",
            estMin: 5,
            blocks: [
              {
                type: "visual-files",
                title: "Кэш или Артефакты — что выбрать?",
                variant: "warn",
                rows: [
                  { name: "cache:", note: "Ускорение скачивания зависимостей (.npm/, .cache/pip) между запусками; НЕ гарантирует сохранность!", status: "" },
                  { name: "artifacts:", note: "Гарантированная передача результата сборки (dist/, binary, junit.xml) на следующую стадию", status: "good" }
                ]
              },
              {
                type: "case",
                title: "Из практики: в продакшн уехал пустой сайт из-за передачи `dist/` через cache",
                text: "Разработчик положил собранный фронтенд `dist/` в `cache:` вместо `artifacts:`. Пока все джобы попадали на один раннер, всё работало. Когда добавили второй раннер без общего S3-кэша, джоба `deploy` не нашла кэш и выкатила на продакшн пустую директорию. Правило железное: зависимости — в `cache`, результаты сборки — строго в `artifacts`."
              }
            ]
          },
          {
            title: "Умный `cache.key`, `expire_in` и ускорение через `needs`",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "Чтобы кэш не устаревал и не раздувал диск, привязывайте `cache.key.files` к lock-файлу (`package-lock.json`, `poetry.lock`), а артефактам всегда задавайте срок жизни `expire_in: 1 day` (или `1 week`), иначе хранилище GitLab быстро переполнится."
              },
              {
                type: "code",
                lang: "yaml",
                runnable: false,
                code: "cache:\n  key:\n    files:\n      - package-lock.json\n  paths:\n    - .npm/\n\nbuild_frontend:\n  stage: build\n  script:\n    - npm ci --cache .npm\n    - npm run build\n  artifacts:\n    paths:\n      - dist/\n    expire_in: 1 day\n\ndeploy_staging:\n  stage: deploy\n  needs: [\"build_frontend\"]\n  script:\n    - rsync -av dist/ deploy@stage:/var/www/app/"
              },
              {
                type: "callout",
                variant: "warn",
                title: "Ловушка `allow_failure: true`",
                text: "Если повесить `allow_failure: true` на джобу тестов, пайплайн станет «зелёным с предупреждением» даже при сломанной бизнес-логике, и баг спокойно уедет в прод. Этот флаг допустим только для экспериментальных линтеров, но никогда — для критических тестов."
              }
            ]
          },
          {
            title: "Словарик стадий и артефактов",
            estMin: 3,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "Artifacts", desc: "Файлы, гарантированно сохраняемые в GitLab после джобы и скачиваемые последующими стадиями." },
                  { term: "Cache", desc: "Best-effort хранилище пакетов зависимостей для ускорения повторных прогонов." },
                  { term: "expire_in", desc: "Срок автоматического удаления артефактов (экономит дисковое пространство GitLab)." },
                  { term: "needs (DAG)", desc: "Запуск джобы сразу после завершения конкретной нужной джобы, не дожидаясь окончания всей стадии." }
                ]
              }
            ]
          }
        ]
      },

      // 09.05 [practice]
      {
        id: "m09-l05-practice-slow-lying-pipeline",
        kind: "practice",
        category: "Практика · CI/CD",
        title: "Практика: конвейер идёт 14 минут и врёт",
        durationMin: 9,
        lab: {
          goal: "Починить `.gitlab-ci.yml`: убрать `allow_failure: true` из тестов, добавить `cache:` с ключом по `package-lock.json` и передать `dist/` через `artifacts:` с `expire_in:`.",
          briefing: "В `/home/devops/web-shop/.gitlab-ci.yml` накопились три болезненные проблемы:\n- Джоба `unit_tests` содержит `allow_failure: true` — конвейер «врёт», пропуская сломанные тесты!\n- Нет кэширования зависимостей (`cache:`) — каждый прогон качает пакеты с нуля 14 минут.\n- Джоба `build_app` не сохраняет `dist/` в `artifacts:` — `deploy_stage` не получает сборку.\n\n1. Изучите `.gitlab-ci.yml` (`cat .gitlab-ci.yml`).\n2. Уберите `allow_failure: true`, добавьте блок `cache:` (с `key:` и `paths:`) и блок `artifacts:` в `build_app` (с `dist/` и `expire_in:`).\n3. Закоммитьте и отправьте правки (`git push`).",
          hints: [
            "Проверьте текущий конфиг: `cat .gitlab-ci.yml`.",
            "Перезапишите `.gitlab-ci.yml` через `nano .gitlab-ci.yml` или `echo '...' > .gitlab-ci.yml`, убрав `allow_failure: true` и добавив `cache:` + `artifacts:`.",
            "Не забудьте `git add .gitlab-ci.yml`, `git commit -m \"...\"` и `git push`."
          ],
          solution: "echo 'image: node:20-alpine\\n\\nstages:\\n  - test\\n  - build\\n  - deploy\\n\\ncache:\\n  key:\\n    files:\\n      - package-lock.json\\n  paths:\\n    - .npm/\\n\\nunit_tests:\\n  stage: test\\n  script:\\n    - npm ci --cache .npm\\n    - npm test\\n\\nbuild_app:\\n  stage: build\\n  script:\\n    - npm run build\\n  artifacts:\\n    paths:\\n      - dist/\\n    expire_in: 1 day\\n\\ndeploy_stage:\\n  stage: deploy\\n  script:\\n    - ./deploy.sh dist/' > .gitlab-ci.yml\ngit add .gitlab-ci.yml\ngit commit -m \"ci: enforce tests, add cache and build artifacts\"\ngit push",
          envSpec: {
            initialCwd: "/home/devops/web-shop",
            git: {
              initialized: true,
              repoRoot: "/home/devops/web-shop",
              branch: "main",
              branches: ["main"],
              staged: [],
              commits: [{ hash: "c91d2e3", branch: "main", message: "initial slow ci", files: [] }],
              stashes: [],
              remotes: { origin: "git@gitlab.com:team/web-shop.git" },
              pushed: false,
              conflicts: []
            },
            initialFiles: {
              "/home/devops/web-shop/.gitlab-ci.yml": "image: node:20-alpine\n\nstages:\n  - test\n  - build\n  - deploy\n\nunit_tests:\n  stage: test\n  allow_failure: true\n  script:\n    - npm install\n    - npm test\n\nbuild_app:\n  stage: build\n  script:\n    - npm run build\n\ndeploy_stage:\n  stage: deploy\n  script:\n    - ./deploy.sh dist/"
            }
          },
          checks: [
            {
              label: "Удалён allow_failure: true — падение тестов честно останавливает пайплайн",
              check: (e) => !(e.files["/home/devops/web-shop/.gitlab-ci.yml"] || "").includes("allow_failure")
            },
            {
              label: "Добавлено кэширование зависимостей (cache: с key: и paths:)",
              check: (e) => {
                const c = e.files["/home/devops/web-shop/.gitlab-ci.yml"] || "";
                return c.includes("cache:") && c.includes("key:") && c.includes("paths:");
              }
            },
            {
              label: "Сборка dist/ передаётся через artifacts: с expire_in:, выполнен git push",
              check: (e) => {
                const c = e.files["/home/devops/web-shop/.gitlab-ci.yml"] || "";
                return c.includes("artifacts:") && c.includes("dist/") && c.includes("expire_in:") && e.git.commits.length >= 2 && e.git.pushed;
              }
            }
          ]
        }
      },

      // 09.06 [theory]
      {
        id: "m09-l06-clean-pipeline-include-extends",
        kind: "theory",
        category: "CI/CD · Теория",
        title: "Чистый конвейер: include и extends",
        durationMin: 14,
        steps: [
          {
            title: "Почему копипаста в `.gitlab-ci.yml` разрушает поддержку",
            estMin: 3,
            blocks: [
              {
                type: "paragraph",
                text: "Когда в проекте 3 окружения (`dev`, `stage`, `prod`) или 10 микросервисов, наивный `.gitlab-ci.yml` быстро разрастается до 600 строк с почти одинаковыми джобами. Любое обновление версии базового образа или флага деплоя приходится править вручную в десятке мест."
              },
              {
                type: "case",
                title: "Из практики: забыли обновить образ в 1 из 6 джоб деплоя",
                text: "Команда обновила версию `kubectl` в джобах `deploy_dev` и `deploy_stage`, но пропустила `deploy_prod` в самом низу 500-строчного файла. Во время ночного релиза продакшн-джоба упала из-за несовместимого флага. Вынесение общей базы в `.deploy_template` полностью исключает рассинхронизацию окружений."
              }
            ]
          },
          {
            title: "Скрытые шаблоны `.base` и наследование через `extends:`",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "Джоба, чьё имя начинается с точки (например, `.deploy_base:`), **не запускается сама по себе** — GitLab воспринимает её как шаблон. Реальные джобы наследуют все её поля через `extends:` и переопределяют только то, что отличается (окружение, скрипт, `when: manual`)."
              },
              {
                type: "code",
                lang: "yaml",
                runnable: false,
                code: ".deploy_base:\n  stage: deploy\n  image: alpine:3.20\n  before_script:\n    - apk add --no-cache openssh-client\n\ndeploy_stage:\n  extends: .deploy_base\n  environment:\n    name: staging\n  script:\n    - ./scripts/deploy.sh stage\n\ndeploy_prod:\n  extends: .deploy_base\n  environment:\n    name: production\n  when: manual\n  script:\n    - ./scripts/deploy.sh prod"
              },
              {
                type: "callout",
                variant: "mint",
                title: "Почему `extends:` лучше YAML-якорей (`&` / `*`)?",
                text: "YAML-якоря работают только внутри одного файла и поверхностно заменяют вложенные словари. Ключевое слово `extends:` выполняет глубокое слияние (deep merge) и умеет наследовать шаблоны из внешних файлов, подключённых через `include:`."
              }
            ]
          },
          {
            title: "Модульность через `include:`",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "Ключевое слово `include:` позволяет разбить монолитный файл на аккуратные модули внутри `.gitlab/ci/` или переиспользовать централизованные CI-шаблоны из отдельного инфраструктурного репозитория всей компании."
              },
              {
                type: "visual-files",
                title: "Виды подключения через include:",
                variant: "mint",
                rows: [
                  { name: "include: local: .gitlab/ci/lint.yml", note: "Подключает файл из того же репозитория", status: "good" },
                  { name: "include: project: infra/ci-templates", note: "Единые шаблоны безопасности и сборки для всех 50 сервисов компании", status: "good" },
                  { name: "include: template: Security/SAST.gitlab-ci.yml", note: "Готовые официальные шаблоны, встроенные в GitLab", status: "" }
                ]
              },
              {
                type: "code",
                lang: "yaml",
                runnable: false,
                code: "include:\n  - local: .gitlab/ci/lint.yml\n  - project: 'platform/ci-templates'\n    ref: 'v2.4.0'\n    file: '/templates/docker-kaniko.yml'"
              }
            ]
          },
          {
            title: "Словарик DRY-пайплайнов",
            estMin: 3,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "Hidden job (.name)", desc: "Скрытый блок-шаблон в `.gitlab-ci.yml`, используемый для наследования через `extends`." },
                  { term: "extends", desc: "Механизм глубокого слияния настроек джобы с одним или несколькими шаблонами." },
                  { term: "include", desc: "Импорт внешних YAML-фрагментов (локальных, из другого проекта GitLab или встроенных шаблонов)." },
                  { term: "ref: v2.4.0", desc: "Фиксация тега версии при `include: project`, чтобы правка в общем репо не сломала чужие пайплайны." }
                ]
              }
            ]
          }
        ]
      },

      // 09.07 [practice]
      {
        id: "m09-l07-practice-three-copies",
        kind: "practice",
        category: "Практика · CI/CD",
        title: "Практика: три копии одного job",
        durationMin: 9,
        lab: {
          goal: "Вынести линтинг в `.gitlab/ci/lint.yml` через `include:`, объединить 3 дублирующиеся джобы деплоя через шаблон `.deploy_base` и `extends:`, закоммитить и запушить.",
          briefing: "В `/home/devops/monorepo/.gitlab-ci.yml` джобы `deploy_dev`, `deploy_stage` и `deploy_prod` трижды копируют один и тот же `image`, `stage` и `before_script`.\n\n1. Создайте файл `.gitlab/ci/lint.yml` с джобой `lint_code` (в `stage: lint`).\n2. В `.gitlab-ci.yml` подключите его через `include: - local: .gitlab/ci/lint.yml`.\n3. Вынесите общую часть деплоя в скрытый шаблон `.deploy_base:` и переведите `deploy_dev`, `deploy_stage` и `deploy_prod` на `extends: .deploy_base`.\n4. Закоммитьте все файлы (`git add .`) и выполните `git push`.",
          hints: [
            "Создайте каталог и файл: `mkdir -p .gitlab/ci` и `echo 'lint_code:\\n  stage: lint\\n  image: alpine:3.20\\n  script:\\n    - echo \"lint ok\"' > .gitlab/ci/lint.yml`.",
            "В `.gitlab-ci.yml` добавьте `include:`, `.deploy_base:` и трижды `extends: .deploy_base`.",
            "Зафиксируйте изменения: `git add .`, `git commit -m \"refactor ci\"`, `git push`."
          ],
          solution: "mkdir -p .gitlab/ci\necho 'lint_code:\\n  stage: lint\\n  image: alpine:3.20\\n  script:\\n    - echo \"lint ok\"' > .gitlab/ci/lint.yml\necho 'include:\\n  - local: .gitlab/ci/lint.yml\\n\\nstages:\\n  - lint\\n  - deploy\\n\\n.deploy_base:\\n  stage: deploy\\n  image: alpine:3.20\\n  before_script:\\n    - apk add --no-cache openssh-client\\n\\ndeploy_dev:\\n  extends: .deploy_base\\n  script:\\n    - ./deploy.sh dev\\n\\ndeploy_stage:\\n  extends: .deploy_base\\n  script:\\n    - ./deploy.sh stage\\n\\ndeploy_prod:\\n  extends: .deploy_base\\n  when: manual\\n  script:\\n    - ./deploy.sh prod' > .gitlab-ci.yml\ngit add .\ngit commit -m \"ci: deduplicate deploy jobs with extends and include\"\ngit push",
          envSpec: {
            initialCwd: "/home/devops/monorepo",
            git: {
              initialized: true,
              repoRoot: "/home/devops/monorepo",
              branch: "main",
              branches: ["main"],
              staged: [],
              commits: [{ hash: "d45e6f7", branch: "main", message: "init duplicated ci", files: [] }],
              stashes: [],
              remotes: { origin: "git@gitlab.com:team/monorepo.git" },
              pushed: false,
              conflicts: []
            },
            initialFiles: {
              "/home/devops/monorepo/.gitlab-ci.yml": "stages:\n  - deploy\n\ndeploy_dev:\n  stage: deploy\n  image: alpine:3.20\n  before_script:\n    - apk add --no-cache openssh-client\n  script:\n    - ./deploy.sh dev\n\ndeploy_stage:\n  stage: deploy\n  image: alpine:3.20\n  before_script:\n    - apk add --no-cache openssh-client\n  script:\n    - ./deploy.sh stage\n\ndeploy_prod:\n  stage: deploy\n  image: alpine:3.20\n  before_script:\n    - apk add --no-cache openssh-client\n  script:\n    - ./deploy.sh prod"
            }
          },
          checks: [
            {
              label: "Создан .gitlab/ci/lint.yml и подключён через include: в .gitlab-ci.yml",
              check: (e) => {
                const lintExists = "/home/devops/monorepo/.gitlab/ci/lint.yml" in e.files;
                const ci = e.files["/home/devops/monorepo/.gitlab-ci.yml"] || "";
                return lintExists && ci.includes("include:") && ci.includes(".gitlab/ci/lint.yml");
              }
            },
            {
              label: "Вынесен скрытый шаблон и все 3 джобы деплоя используют extends:",
              check: (e) => {
                const ci = e.files["/home/devops/monorepo/.gitlab-ci.yml"] || "";
                return /^\.[a-zA-Z0-9_-]+:/m.test(ci) && (ci.match(/extends:/g) || []).length >= 3;
              }
            },
            {
              label: "Изменения закоммичены и отправлены через git push",
              check: (e) => e.git.commits.length >= 2 && e.git.pushed
            }
          ]
        }
      },

      // 09.08 [theory]
      {
        id: "m09-l08-variables-secrets-envs",
        kind: "theory",
        category: "CI/CD · Теория",
        title: "Переменные, секреты и окружения",
        durationMin: 15,
        steps: [
          {
            title: "Предопределённые переменные и иерархия GitLab CI",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "В каждой джобе GitLab автоматически прокидывает десятки служебных переменных окружения. Их используют для тегирования образов, выбора окружения и авторизации в Registry без хардкода адресов и паролей."
              },
              {
                type: "visual-files",
                title: "Самые полезные встроенные переменные GitLab",
                variant: "mint",
                rows: [
                  { name: "$CI_COMMIT_SHORT_SHA", note: "8 символов хэша коммита — идеальный неизменяемый тег Docker-образа", status: "good" },
                  { name: "$CI_REGISTRY_IMAGE", note: "Полный путь к встроенному Container Registry этого проекта", status: "good" },
                  { name: "$CI_COMMIT_BRANCH", note: "Имя текущей ветки (например, main или feature/pay)", status: "" },
                  { name: "$CI_ENVIRONMENT_NAME", note: "Имя окружения из блока environment: (staging, production)", status: "" }
                ]
              }
            ]
          },
          {
            title: "Хранение секретов: Masked, Protected, File и Vault",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "Пароли БД, API-токены и SSH-ключи **никогда** не хранятся в `.gitlab-ci.yml`. Их заводят в `Settings → CI/CD → Variables` (либо подтягивают динамически из **HashiCorp Vault** по краткоживущему OIDC-токену `id_tokens:`). В GitLab критически важны три флага:"
              },
              {
                type: "visual-files",
                title: "Три защитных флага для секретных переменных",
                variant: "warn",
                rows: [
                  { name: "Protected", note: "Доступна ТОЛЬКО на защищённых ветках (main) и тегах — не видна из MR стажёра", status: "good" },
                  { name: "Masked", note: "Автоматически заменяет значение на [MASKED] при случайном выводе в лог", status: "good" },
                  { name: "Type: File", note: "Сохраняет значение во временный файл и передаёт путь (удобно для SSH-ключей и kubeconfig)", status: "good" }
                ]
              },
              {
                type: "callout",
                variant: "warn",
                title: "Ограничение Masked",
                text: "GitLab маскирует только однострочные значения без пробелов, поэтому многострочный приватный SSH-ключ часто кладут как переменную типа `File` или кодируют в Base64, и никогда не печатают в лог командой `env` / `set -x`."
              }
            ]
          },
          {
            title: "Окружения (`environment:`) и утечка через Merge Request",
            estMin: 4,
            blocks: [
              {
                type: "case",
                title: "Из практики: команда `env` в фича-ветке слила ключи продакшна",
                text: "Переменные продакшна `PROD_DB_PASS` и `STRIPE_SECRET` создали в GitLab без галочки **Protected**. Новый разработчик открыл ветку `debug/ci` и для отладки дописал в `script:` строчку `env | base64` — обойдя даже маскировку! Весь продакшн пришлось срочно переводить на новые ключи. Всегда ставьте **Protected** и привязывайте секрет к `Environment scope: production`."
              }
            ]
          },
          {
            title: "Словарик секретов и окружений",
            estMin: 3,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "Protected variable", desc: "Переменная CI, которая передаётся только в пайплайны защищённых веток и релизных тегов." },
                  { term: "Masked variable", desc: "Переменная, скрываемая в консоли логов джобы как `[MASKED]`." },
                  { term: "Environment scope", desc: "Привязка переменной к конкретному окружению (`staging` vs `production`)." },
                  { term: "HashiCorp Vault + OIDC", desc: "Выдача временных секретов раннеру на время одной джобы без хранения постоянных паролей в GitLab." }
                ]
              }
            ]
          }
        ]
      },

      // 09.09 [practice]
      {
        id: "m09-l09-practice-password-in-repo",
        kind: "practice",
        category: "Практика · CI/CD",
        title: "Практика: пароль в репозитории",
        durationMin: 8,
        lab: {
          goal: "Удалить захардкоженные секреты и команду `env` из `.gitlab-ci.yml`, перевести скрипт на переменные `$DB_PASSWORD` и `$API_TOKEN`, задать `environment: production` и правило запуска только для `main`.",
          briefing: "Аудит безопасности заблокировал репозиторий `/home/devops/payments-ci` — в `.gitlab-ci.yml` попали открытые пароли и отладочный вывод всех переменных окружения:\n\n1. Посмотрите `.gitlab-ci.yml` (`cat .gitlab-ci.yml`).\n2. Удалите значения `SuperSecret2026` и `tok_live_99812` и уберите команду `env` из `script:`.\n3. Передайте в `./migrate.sh` ссылки на CI-переменные `$DB_PASSWORD` и `$API_TOKEN`.\n4. Добавьте `environment:` с `name: production` и ограничьте запуск веткой `main` (`rules:` или `only:`).\n5. Закоммитьте и запушите исправления.",
          hints: [
            "Проверьте файл: `cat .gitlab-ci.yml`.",
            "Убедитесь, что в файле нет строк `SuperSecret2026`, `tok_live_99812` и отдельной команды `- env`.",
            "Добавьте `environment: name: production`, правило для `main`, затем `git add .gitlab-ci.yml`, `git commit -m \"fix secrets\"`, `git push`."
          ],
          solution: "echo 'stages:\\n  - deploy\\n\\ndeploy_payments:\\n  stage: deploy\\n  image: alpine:3.20\\n  environment:\\n    name: production\\n  rules:\\n    - if: $CI_COMMIT_BRANCH == \"main\"\\n  script:\\n    - ./migrate.sh \"$DB_PASSWORD\" \"$API_TOKEN\"' > .gitlab-ci.yml\ngit add .gitlab-ci.yml\ngit commit -m \"security: remove hardcoded secrets and env dump\"\ngit push",
          envSpec: {
            initialCwd: "/home/devops/payments-ci",
            git: {
              initialized: true,
              repoRoot: "/home/devops/payments-ci",
              branch: "main",
              branches: ["main"],
              staged: [],
              commits: [{ hash: "e77a1b2", branch: "main", message: "add deploy", files: [] }],
              stashes: [],
              remotes: { origin: "git@gitlab.com:team/payments-ci.git" },
              pushed: false,
              conflicts: []
            },
            initialFiles: {
              "/home/devops/payments-ci/.gitlab-ci.yml": "stages:\n  - deploy\n\nvariables:\n  DB_PASSWORD: \"SuperSecret2026\"\n  API_TOKEN: \"tok_live_99812\"\n\ndeploy_payments:\n  stage: deploy\n  image: alpine:3.20\n  script:\n    - env\n    - ./migrate.sh \"$DB_PASSWORD\" \"$API_TOKEN\""
            }
          },
          checks: [
            {
              label: "Удалены открытые секреты (SuperSecret2026, tok_live_99812) и вывод env",
              check: (e) => {
                const c = e.files["/home/devops/payments-ci/.gitlab-ci.yml"] || "";
                return !c.includes("SuperSecret2026") && !c.includes("tok_live_99812") && !/^\s*-\s*env\s*$/m.test(c);
              }
            },
            {
              label: "Используются переменные $DB_PASSWORD и $API_TOKEN и окружение production",
              check: (e) => {
                const c = e.files["/home/devops/payments-ci/.gitlab-ci.yml"] || "";
                return c.includes("$DB_PASSWORD") && c.includes("$API_TOKEN") && c.includes("environment:") && c.includes("production");
              }
            },
            {
              label: "Запуск ограничен веткой main, правки закоммичены и отправлены (git push)",
              check: (e) => {
                const c = e.files["/home/devops/payments-ci/.gitlab-ci.yml"] || "";
                return (c.includes("rules:") || c.includes("only:")) && c.includes("main") && e.git.commits.length >= 2 && e.git.pushed;
              }
            }
          ]
        }
      },

      // 09.10 [practice — Mission]
      {
        id: "m09-l10-mission-red-pipeline",
        kind: "practice",
        category: "Миссия · CI/CD",
        title: "Миссия: пайплайн красный",
        durationMin: 9,
        lab: {
          goal: "Найти в `pipeline.log` три причины красного пайплайна, исправить все три в `.gitlab-ci.yml`, закоммитить и выполнить `git push`.",
          briefing: "После утреннего коммита пайплайн в `/home/devops/checkout-ci` стал красным и заблокировал релиз.\n\n1. Прочитайте журнал ошибок `cat pipeline.log` и посмотрите `.gitlab-ci.yml`.\n2. Исправьте все 3 найденные ошибки в `.gitlab-ci.yml`:\n   - опечатку в имени стадии;\n   - неверный базовый образ в джобе тестов;\n   - отсутствие передачи артефакта из сборки.\n3. Закоммитьте исправленный `.gitlab-ci.yml` и отправьте через `git push`.",
          hints: [
            "Прочитайте лог: `cat pipeline.log` — там перечислены все 3 ошибки.",
            "Опечатка: `stage: buid` → `stage: build`; образ для `pytest`: `python:3.12-alpine`; в `build_app` добавьте блок `artifacts:` с путём `artifacts/`.",
            "Завершите `git add .gitlab-ci.yml` → `git commit -m \"fix red pipeline\"` → `git push`."
          ],
          solution: "cat pipeline.log\nsed -i 's/stage: buid/stage: build/g' .gitlab-ci.yml\nsed -i 's/image: alpine:3.20/image: python:3.12-alpine/g' .gitlab-ci.yml\necho '  artifacts:\\n    paths:\\n      - artifacts/' >> .gitlab-ci.yml\ngit add .gitlab-ci.yml\ngit commit -m \"fix: resolve stage typo, python image and build artifacts\"\ngit push",
          envSpec: {
            initialCwd: "/home/devops/checkout-ci",
            git: {
              initialized: true,
              repoRoot: "/home/devops/checkout-ci",
              branch: "main",
              branches: ["main"],
              staged: [],
              commits: [{ hash: "f901a2c", branch: "main", message: "refactor pipeline", files: [] }],
              stashes: [],
              remotes: { origin: "git@gitlab.com:team/checkout-ci.git" },
              pushed: false,
              conflicts: []
            },
            initialFiles: {
              "/home/devops/checkout-ci/pipeline.log": "[ERROR 1] YAML lint: job 'build_app' references unknown stage 'buid' (expected 'build')\n[ERROR 2] Job 'test_app': /bin/sh: pytest: not found (wrong image alpine:3.20, needs python:3.12-alpine)\n[ERROR 3] Job 'deploy_staging': artifacts/app.tar.gz: No such file or directory (missing artifacts block in build_app)",
              "/home/devops/checkout-ci/.gitlab-ci.yml": "stages:\n  - test\n  - build\n  - deploy\n\ntest_app:\n  stage: test\n  image: alpine:3.20\n  script:\n    - pytest -q\n\ndeploy_staging:\n  stage: deploy\n  image: alpine:3.20\n  script:\n    - ./deploy.sh artifacts/app.tar.gz\n\nbuild_app:\n  stage: buid\n  image: python:3.12-alpine\n  script:\n    - mkdir -p artifacts\n    - tar -czf artifacts/app.tar.gz ."
            }
          },
          checks: [
            {
              label: "Прочитан pipeline.log и исправлена опечатка стадии (stage: build)",
              check: (e) => {
                const c = e.files["/home/devops/checkout-ci/.gitlab-ci.yml"] || "";
                return e.history.some((h) => h.includes("pipeline.log")) && !c.includes("stage: buid") && c.includes("stage: build");
              }
            },
            {
              label: "Для тестов указан Python-образ и добавлены artifacts: с путём artifacts/",
              check: (e) => {
                const c = e.files["/home/devops/checkout-ci/.gitlab-ci.yml"] || "";
                return c.includes("python:3.12-alpine") && c.includes("artifacts:") && c.includes("- artifacts/");
              }
            },
            {
              label: "Исправления закоммичены и запушены (git push)",
              check: (e) => e.git.commits.length >= 2 && e.git.pushed
            }
          ]
        }
      },

      // 09.11 [theory]
      {
        id: "m09-l11-docker-in-ci-devsecops",
        kind: "theory",
        category: "CI/CD · Теория",
        title: "Сборка Docker-образа в конвейере",
        durationMin: 16,
        videos: [
          { title: "DevSecOps — Безопасность в CI/CD", url: "https://www.youtube.com/watch?v=1KKccZdvtZY" }
        ],
        steps: [
          {
            title: "Проблема сборки Docker внутри Docker: docker.sock vs DinD",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "Если GitLab Runner сам запускает джобы внутри Docker-контейнеров, как внутри такого контейнера выполнить `docker build`? Исторически использовали два костыля — оба опасны:"
              },
              {
                type: "visual-files",
                title: "Способы сборки образов в CI/CD",
                variant: "warn",
                rows: [
                  { name: "Проброс /var/run/docker.sock", note: "Любая джоба получает фактические root-права на всей машине раннера!", status: "bad" },
                  { name: "Docker-in-Docker (dind + privileged)", note: "Требует privileged-режим контейнера — критический риск побега на хост", status: "bad" },
                  { name: "Kaniko / BuildKit (rootless)", note: "Собирает образ в userspace без демона Docker и без privileged — стандарт!", status: "good" }
                ]
              },
              {
                type: "case",
                title: "Из практики: `docker.sock` позволил прочитать секреты соседних проектов",
                text: "На общем раннере пробросили `/var/run/docker.sock`. Любой разработчик из обычного MR мог выполнить `docker run -v /:/host alpine cat /host/etc/gitlab-runner/config.toml` и забрать токены раннера. Переход на **Kaniko** полностью закрыл эту дыру."
              }
            ]
          },
          {
            title: "Безопасная сборка через Kaniko с тегом `$CI_COMMIT_SHORT_SHA`",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "**Kaniko** (и rootless **BuildKit**) распаковывает базовый образ и выполняет инструкции `Dockerfile` прямо в пространстве пользователя, после чего сразу пушит готовый образ в Registry без запуска `dockerd`."
              },
              {
                type: "code",
                lang: "yaml",
                runnable: false,
                code: "build_image:\n  stage: build\n  image:\n    name: gcr.io/kaniko-project/executor:debug\n    entrypoint: [\"\"]\n  script:\n    - /kaniko/executor\n        --context \"${CI_PROJECT_DIR}\"\n        --dockerfile \"${CI_PROJECT_DIR}/Dockerfile\"\n        --destination \"${CI_REGISTRY_IMAGE}:${CI_COMMIT_SHORT_SHA}\""
              },
              {
                type: "callout",
                variant: "mint",
                title: "Зачем `entrypoint: [\"\"]` в Kaniko?",
                text: "По умолчанию у образа `kaniko:debug` entrypoint — сам бинарник `/kaniko/executor`, а GitLab Runner пытается передать ему shell-скрипт. Пустой `entrypoint: [\"\"]` позволяет раннеру запустить `/busybox/sh` и выполнить секцию `script:`."
              }
            ]
          },
          {
            title: "DevSecOps: Shift-Left проверки безопасности в пайплайне",
            estMin: 5,
            blocks: [
              {
                type: "paragraph",
                text: "**DevSecOps** встраивает безопасность прямо в конвейер на ранних стадиях (подход *Shift-Left*), чтобы находить уязвимости за минуты до релиза, а не на аудите через полгода:"
              },
              {
                type: "visual-files",
                title: "Четыре уровня автоматической безопасности в CI",
                variant: "mint",
                rows: [
                  { name: "Secret Detection (Gitleaks)", note: "Блокирует коммит, если в коде найден API-ключ, токен или приватный SSH-ключ", status: "good" },
                  { name: "SAST (Semgrep / Bandit)", note: "Статический анализ исходного кода на SQL-инъекции и небезопасные функции", status: "" },
                  { name: "Container Scan (Trivy)", note: "Проверяет собранный Docker-образ на CVE с --exit-code 1 для CRITICAL/HIGH", status: "good" },
                  { name: "IaC Scan (Checkov / Trivy config)", note: "Находит открытые 0.0.0.0/0 и root-контейнеры в Dockerfile, Compose и K8s", status: "" }
                ]
              },
              {
                type: "code",
                lang: "bash",
                code: "trivy image nginx:1.25-alpine"
              }
            ]
          },
          {
            title: "Словарик сборки образов и DevSecOps",
            estMin: 3,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "Kaniko", desc: "Инструмент сборки и пуша Docker-образов внутри контейнера/Kubernetes без демона Docker и root-привилегий." },
                  { term: "DinD", desc: "Docker-in-Docker — запуск демона Docker внутри привилегированного контейнера." },
                  { term: "Shift-Left Security", desc: "Перенос проверок безопасности максимально близко к написанию кода и этапу CI." },
                  { term: "SAST / Secret Detection", desc: "Статический анализ кода на уязвимости и автоматический поиск утёкших секретов в коммитах." }
                ]
              }
            ]
          }
        ]
      },

      // 09.12 [practice]
      {
        id: "m09-l12-practice-ci-builds-image",
        kind: "practice",
        category: "Практика · CI/CD",
        title: "Практика: сервер собирает сам",
        durationMin: 10,
        lab: {
          goal: "Настроить `.gitlab-ci.yml` со стадиями `build` (Kaniko + `$CI_COMMIT_SHORT_SHA`) и `scan` (`trivy`), локально проверить сборку/скан/push образа `app:a1b2c3d` и запушить конфиг.",
          briefing: "В `/home/devops/docker-ci` готов `Dockerfile`, но образы до сих пор собираются вручную на ноутбуках.\n\n1. Опишите в `.gitlab-ci.yml` стадии `build` и `scan`:\n   - `build_image`: сборка через Kaniko с тегом `$CI_COMMIT_SHORT_SHA` (без `:latest`!).\n   - `scan_image`: проверка образа через `trivy image --severity CRITICAL,HIGH --exit-code 1 $CI_REGISTRY_IMAGE:$CI_COMMIT_SHORT_SHA`.\n2. Протестируйте локально шаги конвейера: `docker build -t app:a1b2c3d .`, `trivy image app:a1b2c3d`, `docker push app:a1b2c3d`.\n3. Закоммитьте `.gitlab-ci.yml` и выполните `git push`.",
          hints: [
            "В `.gitlab-ci.yml` обязательно укажите `kaniko`, `$CI_COMMIT_SHORT_SHA` и `trivy image`.",
            "Локальная проверка: `docker build -t app:a1b2c3d .` → `trivy image app:a1b2c3d` → `docker push app:a1b2c3d`.",
            "Завершите: `git add .gitlab-ci.yml` → `git commit -m \"ci build and scan\"` → `git push`."
          ],
          solution: "echo 'stages:\\n  - build\\n  - scan\\n\\nbuild_image:\\n  stage: build\\n  image:\\n    name: gcr.io/kaniko-project/executor:debug\\n    entrypoint: [\"\"]\\n  script:\\n    - /kaniko/executor --context . --dockerfile Dockerfile --destination $CI_REGISTRY_IMAGE:$CI_COMMIT_SHORT_SHA\\n\\nscan_image:\\n  stage: scan\\n  image: aquasec/trivy:0.56.2\\n  script:\\n    - trivy image --severity CRITICAL,HIGH --exit-code 1 $CI_REGISTRY_IMAGE:$CI_COMMIT_SHORT_SHA' > .gitlab-ci.yml\ndocker build -t app:a1b2c3d .\ntrivy image app:a1b2c3d\ndocker push app:a1b2c3d\ngit add .gitlab-ci.yml\ngit commit -m \"ci: add kaniko build with sha tag and trivy scan\"\ngit push",
          envSpec: {
            initialCwd: "/home/devops/docker-ci",
            git: {
              initialized: true,
              repoRoot: "/home/devops/docker-ci",
              branch: "main",
              branches: ["main"],
              staged: [],
              commits: [{ hash: "a1b2c3d", branch: "main", message: "add dockerfile", files: [] }],
              stashes: [],
              remotes: { origin: "git@gitlab.com:team/docker-ci.git" },
              pushed: false,
              conflicts: []
            },
            initialFiles: {
              "/home/devops/docker-ci/Dockerfile": "FROM alpine:3.20\nRUN adduser -D appuser\nUSER appuser\nCMD [\"sh\"]",
              "/home/devops/docker-ci/.gitlab-ci.yml": "# TODO: add build and scan stages"
            }
          },
          checks: [
            {
              label: ".gitlab-ci.yml настраивает сборку с $CI_COMMIT_SHORT_SHA (без :latest) и шаг trivy",
              check: (e) => {
                const c = e.files["/home/devops/docker-ci/.gitlab-ci.yml"] || "";
                return c.includes("$CI_COMMIT_SHORT_SHA") && !c.includes(":latest") && c.includes("trivy");
              }
            },
            {
              label: "Выполнены сборка app:a1b2c3d, сканирование trivy и docker push",
              check: (e) =>
                e.docker.images.some((i) => i.repo === "app" && i.tag === "a1b2c3d") &&
                (e.docker.scanned || []).some((s) => s.includes("app:a1b2c3d")) &&
                (e.docker.pushed || []).includes("app:a1b2c3d")
            },
            {
              label: "Конвейер закоммичен и отправлен через git push",
              check: (e) => e.git.commits.length >= 2 && e.git.pushed
            }
          ]
        }
      },

      // 09.13 [theory]
      {
        id: "m09-l13-deploy-ssh-compose-gitops",
        kind: "theory",
        category: "CI/CD · Теория",
        title: "Выкладка на сервер: SSH и Docker Compose",
        durationMin: 16,
        videos: [
          { title: "GITOPS ЗА 18 МИНУТ", url: "https://www.youtube.com/watch?v=24gKeirJ9GY" }
        ],
        steps: [
          {
            title: "Push-модель: автоматическая выкладка по SSH + Docker Compose",
            estMin: 4,
            blocks: [
              {
                type: "paragraph",
                text: "Для одного или нескольких серверов с Docker Compose самый понятный и надёжный паттерн доставки — **Push-деплой по SSH**. Раннер копирует свежий `compose.yaml` на целевой сервер, передаёт тег нового образа (`IMAGE_TAG=$CI_COMMIT_SHORT_SHA`), скачивает его (`docker compose pull`) и бесшовно обновляет контейнер (`docker compose up -d`)."
              },
              {
                type: "code",
                lang: "yaml",
                runnable: false,
                code: "deploy_prod:\n  stage: deploy\n  image: alpine:3.20\n  environment:\n    name: production\n  when: manual\n  before_script:\n    - apk add --no-cache openssh-client\n    - mkdir -p ~/.ssh && chmod 700 ~/.ssh\n    - chmod 600 \"$SSH_PRIVATE_KEY\"\n    - cp \"$SSH_KNOWN_HOSTS\" ~/.ssh/known_hosts\n  script:\n    - scp -i \"$SSH_PRIVATE_KEY\" compose.yaml deploy@prod-01:/opt/app/compose.yaml\n    - ssh -i \"$SSH_PRIVATE_KEY\" deploy@prod-01 \"cd /opt/app && IMAGE_TAG=$CI_COMMIT_SHORT_SHA docker compose pull && IMAGE_TAG=$CI_COMMIT_SHORT_SHA docker compose up -d\""
              }
            ]
          },
          {
            title: "Безопасность SSH-доступа в конвейере",
            estMin: 4,
            blocks: [
              {
                type: "case",
                title: "Из практики: `root`-ключ в CI и `StrictHostKeyChecking=no`",
                text: "В пайплайн положили личный SSH-ключ администратора от `root` и отключили проверку отпечатка хоста. При компрометации сборочного сервера злоумышленник получил полный контроль над всей инфраструктурой. Правильный подход: отдельный бесправный пользователь `deploy` (только в группе `docker`), отдельный ed25519-ключ с правами `chmod 600` и заранее сохранённый `known_hosts` (защита от MITM)."
              },
              {
                type: "callout",
                variant: "warn",
                title: "Всегда проверяйте откат (rollback)",
                text: "Поскольку образ тегируется через `$CI_COMMIT_SHORT_SHA`, откат в Compose занимает 5 секунд: достаточно запустить предыдущую успешную джобу деплоя в GitLab или передать прошлый `IMAGE_TAG`."
              }
            ]
          },
          {
            title: "Стратегии выкатки и Pull-модель GitOps (ArgoCD)",
            estMin: 5,
            blocks: [
              {
                type: "paragraph",
                text: "Когда проект вырастает из пары серверов в кластер Kubernetes, Push-модель (где CI хранит ключи от всех кластеров) уступает место **Pull-модели GitOps**: агент вроде **ArgoCD** живёт внутри самого кластера, следит за Git-репозиторием и сам приводит кластер в желаемое состояние."
              },
              {
                type: "visual-files",
                title: "Стратегии выкатки без простоя и GitOps",
                variant: "mint",
                rows: [
                  { name: "Rolling Update", note: "Постепенная замена старых инстансов на новые по одному", status: "good" },
                  { name: "Blue-Green", note: "Два полных стенда: переключение трафика и откат за 1 секунду", status: "good" },
                  { name: "Canary (канареечный)", note: "5% пользователей на новую версию → проверка ошибок 5xx → 100%", status: "good" },
                  { name: "GitOps (Pull-модель / ArgoCD)", note: "Кластер сам подтягивает манифесты из Git; CI вообще не имеет ключей прода", status: "good" }
                ]
              }
            ]
          },
          {
            title: "Словарик выкатки и GitOps",
            estMin: 3,
            blocks: [
              {
                type: "glossary",
                items: [
                  { term: "Push-деплой", desc: "Модель, в которой CI-раннер сам подключается к серверу (SSH/kubectl) и применяет изменения." },
                  { term: "Pull-деплой (GitOps)", desc: "Модель, в которой контроллер внутри кластера (ArgoCD/Flux) сам синхронизирует состояние с Git." },
                  { term: "known_hosts", desc: "Файл доверенных отпечатков SSH-серверов, защищающий от подмены сервера (MITM)." },
                  { term: "Drift detection", desc: "Автоматическое обнаружение и устранение ручных правок, расходящихся с Git." }
                ]
              }
            ]
          }
        ]
      },

      // 09.14 [practice]
      {
        id: "m09-l14-practice-autodeploy-server",
        kind: "practice",
        category: "Практика · CI/CD",
        title: "Практика: автодеплой на свой сервер",
        durationMin: 10,
        lab: {
          goal: "Сгенерировать SSH-ключ с правами `600`, написать `.gitlab-ci.yml` для выкатки `compose.yaml` с `$CI_COMMIT_SHORT_SHA`, локально проверить и запустить Compose, закоммитить и запушить.",
          briefing: "Настройте автоматическую выкладку сервиса `/home/devops/deploy-lab` на сервер `prod-node-01`:\n\n1. Сгенерируйте пару SSH-ключей (`ssh-keygen`) и убедитесь в правах `600` (`chmod 600 ~/.ssh/id_ed25519`).\n2. Создайте `.gitlab-ci.yml` со стадией `deploy` (`deploy_prod`):\n   - Укажите `environment: name: production`.\n   - В `before_script:` установите `chmod 600 \"$SSH_PRIVATE_KEY\"`.\n   - В `script:` скопируйте `compose.yaml` через `scp` и выполните `docker compose up -d` с `IMAGE_TAG=$CI_COMMIT_SHORT_SHA`.\n3. Локально проверьте стек (`docker compose config` и `docker compose up -d`).\n4. Закоммитьте `.gitlab-ci.yml` и выполните `git push`.",
          hints: [
            "Ключ: `ssh-keygen` и `chmod 600 ~/.ssh/id_ed25519`.",
            "В `.gitlab-ci.yml` обязательно должны быть `chmod 600`, `compose.yaml`, `$CI_COMMIT_SHORT_SHA` и `docker compose`.",
            "Локально: `docker compose config` → `docker compose up -d` → `git add .gitlab-ci.yml` → `git commit -m \"add deploy\"` → `git push`."
          ],
          solution: "ssh-keygen\nchmod 600 ~/.ssh/id_ed25519\necho 'stages:\\n  - deploy\\n\\ndeploy_prod:\\n  stage: deploy\\n  image: alpine:3.20\\n  environment:\\n    name: production\\n  before_script:\\n    - apk add --no-cache openssh-client\\n    - chmod 600 \"$SSH_PRIVATE_KEY\"\\n  script:\\n    - scp compose.yaml deploy@prod-node-01:/opt/app/compose.yaml\\n    - ssh -i \"$SSH_PRIVATE_KEY\" deploy@prod-node-01 \"IMAGE_TAG=$CI_COMMIT_SHORT_SHA docker compose -f /opt/app/compose.yaml up -d\"' > .gitlab-ci.yml\ndocker compose config\ndocker compose up -d\ngit add .gitlab-ci.yml\ngit commit -m \"ci: add ssh docker compose autodeploy\"\ngit push",
          envSpec: {
            initialCwd: "/home/devops/deploy-lab",
            git: {
              initialized: true,
              repoRoot: "/home/devops/deploy-lab",
              branch: "main",
              branches: ["main"],
              staged: [],
              commits: [{ hash: "99a8b7c", branch: "main", message: "init compose", files: [] }],
              stashes: [],
              remotes: { origin: "git@gitlab.com:team/deploy-lab.git" },
              pushed: false,
              conflicts: []
            },
            initialFiles: {
              "/home/devops/deploy-lab/compose.yaml": "services:\n  api:\n    image: registry.local/api:${IMAGE_TAG}\n    restart: unless-stopped\n    ports:\n      - \"8080:8080\""
            }
          },
          checks: [
            {
              label: "Сгенерирован SSH-ключ ~/.ssh/id_ed25519 с правами 600",
              check: (e) =>
                "/home/devops/.ssh/id_ed25519" in e.files &&
                e.permissions["/home/devops/.ssh/id_ed25519"] === "600"
            },
            {
              label: ".gitlab-ci.yml настраивает chmod 600, передачу compose.yaml и деплой с $CI_COMMIT_SHORT_SHA",
              check: (e) => {
                const c = e.files["/home/devops/deploy-lab/.gitlab-ci.yml"] || "";
                return c.includes("chmod 600") && c.includes("compose.yaml") && c.includes("$CI_COMMIT_SHORT_SHA") && c.includes("docker compose");
              }
            },
            {
              label: "Стек проверен и поднят (compose up -d), конфиг CI закоммичен и запушен",
              check: (e) =>
                e.history.some((h) => h.includes("compose config")) &&
                e.docker.containers.some((c) => c.name === "stack-api-1" && c.status.startsWith("Up")) &&
                e.git.commits.length >= 2 &&
                e.git.pushed
            }
          ]
        }
      },

      // 09.15 [practice — Module Final]
      {
        id: "m09-l15-final-friday-deploy",
        kind: "practice",
        category: "Финал модуля 09",
        title: "Финал модуля: деплой в пятницу вечером",
        durationMin: 12,
        lab: {
          goal: "Обезвредить опасный `.gitlab-ci.yml`: убрать открытый пароль `friday123` и `:latest`, добавить стадии `test` и `scan` (`trivy`), защитить `deploy_prod` через `when: manual` и ветку `main`, просканировать образ и запушить.",
          briefing: "Пятница, 18:45. В `/home/devops/friday-release/.gitlab-ci.yml` сразу 4 критических антипаттерна: захардкожен пароль `friday123`, нет тестов и Trivy-скана, образ собирается с `:latest`, а прод деплоится автоматически из любой ветки!\n\n1. Посмотрите текущий `.gitlab-ci.yml`.\n2. Уберите `friday123` (используйте `$PROD_DB_PASS`) и замените `:latest` на `$CI_COMMIT_SHORT_SHA`.\n3. Добавьте стадии `test` (pytest) и `scan` (`trivy image --exit-code 1`).\n4. В `deploy_prod` добавьте `environment: name: production`, `when: manual` и правило только для ветки `main`.\n5. Просканируйте релизный образ `trivy image app:v2.4`, закоммитьте `.gitlab-ci.yml` и выполните `git push`.",
          hints: [
            "Проверьте исходный файл: `cat .gitlab-ci.yml`.",
            "Убедитесь, что в итоговом файле нет слов `friday123` и `:latest`, зато есть `$PROD_DB_PASS`, `$CI_COMMIT_SHORT_SHA`, `stage: test`, `trivy`, `when: manual`, `environment:` и `main`.",
            "Не забудьте выполнить `trivy image app:v2.4`, затем `git add .gitlab-ci.yml` → `git commit -m \"harden ci\"` → `git push`."
          ],
          solution: "echo 'stages:\\n  - test\\n  - build\\n  - scan\\n  - deploy\\n\\ntest_app:\\n  stage: test\\n  image: python:3.12-alpine\\n  script:\\n    - pytest -q\\n\\nbuild_image:\\n  stage: build\\n  image:\\n    name: gcr.io/kaniko-project/executor:debug\\n    entrypoint: [\"\"]\\n  script:\\n    - /kaniko/executor --context . --dockerfile Dockerfile --destination $CI_REGISTRY_IMAGE:$CI_COMMIT_SHORT_SHA\\n\\nscan_image:\\n  stage: scan\\n  image: aquasec/trivy:0.56.2\\n  script:\\n    - trivy image --severity CRITICAL,HIGH --exit-code 1 $CI_REGISTRY_IMAGE:$CI_COMMIT_SHORT_SHA\\n\\ndeploy_prod:\\n  stage: deploy\\n  image: alpine:3.20\\n  environment:\\n    name: production\\n  when: manual\\n  rules:\\n    - if: $CI_COMMIT_BRANCH == \"main\"\\n  script:\\n    - ./deploy.sh \"$PROD_DB_PASS\" \"$CI_COMMIT_SHORT_SHA\"' > .gitlab-ci.yml\ntrivy image app:v2.4\ngit add .gitlab-ci.yml\ngit commit -m \"ci: secure friday release with tests, trivy, sha tag and manual prod\"\ngit push",
          envSpec: {
            hostname: "ci-runner-01",
            initialCwd: "/home/devops/friday-release",
            git: {
              initialized: true,
              repoRoot: "/home/devops/friday-release",
              branch: "main",
              branches: ["main"],
              staged: [],
              commits: [{ hash: "77c6d5e", branch: "main", message: "quick friday ci", files: [] }],
              stashes: [],
              remotes: { origin: "git@gitlab.com:team/friday-release.git" },
              pushed: false,
              conflicts: []
            },
            initialFiles: {
              "/home/devops/friday-release/.gitlab-ci.yml": "stages:\n  - build\n  - deploy\n\nvariables:\n  PROD_DB_PASS: \"friday123\"\n\nbuild_image:\n  stage: build\n  script:\n    - docker build -t app:latest .\n    - docker push app:latest\n\ndeploy_prod:\n  stage: deploy\n  script:\n    - ./deploy.sh \"$PROD_DB_PASS\" latest"
            }
          },
          checks: [
            {
              label: "Убраны пароль friday123 и тег :latest; используются $PROD_DB_PASS и $CI_COMMIT_SHORT_SHA",
              check: (e) => {
                const c = e.files["/home/devops/friday-release/.gitlab-ci.yml"] || "";
                return !c.includes("friday123") && !c.includes(":latest") && c.includes("$PROD_DB_PASS") && c.includes("$CI_COMMIT_SHORT_SHA");
              }
            },
            {
              label: "Добавлены стадии test и scan (trivy), а deploy_prod защищён when: manual, environment и main",
              check: (e) => {
                const c = e.files["/home/devops/friday-release/.gitlab-ci.yml"] || "";
                return (
                  c.includes("stage: test") &&
                  c.includes("trivy") &&
                  c.includes("when: manual") &&
                  c.includes("environment:") &&
                  c.includes("main")
                );
              }
            },
            {
              label: "Выполнено сканирование trivy, изменения закоммичены и отправлены (git push)",
              check: (e) => (e.docker.scanned || []).length > 0 && e.git.commits.length >= 2 && e.git.pushed
            }
          ]
        }
      },

      // 09.16 [exam]
      {
        id: "m09-l16-exam-cicd",
        kind: "exam",
        category: "Квиз · Модуль 09",
        title: "Квиз: CI/CD",
        durationMin: 5,
        passScore: 4,
        questions: [
          {
            q: "Чем Continuous Delivery отличается от Continuous Deployment?",
            options: [
              "При Continuous Delivery выкатка в продакшн требует ручного подтверждения (`when: manual`), при Continuous Deployment происходит полностью автоматически",
              "При Continuous Delivery не запускаются автотесты",
              "Это полные синонимы без каких-либо отличий"
            ],
            correctIndex: 0,
            explanation: "В Continuous Delivery код всегда готов к релизу, но финальное нажатие кнопки остаётся за человеком."
          },
          {
            q: "Почему собранную папку `dist/` нельзя передавать из стадии `build` в стадию `deploy` через `cache:`?",
            options: [
              "Кэш не гарантирует сохранность (может отсутствовать на другом раннере); для передачи результатов сборки между стадиями нужен `artifacts:`",
              "`cache:` работает только для Python-проектов",
              "`artifacts:` работает быстрее, чем `cache:`"
            ],
            correctIndex: 0,
            explanation: "`cache:` ускоряет установку зависимостей, а `artifacts:` гарантированно передаёт артефакты сборки."
          },
          {
            q: "Какой флаг CI-переменной в GitLab не даст джобе из обычного Merge Request прочитать пароль от продакшна?",
            options: [
              "Protected (доступна только на защищённых ветках, например `main`, и тегах)",
              "Expand variable reference",
              "Raw"
            ],
            correctIndex: 0,
            explanation: "Флаг Protected отрезает доступ к прод-секретам из фича-веток и Merge Request."
          },
          {
            q: "Почему проброс `/var/run/docker.sock` в контейнер CI-раннера считается серьёзной уязвимостью?",
            options: [
              "Любая джоба с доступом к сокету Docker получает фактические root-права на хостовой машине раннера",
              "Через `docker.sock` нельзя запускать `docker push`",
              "`docker.sock` не поддерживает многоэтапные Dockerfile"
            ],
            correctIndex: 0,
            explanation: "Для безопасной сборки образов в CI используют rootless BuildKit или Kaniko."
          },
          {
            q: "В чём ключевая идея Pull-модели GitOps (например, ArgoCD)?",
            options: [
              "Агент внутри кластера сам следит за Git-репозиторием и синхронизирует состояние кластера — CI не нужны ключи доступа к продакшну",
              "Разработчики сами выполняют `git pull` на продакшн-сервере по SSH",
              "GitLab автоматически удаляет старые ветки после релиза"
            ],
            correctIndex: 0,
            explanation: "В GitOps Git выступает единственным источником истины, а контроллер внутри кластера устраняет расхождения (drift)."
          }
        ]
      }
    ]
  }
];
