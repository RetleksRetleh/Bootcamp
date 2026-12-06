// Curated DevOps Flashcards (48) & Cheatsheets (12 sections)
window.BOOTCAMP_FLASHCARDS = [
  // Linux
  {
    id: "fc-linux-01",
    topic: "Linux",
    tag: "Траблшутинг",
    front: "Диск показывает свободные гигабайты в `df -h`, но система пишет «No space left on device». В чём причина?",
    code: "df -i",
    back: "Закончились **inode** (индексные дескрипторы) из-за миллионов мелких файлов (кеш, сессии, временные файлы).",
    tip: "Проверьте `df -i`, затем найдите директорию-виновника через `find /var -xdev -printf '%h\\n' | sort | uniq -c | sort -nr | head`."
  },
  {
    id: "fc-linux-02",
    topic: "Linux",
    tag: "Команда",
    front: "Что означают права `chmod 750` и `chmod 600`?",
    code: "chmod 750 /srv/app && chmod 600 ~/.ssh/id_ed25519",
    back: "`750` = `rwxr-x---` (владелец: всё, группа: чтение+вход/запуск, остальные: нет доступа). `600` = `rw-------` (чтение и запись только владельцу).",
    tip: "OpenSSH откажется использовать приватный ключ, если права шире `600`."
  },
  {
    id: "fc-linux-03",
    topic: "Linux",
    tag: "Архитектура",
    front: "Чем отличается `SIGTERM (15)` от `SIGKILL (9)`?",
    code: "kill -15 <PID>  vs  kill -9 <PID>",
    back: "`SIGTERM (15)` просит процесс завершиться корректно (закрыть сокеты, дописать буферы). `SIGKILL (9)` немедленно убивает процесс на уровне ядра без перехвата.",
    tip: "В продакшне всегда сначала посылайте `SIGTERM` (graceful shutdown), и только при зависании — `SIGKILL`."
  },
  {
    id: "fc-linux-04",
    topic: "Linux",
    tag: "Траблшутинг",
    front: "Как посмотреть логи systemd-сервиса `api.service` за последний час в реальном времени?",
    code: "journalctl -u api.service --since '1 hour ago' -f",
    back: "`-u` фильтрует по юниту, `--since` задаёт окно времени, `-f` (follow) стримит новые строки, а `-p err` покажет только ошибки.",
    tip: "Добавляйте `-n 100 --no-pager`, когда нужно быстро прочитать хвост без пейджера."
  },
  {
    id: "fc-linux-05",
    topic: "Linux",
    tag: "Собес",
    front: "Что такое Load Average `4.50, 3.20, 1.80` на сервере с 4 vCPU?",
    back: "Среднее число процессов в очереди на выполнение (состояния `R` и `D` — CPU + неразрывный I/O) за **1, 5 и 15 минут**.",
    tip: "Если LA выше числа ядер (`4.50 > 4`), есть перегрузка CPU или затык на диске (проверьте `iowait` в `top`/`vmstat`)."
  },
  {
    id: "fc-linux-06",
    topic: "Linux",
    tag: "Траблшутинг",
    front: "Вы удалили гигантский лог через `rm app.log`, но место на диске не освободилось. Почему?",
    code: "lsof +L1",
    back: "Процесс всё ещё держит открытый файловый дескриптор (FD) на удалённый файл. Ядро освободит блоки только после закрытия FD.",
    tip: "Перезапустите/переоткройте логи сервиса (`kill -USR1` для Nginx) или очищайте активные логи через `truncate -s 0 app.log`."
  },
  {
    id: "fc-linux-07",
    topic: "Linux",
    tag: "Команда",
    front: "Зачем в начале надёжного Bash-скрипта пишут `set -euo pipefail`?",
    code: "#!/usr/bin/env bash\nset -euo pipefail",
    back: "`-e`: выход при ошибке любой команды; `-u`: ошибка при обращении к неопределённой переменной; `-o pipefail`: пайплайн вернёт ошибку, если упала любая команда в цепочке, а не только последняя.",
    tip: "Обязательный стандарт для CI/CD-скриптов и бэкапов в продакшне."
  },
  {
    id: "fc-linux-08",
    topic: "Linux",
    tag: "Команда",
    front: "Как перенаправить и `stdout`, и `stderr` в один файл `deploy.log`?",
    code: "./deploy.sh > deploy.log 2>&1",
    back: "`>` перенаправляет поток `1` (stdout) в файл, а `2>&1` направляет поток `2` (stderr) туда же, куда сейчас направлен `1`. Порядок важен!",
    tip: "В Bash также работает короткая запись `&> deploy.log` (и `&>>` для дозаписи)."
  },

  // Сети
  {
    id: "fc-net-01",
    topic: "Сети",
    tag: "Порт",
    front: "Назовите стандартные порты: SSH, HTTP, HTTPS, DNS, PostgreSQL, Redis, Prometheus.",
    back: "SSH `22/TCP`, HTTP `80/TCP`, HTTPS `443/TCP`, DNS `53/UDP+TCP`, PostgreSQL `5432/TCP`, Redis `6379/TCP`, Prometheus `9090/TCP`.",
    tip: "Ещё часто спрашивают: MySQL `3306`, Grafana `3000`, Node Exporter `9100`, Kube API `6443`, etcd `2379`."
  },
  {
    id: "fc-net-02",
    topic: "Сети",
    tag: "Траблшутинг",
    front: "Как быстро проверить, какой процесс слушает порт `8080` на сервере?",
    code: "ss -tulpn | grep 8080",
    back: "`ss` (современная замена `netstat`): `-t` TCP, `-u` UDP, `-l` listening, `-p` показать процесс/PID, `-n` не резолвить имена.",
    tip: "Если видите `127.0.0.1:8080` вместо `0.0.0.0:8080`, сервис доступен только локально — снаружи до него не достучаться."
  },
  {
    id: "fc-net-03",
    topic: "Сети",
    tag: "Архитектура",
    front: "Чем отличается `A`-запись DNS от `CNAME`?",
    code: "dig +short api.example.com A",
    back: "`A` (и `AAAA` для IPv6) связывает домен напрямую с IP-адресом. `CNAME` создаёт псевдоним, ссылающийся на другое доменное имя.",
    tip: "В корне зоны (`example.com`) классический `CNAME` ставить нельзя — он конфликтует с `SOA`/`NS`-записями."
  },
  {
    id: "fc-net-04",
    topic: "Сети",
    tag: "Собес",
    front: "Сколько адресов хостов помещается в подсеть `/24` и `/26`?",
    back: "`/24` — 256 адресов всего, **254** полезных хоста (минус адрес сети и broadcast). `/26` — 64 адреса всего, **62** полезных хоста.",
    tip: "Формула: `2^(32 - маска) - 2`. Для point-to-point линков используется `/30` (2 хоста) или `/31`."
  },
  {
    id: "fc-net-05",
    topic: "Сети",
    tag: "Архитектура",
    front: "Как проходит TCP 3-way handshake?",
    back: "1) Клиент → `SYN` → Сервер; 2) Сервер → `SYN-ACK` → Клиент; 3) Клиент → `ACK` → Сервер. После этого соединение в состоянии `ESTABLISHED`.",
    tip: "Если видите много `SYN_RECV` — возможен SYN flood или пакеты `SYN-ACK` режутся фаерволом."
  },
  {
    id: "fc-net-06",
    topic: "Сети",
    tag: "Траблшутинг",
    front: "Чем отличается `Connection refused` от `Connection timed out`?",
    back: "`Connection refused` — пакет дошёл до сервера, но порт никто не слушает (прилетел TCP `RST`). `Timed out` — ответа нет вообще (DROP в фаерволе, неверный маршрут или хост выключен).",
    tip: "Это первый вопрос при диагностике сетевого инцидента: сразу понимаете, проблема на приложении или на маршруте/фаерволе."
  },

  // Nginx
  {
    id: "fc-nginx-01",
    topic: "Nginx",
    tag: "Траблшутинг",
    front: "В чём разница между ошибками Nginx `502 Bad Gateway` и `504 Gateway Timeout`?",
    back: "`502 Bad Gateway` — бэкенд не отвечает, упал или прислал битый ответ (connection refused / reset). `504 Gateway Timeout` — бэкенд принял соединение, но не успел ответить за `proxy_read_timeout`.",
    tip: "При `502` проверяйте статус бэкенда и порт; при `504` — медленные SQL-запросы, зависшие воркеры и таймауты."
  },
  {
    id: "fc-nginx-02",
    topic: "Nginx",
    tag: "Команда",
    front: "Как безопасно применить новый конфиг Nginx без обрыва текущих соединений?",
    code: "nginx -t && systemctl reload nginx",
    back: "`nginx -t` проверяет синтаксис конфига. `reload` (сигнал `SIGHUP`) запускает новые воркеры с новым конфигом и плавно завершает старые.",
    tip: "Никогда не делайте `restart` на проде, если достаточно `reload`."
  },
  {
    id: "fc-nginx-03",
    topic: "Nginx",
    tag: "Команда",
    front: "Какие 3 заголовка обязательно передавать бэкенду за reverse proxy Nginx?",
    code: "proxy_set_header Host $host;\nproxy_set_header X-Real-IP $remote_addr;\nproxy_set_header X-Forwarded-Proto $scheme;",
    back: "Без `Host` бэкенд не узнает домен; без `X-Real-IP` / `X-Forwarded-For` все запросы будут с `127.0.0.1`; без `X-Forwarded-Proto` приложение может зациклить редиректы HTTPS.",
    tip: "Частая ошибка — забыть `X-Forwarded-For $proxy_add_x_forwarded_for` при нескольких балансировщиках."
  },

  // Git
  {
    id: "fc-git-01",
    topic: "Git",
    tag: "Собес",
    front: "Чем отличается `git merge` от `git rebase`?",
    back: "`merge` соединяет ветки новым merge-коммитом, сохраняя историю ветвления. `rebase` переносит коммиты поверх новой базы с новыми SHA-хешами, делая историю линейной.",
    tip: "Золотое правило: **никогда не делайте `rebase` (и `push --force`) веток, с которыми работают другие люди** (`main`, `develop`)."
  },
  {
    id: "fc-git-02",
    topic: "Git",
    tag: "Траблшутинг",
    front: "Вы случайно сделали `git reset --hard` и потеряли нужный коммит. Как его вернуть?",
    code: "git reflog && git checkout -b rescue <SHA>",
    back: "`git reflog` хранит локальную историю всех перемещений `HEAD` (обычно 30–90 дней), даже после `reset --hard` и `rebase`.",
    tip: "Пока не отработал сборщик мусора `git gc`, любой закоммиченный код можно спасти через `reflog`."
  },
  {
    id: "fc-git-03",
    topic: "Git",
    tag: "Команда",
    front: "Чем `git revert` безопаснее `git reset` для отката бага в `main`?",
    code: "git revert <bad-commit-sha>",
    back: "`git revert` создаёт **новый** коммит, отменяющий изменения проблемного, не переписывая общую историю. `reset` удаляет коммиты из истории и требует `--force`.",
    tip: "Для отката релиза в продакшн-ветке всегда используйте `git revert`."
  },
  {
    id: "fc-git-04",
    topic: "Git",
    tag: "Команда",
    front: "В чём разница между `git fetch` и `git pull`?",
    back: "`git fetch` только скачивает новые коммиты и ссылки с remote в `origin/*`, не трогая рабочую ветку. `git pull` = `git fetch` + `git merge` (или `rebase`).",
    tip: "`git pull --rebase` помогает избегать лишних merge-коммитов при синхронизации feature-ветки."
  },

  // Docker
  {
    id: "fc-docker-01",
    topic: "Docker",
    tag: "Архитектура",
    front: "На каких механизмах ядра Linux работают Docker-контейнеры?",
    back: "**Namespaces** (изоляция PID, NET, MNT, UTS, IPC, USER — что процесс видит) и **cgroups** (ограничение CPU, RAM, I/O — сколько ресурсов может съесть), плюс **OverlayFS** для слоёв образа.",
    tip: "Контейнер — это обычный изолированный процесс на хостовом ядре Linux, а не виртуальная машина."
  },
  {
    id: "fc-docker-02",
    topic: "Docker",
    tag: "Собес",
    front: "Чем отличается `CMD` от `ENTRYPOINT` в Dockerfile?",
    code: 'ENTRYPOINT ["nginx"]\nCMD ["-g", "daemon off;"]',
    back: "`ENTRYPOINT` задаёт основной исполняемый файл контейнера (переопределяется только флагом `--entrypoint`). `CMD` задаёт аргументы по умолчанию для `ENTRYPOINT` (легко переопределяется аргументами `docker run`).",
    tip: "Всегда используйте exec-форму JSON (`[\"app\"]`), чтобы приложение было `PID 1` и получало `SIGTERM`."
  },
  {
    id: "fc-docker-03",
    topic: "Docker",
    tag: "Архитектура",
    front: "Зачем используют Multi-stage builds в Dockerfile?",
    back: "Чтобы собирать приложение в тяжёлом образе с компилятором/SDK (`golang`, `node`), а в финальный минимальный образ (`alpine`, `distroless`) копировать только готовый бинарник/бандл.",
    tip: "Снижает размер образа в 5–20 раз и уменьшает поверхность атаки (нет компиляторов, curl, лишних библиотек)."
  },
  {
    id: "fc-docker-04",
    topic: "Docker",
    tag: "Траблшутинг",
    front: "Контейнер упал с `Exit Code 137`. Что произошло?",
    code: "docker inspect <id> --format '{{.State.OOMKilled}}'",
    back: "`137 = 128 + 9 (SIGKILL)`. В 95% случаев контейнер был убит **OOM Killer** ядра Linux за превышение лимита памяти (`--memory` / `limits.memory`).",
    tip: "Для сравнения: `Exit Code 143` = `128 + 15 (SIGTERM)` — штатная остановка."
  },
  {
    id: "fc-docker-05",
    topic: "Docker",
    tag: "Архитектура",
    front: "Почему в продакшне нельзя использовать тег `:latest`?",
    back: "`:latest` мутабельный — сегодня это одна версия, завтра другая. Потеряете воспроизводимость сборок и возможность точного отката.",
    tip: "Тегируйте образы по семантической версии или SHA коммита (`app:1.4.2` или `app:sha-a1b2c3d`)."
  },

  // CI/CD
  {
    id: "fc-cicd-01",
    topic: "CI/CD",
    tag: "Архитектура",
    front: "В чём разница между `cache` и `artifacts` в GitLab CI?",
    back: "**Artifacts** передают результаты сборки (бинарники, отчёты) между стадиями одного пайплайна и доступны для скачивания. **Cache** ускоряет будущие пайплайны (например, `node_modules`, `.pip`), но его наличие не гарантировано.",
    tip: "Никогда не передавайте собранный релизный бинарник через `cache` — используйте `artifacts`."
  },
  {
    id: "fc-cicd-02",
    topic: "CI/CD",
    tag: "Собес",
    front: "Чем отличается Continuous Delivery от Continuous Deployment?",
    back: "**Continuous Delivery** — код автоматически собирается, тестируется и готов к выкладке в прод по одному ручному клику (`when: manual`). **Continuous Deployment** — выкладка в прод происходит полностью автоматически без участия человека.",
    tip: "Второй вариант требует сильного покрытия автотестами, canary/blue-green выкладки и автоотката."
  },
  {
    id: "fc-cicd-03",
    topic: "CI/CD",
    tag: "Архитектура",
    front: "Как работают стратегии деплоя Blue-Green и Canary?",
    back: "**Blue-Green**: две полные среды, трафик переключается мгновенно с Blue на Green (быстрый откат). **Canary**: новая версия получает малую долю трафика (5% → 25% → 100%) под контролем метрик.",
    tip: "Для обоих подходов миграции БД должны быть обратно совместимы (expand-and-contract)."
  },

  // Ansible
  {
    id: "fc-ansible-01",
    topic: "Ansible",
    tag: "Собес",
    front: "Что такое идемпотентность в Ansible и почему `shell`/`command` её часто ломают?",
    back: "Идемпотентность — повторный запуск плейбука на настроенном сервере ничего не меняет (`changed=0`) и оставляет систему в том же состоянии. Модули (`apt`, `template`, `service`) проверяют состояние, а сырой `shell` просто выполняется каждый раз.",
    tip: "Если без `command`/`shell` не обойтись, добавляйте `creates:`, `removes:` или `changed_when:`."
  },
  {
    id: "fc-ansible-02",
    topic: "Ansible",
    tag: "Архитектура",
    front: "Зачем в Ansible нужны `handlers` и `notify`?",
    back: "Handler (например, `Reload nginx`) запускается **один раз в конце play** и **только если** задача с `notify` реально внесла изменения (`changed`).",
    tip: "Это избавляет от лишних перезапусков сервисов, когда конфиги не менялись."
  },
  {
    id: "fc-ansible-03",
    topic: "Ansible",
    tag: "Команда",
    front: "Как безопасно хранить пароли и ключи в репозитории Ansible?",
    code: "ansible-vault encrypt group_vars/prod/vault.yml",
    back: "**Ansible Vault** шифрует файлы или отдельные строки алгоритмом AES-256. В Git хранится зашифрованный файл, а ключ передаётся в CI/CD через переменную окружения.",
    tip: "При запуске указывайте `--vault-password-file` или `--ask-vault-pass`."
  },

  // Terraform
  {
    id: "fc-tf-01",
    topic: "Terraform",
    tag: "Архитектура",
    front: "Зачем нужен `terraform.tfstate` и почему его хранят в remote backend (S3) с блокировкой?",
    back: "State хранит соответствие между кодом HCL и реальными объектами в облаке. Remote backend нужен для командной работы, а **state locking** не даёт двум инженерам запустить `apply` одновременно и повредить стейт.",
    tip: "Никогда не коммитьте `terraform.tfstate` в Git — в нём часто лежат секреты в открытом виде!"
  },
  {
    id: "fc-tf-02",
    topic: "Terraform",
    tag: "Команда",
    front: "Чем `for_each` в Terraform лучше `count` для создания однотипных ресурсов?",
    back: "`count` привязан к числовому индексу списка (`[0]`, `[1]`). Удаление элемента из середины сдвинет индексы и пересоздаст остальные ресурсы. `for_each` привязан к строковому ключу map/set.",
    tip: "Используйте `count` только для простого включения/выключения ресурса (`count = var.enabled ? 1 : 0`)."
  },
  {
    id: "fc-tf-03",
    topic: "Terraform",
    tag: "Собес",
    front: "Как обычно распределяют роли между Terraform и Ansible?",
    back: "**Terraform** отвечает за инфраструктуру (VPC, подсети, ВМ, Load Balancer, managed БД, DNS). **Ansible** — за конфигурацию ОС и софта внутри серверов.",
    tip: "Terraform создаёт серверы и отдаёт их IP (через outputs/inventory), а Ansible накатывает роли."
  },

  // Kubernetes
  {
    id: "fc-k8s-01",
    topic: "Kubernetes",
    tag: "Архитектура",
    front: "В чём разница между `livenessProbe`, `readinessProbe` и `startupProbe`?",
    back: "**startupProbe** ждёт медленный старт приложения; **readinessProbe** решает, можно ли слать трафик на под (убирает из Endpoints Service); **livenessProbe** при провале **перезапускает** контейнер.",
    tip: "Никогда не привязывайте `livenessProbe` к внешним БД — падение БД вызовет каскадный перезапуск всех подов!"
  },
  {
    id: "fc-k8s-02",
    topic: "Kubernetes",
    tag: "Траблшутинг",
    front: "Под в статусе `CrashLoopBackOff`. С каких двух команд начать диагностику?",
    code: "kubectl describe pod <pod>\nkubectl logs <pod> --previous",
    back: "`describe pod` покажет Events, `Exit Code` и `OOMKilled`, а `logs --previous` выведет логи **предыдущего упавшего** запуска контейнера.",
    tip: "Если под в `Pending`, смотрите Events в `describe` — обычно не хватает CPU/RAM, PVC или не подходит `nodeSelector`."
  },
  {
    id: "fc-k8s-03",
    topic: "Kubernetes",
    tag: "Собес",
    front: "Чем `requests` отличается от `limits` в Kubernetes?",
    back: "`requests` — гарантированный минимум ресурсов, по которому **Scheduler** выбирает ноду. `limits` — потолок: при превышении CPU контейнер **троттлится**, при превышении RAM — убивается **OOMKilled**.",
    tip: "Если `requests == limits` для CPU и RAM, под получает высший класс QoS — `Guaranteed`."
  },
  {
    id: "fc-k8s-04",
    topic: "Kubernetes",
    tag: "Архитектура",
    front: "Когда использовать `StatefulSet` вместо `Deployment`?",
    back: "Для stateful-систем (БД, Kafka, Redis Cluster), которым нужны стабильные сетевые имена (`db-0`, `db-1`), упорядоченный запуск/остановка и персональный PersistentVolumeClaim на каждый под.",
    tip: "Вместе со `StatefulSet` обычно создают Headless Service (`clusterIP: None`)."
  },
  {
    id: "fc-k8s-05",
    topic: "Kubernetes",
    tag: "Архитектура",
    front: "Чем `ClusterIP`, `NodePort`, `LoadBalancer` и `Ingress` отличаются друг от друга?",
    back: "`ClusterIP` — внутренний IP кластера; `NodePort` — проброс порта 30000–32767 на каждой ноде; `LoadBalancer` — облачный L4-балансировщик; `Ingress` — L7-роутинг HTTP/HTTPS по доменам и путям + TLS.",
    tip: "Ingress сам по себе — лишь конфиг; трафик реально обрабатывает Ingress Controller (например, NGINX или Envoy/Gateway API)."
  },

  // PostgreSQL & Redis
  {
    id: "fc-db-01",
    topic: "БД",
    tag: "Архитектура",
    front: "Что такое WAL в PostgreSQL и зачем он нужен?",
    back: "**Write-Ahead Log** — журнал предзаписи. Все изменения сначала пишутся последовательно в WAL на диск, и только потом в файлы таблиц. Обеспечивает crash recovery, потоковую репликацию и **PITR** (восстановление на точную секунду).",
    tip: "Следите за размером `pg_wal`: при отвалившейся реплике и активном replication slot WAL может забить весь диск!"
  },
  {
    id: "fc-db-02",
    topic: "БД",
    tag: "Архитектура",
    front: "Чем отличается персистентность `RDB` от `AOF` в Redis?",
    back: "**RDB** делает компактные периодические снимки памяти (быстрый рестарт, но можно потерять данные за последние минуты). **AOF** логирует каждую команду записи (минимальные потери, но файл больше).",
    tip: "В продакшне для важных данных часто включают оба режима (RDB + AOF)."
  },
  {
    id: "fc-db-03",
    topic: "БД",
    tag: "Траблшутинг",
    front: "Что делать, если PostgreSQL исчерпал `max_connections`?",
    code: "SELECT state, count(*) FROM pg_stat_activity GROUP BY state;",
    back: "Проверить утечку соединений (`idle in transaction`) в `pg_stat_activity` и поставить connection pooler (**PgBouncer** в режиме `transaction` pooling), а не бездумно задирать `max_connections`.",
    tip: "Каждое прямое подключение в PostgreSQL — это отдельный процесс ОС, потребляющий память."
  },

  // Monitoring & Logging
  {
    id: "fc-obs-01",
    topic: "Мониторинг",
    tag: "Архитектура",
    front: "В чём разница между `Counter` и `Gauge` в Prometheus?",
    code: "rate(http_requests_total[5m])",
    back: "**Counter** только растёт (или сбрасывается в 0 при рестарте) — для него всегда используют `rate()` / `increase()`. **Gauge** может расти и падать (температура, RAM, число активных соединений).",
    tip: "Для задержек (latency p95/p99) используют `Histogram` и функцию `histogram_quantile(0.95, ...)`."
  },
  {
    id: "fc-obs-02",
    topic: "Мониторинг",
    tag: "Собес",
    front: "Что такое 4 золотых сигнала (Golden Signals) и метод RED?",
    back: "**Golden Signals**: Latency (задержка), Traffic (нагрузка), Errors (ошибки), Saturation (насыщение ресурсов). **RED** (для сервисов): Rate, Errors, Duration.",
    tip: "Для железа и ресурсов используют метод **USE**: Utilization, Saturation, Errors."
  },
  {
    id: "fc-obs-03",
    topic: "Мониторинг",
    tag: "Траблшутинг",
    front: "Почему в Prometheus и Loki нельзя класть `user_id` или `request_id` в labels (метки)?",
    back: "Это вызывает **взрыв кардинальности (High Cardinality)**: каждая уникальная комбинация меток создаёт новый временной ряд/поток в индексе, сжирая всю оперативную память.",
    tip: "В метках держите только ограниченные поля (`env`, `service`, `status_code`), а `request_id` пишите в тело JSON-лога и парсите через `| json` в LogQL."
  },
  {
    id: "fc-obs-04",
    topic: "Мониторинг",
    tag: "Команда",
    front: "Как в LogQL (Loki) найти все JSON-логи сервиса `orders` с ошибками `500`?",
    code: '{app="orders"} |= "500" | json | status="500"',
    back: "Сначала селектор потока `{app=\"orders\"}`, затем быстрый текстовый фильтр `|= \"500\"`, и только потом парсер `| json` и точная фильтрация по полю.",
    tip: "Фильтр `|=` до `| json` ускоряет запрос в разы, отбрасывая лишние строки до парсинга."
  },
  {
    id: "fc-obs-05",
    topic: "Мониторинг",
    tag: "Архитектура",
    front: "Зачем в алертах Prometheus задают параметр `for: 5m`?",
    back: "Чтобы алерт перешёл из `Pending` в `Firing` только если проблема держится непрерывно 5 минут — это убирает ложные срабатывания (alert fatigue) от коротких всплесков.",
    tip: "Alertmanager дополнительно группирует (`group_by`) и подавляет (`inhibit_rules`) каскадные алерты."
  }
];

