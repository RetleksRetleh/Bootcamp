# Структура проекта DevOps Bootcamp (полная программа)

Платформа работает полностью локально без Node.js/Docker/Python — открывается через `start-local.bat` (`http://localhost:8765/`) или напрямую через `index.html`.

## Файлы проекта

- `index.html` — 5 вкладок: **Программа (17 модулей, 2 колонки)**, **Обучение**, **Полигон**, **База вопросов**, **Словарь**.
- `styles.css` — тёмная тема (`#0B0D0C`, `#56FEAE`), полноэкранный правый терминал, split-screen IDE для практик и 2-колоночный макет программы.
- `engine/simulator.js` — виртуальный stateful-симулятор Linux/DevOps CLI (файлы, права, пайпы `|`, цепочки `&&`, `$(...)`, `which`/`type`/`$PATH`, `nano`/`vim`, `tar`/`apt`/`useradd`/`lsblk`/`mount`/`systemctl`/`journalctl`, `ss`/`dig`/`traceroute`/`curl`/`ufw`/`iptables`, `nginx -t`, `git`, `docker`/`compose`/`trivy`, `ansible`/`vault`, `terraform`, `kubectl`/`helm`, `psql`/`pg_dump`/`redis-cli`, `promql`/`logql`).
- `engine/storage.js` — сохранение прогресса в `localStorage` + экспорт бэкапа в JSON.
- `engine/app.js` — контроллер всех экранов, живого терминала в теории (`▶ Запустить`), тестов и автопроверки.
- `data/m01_m03.js` — Модули `01` Старт, `02` Linux основы (24 урока), `03` Linux сервер (16 уроков).
- `data/m04_m06.js` — Модули `04` Сети (17 уроков), `05` Nginx (13 уроков), `06` Git (15 уроков).
- `data/m07_m09.js` — Модули `07` Docker (12 уроков), `08` Docker Compose (11 уроков), `09` CI/CD (16 уроков).
- `data/m10_m12.js` — Модули `10` Ansible (14 уроков), `11` Terraform (13 уроков), `12` Kubernetes основы (14 уроков).
- `data/m13_m14.js` — Модули `13` Kubernetes продвинутый (17 уроков), `14` PostgreSQL и Redis (20 уроков).
- `data/m15_m17.js` — Модули `15` Prometheus и Grafana (16 уроков), `16` Loki и Grafana (13 уроков), `17` Как найти работу в DevOps (12 уроков и игр).
- `data/poligon.js` — 12 боевых тикетов-инцидентов продакшна.
- `data/interviews.js` — 40 вопросов с реальных техсобесов с критериями интервьюера.