window.BOOTCAMP_CHEATSHEETS = [
  {
    id: "cs-linux-core",
    topic: "Linux",
    icon: "🐧",
    title: "Linux: файлы, права, диски и процессы",
    subtitle: "Базовые команды на каждый день",
    items: [
      { cmd: "ls -lah", desc: "Подробный список файлов с размерами и скрытыми файлами" },
      { cmd: "find /var/log -name '*.log' -mtime +7 -size +50M", desc: "Найти логи старше 7 дней и тяжелее 50 МБ" },
      { cmd: "df -h && df -i", desc: "Свободное место на дисках и остаток inode" },
      { cmd: "du -sh * | sort -hr | head -n 10", desc: "Топ-10 самых тяжёлых папок в текущей директории" },
      { cmd: "chmod 600 ~/.ssh/id_ed25519 && chown -R app:app /srv/app", desc: "Выставить строгие права на ключ и сменить владельца" },
      { cmd: "ps aux --sort=-%mem | head -n 15", desc: "Топ процессов по потреблению оперативной памяти" },
      { cmd: "lsof -i :8080  # или lsof +L1", desc: "Кто занял порт 8080 / удалённые, но открытые файлы" },
      { cmd: "tar -czf backup.tar.gz /etc/nginx && tar -xzf backup.tar.gz -C /tmp", desc: "Сжать папку в .tar.gz и распаковать в /tmp" }
    ]
  },
  {
    id: "cs-systemd",
    topic: "Linux",
    icon: "⚙️",
    title: "systemd, journald и диагностика",
    subtitle: "Управление сервисами и логами ОС",
    items: [
      { cmd: "systemctl daemon-reload", desc: "Перечитать unit-файлы после правки /etc/systemd/system/*.service" },
      { cmd: "systemctl enable --now myapp.service", desc: "Включить автозапуск сервиса и сразу запустить его" },
      { cmd: "systemctl status myapp.service --no-pager", desc: "Статус, PID, потребление памяти и последние строки лога" },
      { cmd: "systemctl --failed", desc: "Список всех упавших systemd-юнитов на сервере" },
      { cmd: "journalctl -u myapp -p err --since '30 min ago'", desc: "Ошибки сервиса за последние 30 минут" },
      { cmd: "journalctl -u myapp -f -n 50", desc: "Следить за логами сервиса в реальном времени" },
      { cmd: "free -h && uptime && dmesg -T | tail -n 20", desc: "Память, Load Average и сообщения ядра (включая OOM Killer)" }
    ]
  },
  {
    id: "cs-text-ssh",
    topic: "Linux",
    icon: "🔎",
    title: "SSH, grep, awk, sed и Bash",
    subtitle: "Парсинг логов и безопасный доступ",
    items: [
      { cmd: "ssh-keygen -t ed25519 -C 'devops@prod'", desc: "Создать современный SSH-ключ Ed25519" },
      { cmd: "ssh -L 15432:127.0.0.1:5432 user@bastion", desc: "Локальный SSH-туннель к удалённой БД через бастион" },
      { cmd: "grep -rnE '502|504|ERROR' /var/log/nginx/", desc: "Рекурсивный поиск по регулярному выражению с номерами строк" },
      { cmd: "awk '$9 == 502 {print $1}' access.log | sort | uniq -c | sort -nr | head", desc: "Топ IP-адресов, получивших ошибку 502 в Nginx" },
      { cmd: "sed -i.bak 's/DEBUG=true/DEBUG=false/g' .env", desc: "Заменить текст в файле на месте с созданием бэкапа .bak" },
      { cmd: "rsync -avz --delete ./dist/ deploy@prod:/var/www/app/", desc: "Инкрементальная синхронизация файлов на сервер по SSH" },
      { cmd: "crontab -e  # 0 3 * * * /usr/local/bin/backup.sh", desc: "Запуск задачи по расписанию (ежедневно в 03:00)" }
    ]
  },
  {
    id: "cs-net",
    topic: "Сети",
    icon: "🌐",
    title: "Сети: порты, DNS, curl и фаервол",
    subtitle: "Быстрая сетевая диагностика",
    items: [
      { cmd: "ip -br a && ip r", desc: "Краткий список сетевых интерфейсов и таблица маршрутизации" },
      { cmd: "ss -tulpn", desc: "Все открытые TCP/UDP порты и процессы, которые их слушают" },
      { cmd: "curl -Iv https://example.com/health", desc: "Проверить HTTP-статус, заголовки и TLS-рукопожатие" },
      { cmd: "dig +short example.com A && dig @8.8.8.8 example.com TXT", desc: "DNS-запрос A-записи и проверка через публичный резолвер" },
      { cmd: "mtr -rwzc 10 8.8.8.8  # или traceroute", desc: "Диагностика потерь пакетов и задержек по маршруту" },
      { cmd: "nc -zv 10.0.1.15 5432", desc: "Проверить TCP-доступность порта 5432 без отправки данных" },
      { cmd: "ufw status verbose && ufw allow 443/tcp", desc: "Статус правил UFW и открытие HTTPS-порта" }
    ]
  },
  {
    id: "cs-nginx",
    topic: "Nginx",
    icon: "🟩",
    title: "Nginx: Reverse Proxy, TLS и логи",
    subtitle: "Прод-настройка и отладка",
    items: [
      { cmd: "nginx -t && systemctl reload nginx", desc: "Проверить синтаксис и мягко применить конфиг без простоя" },
      { cmd: "nginx -T | grep -E 'server_name|proxy_pass'", desc: "Распечатать весь итоговый конфиг со всеми include" },
      { cmd: "ln -s /etc/nginx/sites-available/app.conf /etc/nginx/sites-enabled/", desc: "Активировать виртуальный хост (Debian/Ubuntu)" },
      { cmd: "certbot --nginx -d app.example.com", desc: "Выпустить и автоматически подключить TLS Let's Encrypt" },
      { cmd: "openssl s_client -connect example.com:443 -servername example.com </dev/null 2>/dev/null | openssl x509 -noout -dates", desc: "Проверить дату окончания TLS-сертификата на домене" },
      { cmd: "tail -f /var/log/nginx/error.log", desc: "Смотреть ошибки апстримов (upstream timed out / refused)" }
    ]
  },
  {
    id: "cs-git",
    topic: "Git",
    icon: "🔀",
    title: "Git: ветки, rebase, stash и спасение",
    subtitle: "Чистая история и безопасные откаты",
    items: [
      { cmd: "git status -sb && git log --oneline --graph -n 15", desc: "Компактный статус и визуальное дерево последних 15 коммитов" },
      { cmd: "git switch -c feat/monitoring", desc: "Создать и сразу переключиться на новую ветку" },
      { cmd: "git stash push -m 'wip' && git stash pop", desc: "Временно спрятать незакоммиченные правки и вернуть их" },
      { cmd: "git fetch origin && git rebase origin/main", desc: "Аккуратно перенести свою ветку поверх свежей main" },
      { cmd: "git revert <SHA>", desc: "Безопасно откатить коммит в общей ветке новым коммитом" },
      { cmd: "git reflog", desc: "Журнал всех перемещений HEAD — спасение после reset --hard" },
      { cmd: "git bisect start && git bisect bad && git bisect good v1.0", desc: "Бинарный поиск коммита, который сломал продакшн" }
    ]
  },
  {
    id: "cs-docker",
    topic: "Docker",
    icon: "🐳",
    title: "Docker & Docker Compose",
    subtitle: "Контейнеры, образы, тома и сети",
    items: [
      { cmd: "docker build -t myapp:1.0.0 .", desc: "Собрать образ из Dockerfile с явным версионным тегом" },
      { cmd: "docker ps -a --format 'table {{.Names}}\\t{{.Status}}\\t{{.Ports}}'", desc: "Компактная таблица всех контейнеров и их портов" },
      { cmd: "docker logs -f --tail 100 api", desc: "Последние 100 строк логов контейнера api в реальном времени" },
      { cmd: "docker exec -it api sh", desc: "Зайти внутрь работающего контейнера для отладки" },
      { cmd: "docker stats --no-stream", desc: "Текущее потребление CPU, RAM и сети контейнерами" },
      { cmd: "docker compose up -d --build && docker compose logs -f", desc: "Пересобрать и поднять весь стек в фоне, затем открыть логи" },
      { cmd: "docker system df && docker image prune -f", desc: "Сколько места занимает Docker и очистка висячих слоёв" },
      { cmd: "trivy image --severity HIGH,CRITICAL myapp:1.0.0", desc: "Проверить образ на критические уязвимости перед деплоем" }
    ]
  },
  {
    id: "cs-cicd",
    topic: "CI/CD",
    icon: "♾️",
    title: "GitLab CI/CD: стадии, кеш, артефакты",
    subtitle: "Конструктор .gitlab-ci.yml",
    items: [
      { cmd: "stages: [lint, test, build, deploy]", desc: "Объявление порядка стадий конвейера" },
      { cmd: "needs: ['build_app']", desc: "DAG-зависимость: запуск джобы сразу после build_app без ожидания всей стадии" },
      { cmd: "rules: [{ if: '$CI_COMMIT_BRANCH == \"main\"', when: 'manual' }]", desc: "Ручной запуск прод-деплоя только на ветке main" },
      { cmd: "artifacts: { paths: ['dist/'], expire_in: '7 days' }", desc: "Передача собранного билда в следующие стадии" },
      { cmd: "cache: { key: '$CI_COMMIT_REF_SLUG', paths: ['.cache/pip'] }", desc: "Кеширование зависимостей между запусками пайплайна" },
      { cmd: "docker login -u $CI_REGISTRY_USER -p $CI_REGISTRY_PASSWORD $CI_REGISTRY", desc: "Авторизация в встроенном GitLab Container Registry" }
    ]
  },
  {
    id: "cs-ansible",
    topic: "Ansible",
    icon: "🅰️",
    title: "Ansible: Inventory, Playbooks, Vault",
    subtitle: "Автоматизация конфигурации серверов",
    items: [
      { cmd: "ansible all -i inventory.ini -m ping", desc: "Проверить SSH-доступ и Python на всех хостах из inventory" },
      { cmd: "ansible web -i inventory.ini -m shell -a 'uptime' -b", desc: "Разовая команда на группе web от root (become)" },
      { cmd: "ansible-playbook -i inventory.ini site.yml --check --diff", desc: "Dry-run: посмотреть, что изменится, ничего не меняя на сервере" },
      { cmd: "ansible-playbook -i inventory.ini site.yml --tags nginx --limit prod-01", desc: "Применить только задачи с тегом nginx на одном сервере" },
      { cmd: "ansible-vault create group_vars/prod/vault.yml", desc: "Создать зашифрованный файл с секретами" },
      { cmd: "ansible-galaxy role init roles/nginx", desc: "Сгенерировать стандартную структуру роли Ansible" }
    ]
  },
  {
    id: "cs-terraform",
    topic: "Terraform",
    icon: "🟪",
    title: "Terraform: жизненный цикл и State",
    subtitle: "Infrastructure as Code без сюрпризов",
    items: [
      { cmd: "terraform init -upgrade", desc: "Инициализировать backend и обновить провайдеры" },
      { cmd: "terraform fmt -recursive && terraform validate", desc: "Отформатировать HCL-код и проверить валидность" },
      { cmd: "terraform plan -out=tfplan", desc: "Сохранить точный план изменений перед применением" },
      { cmd: "terraform apply tfplan", desc: "Применить именно сохранённый план без расхождений" },
      { cmd: "terraform state list && terraform state show <addr>", desc: "Посмотреть все ресурсы в state и параметры конкретного ресурса" },
      { cmd: "terraform import aws_s3_bucket.logs my-existing-bucket", desc: "Взять существующий облачный ресурс под управление Terraform" }
    ]
  },
  {
    id: "cs-k8s",
    topic: "Kubernetes",
    icon: "☸️",
    title: "Kubernetes & Helm: kubectl-шпаргалка",
    subtitle: "Оркестрация и отладка кластера",
    items: [
      { cmd: "kubectl get pods,svc,ing -n prod -o wide", desc: "Поды, сервисы и Ingress в namespace prod с IP и нодами" },
      { cmd: "kubectl describe pod <pod> -n prod", desc: "События (Events), причины Pending / CrashLoopBackOff / OOMKilled" },
      { cmd: "kubectl logs <pod> -c app --previous --tail=100", desc: "Логи упавшего контейнера до перезапуска" },
      { cmd: "kubectl exec -it <pod> -n prod -- sh", desc: "Интерактивный shell внутри контейнера пода" },
      { cmd: "kubectl rollout status deploy/api && kubectl rollout undo deploy/api", desc: "Контроль выкатки Deployment и мгновенный откат на прошлую ревизию" },
      { cmd: "kubectl top pods -n prod --sort-by=memory", desc: "Текущее потребление CPU и памяти подами (требует metrics-server)" },
      { cmd: "helm upgrade --install shop ./chart -n prod -f values-prod.yaml --atomic", desc: "Установить/обновить Helm-релиз с автооткатом при ошибке" }
    ]
  },
  {
    id: "cs-db-obs",
    topic: "БД и Наблюдаемость",
    icon: "📊",
    title: "PostgreSQL, Redis, PromQL и LogQL",
    subtitle: "Данные, метрики и логи в продакшне",
    items: [
      { cmd: "pg_dump -Fc -U postgres appdb > appdb.dump", desc: "Логический бэкап PostgreSQL в сжатом custom-формате" },
      { cmd: "SELECT pid, state, now()-query_start AS dur, query FROM pg_stat_activity WHERE state != 'idle';", desc: "Найти долгие активные SQL-запросы в PostgreSQL" },
      { cmd: "redis-cli INFO memory && redis-cli SLOWLOG GET 10", desc: "Использование памяти и 10 самых медленных команд Redis" },
      { cmd: "sum(rate(http_requests_total{status=~\"5..\"}[5m])) / sum(rate(http_requests_total[5m]))", desc: "PromQL: доля 5xx-ошибок (Error Rate) за 5 минут" },
      { cmd: "histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))", desc: "PromQL: 95-й перцентиль задержки ответа (p95 Latency)" },
      { cmd: "sum by (service) (count_over_time({env=\"prod\"} |= \"ERROR\" [5m]))", desc: "LogQL: количество ошибок по сервисам за последние 5 минут" }
    ]
  }
];
