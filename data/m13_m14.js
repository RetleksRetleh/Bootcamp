window.BOOTCAMP_M13_M14 = [
  {
    id: "m13",
    num: "13",
    title: "Kubernetes: продвинутый",
    interviewTopic: "Kubernetes",
    lessons: [
      {
        id: "m13-l01-probes-theory",
        kind: "theory",
        category: "Kubernetes Pro · Теория",
        title: "Пробы: liveness, readiness, startup",
        durationMin: 16,
        steps: [
          {
            title: "Почему статус Running не означает, что сервис жив",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Когда `kubectl get pods` показывает статус `Running`, это значит лишь одно: главный процесс внутри контейнера не упал с ошибкой. Но приложение на Go, Java или Python может войти в deadlock, исчерпать пул потоков или ещё 40 секунд прогревать кэш при старте — клиентские запросы при этом будут уходить в пустоту и сыпаться 502/504 ошибками." },
              { type: "paragraph", text: "Чтобы **kubelet** точно знал, когда контейнер прогрелся, когда на него можно направлять трафик, а когда его пора перезапустить, в Kubernetes есть три независимых механизма — **пробы (Probes)**." },
              {
                type: "visual-files",
                title: "Три типа проб и реакция Kubernetes",
                variant: "mint",
                rows: [
                  { name: "startupProbe", note: "Ждёт, пока тяжёлое приложение впервые поднимется (отключает liveness/readiness до первого успеха)", status: "" },
                  { name: "readinessProbe", note: "Провал → Pod убирается из Endpoints Service (трафик не идёт, но контейнер НЕ убивают)", status: "good" },
                  { name: "livenessProbe", note: "Провал → kubelet убивает и перезапускает зависший контейнер (растёт счётчик RESTARTS)", status: "bad" }
                ]
              }
            ]
          },
          {
            title: "Способы проверок и настройка таймингов",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Каждую пробу можно выполнить тремя способами: **`httpGet`** (успехом считаются коды `200–399`), **`tcpSocket`** (успешное TCP-рукопожатие — удобно для баз и брокеров) и **`exec`** (запуск команды внутри контейнера, успех — код возврата `0`)." },
              { type: "code", lang: "yaml", runnable: false, code: "containers:\n  - name: orders-api\n    image: registry.local/orders-api:2.4.1\n    ports:\n      - containerPort: 8080\n    startupProbe:\n      httpGet:\n        path: /livez\n        port: 8080\n      failureThreshold: 30    # 30 * 5s = до 150 сек на старт\n      periodSeconds: 5\n    readinessProbe:\n      httpGet:\n        path: /readyz\n        port: 8080\n      periodSeconds: 5\n      timeoutSeconds: 2\n      failureThreshold: 3\n    livenessProbe:\n      httpGet:\n        path: /livez\n        port: 8080\n      periodSeconds: 10\n      timeoutSeconds: 2\n      failureThreshold: 3" },
              {
                type: "list",
                items: [
                  "`periodSeconds` — как часто kubelet повторяет проверку (обычно 5–10 с);",
                  "`timeoutSeconds` — сколько ждать ответа, прежде чем считать попытку провальной (по умолчанию 1 с — часто мало под нагрузкой);",
                  "`failureThreshold` — сколько подряд провалов нужно для срабатывания (защищает от случайного единичного тормоза);",
                  "`startupProbe` заменяет устаревший огромный `initialDelaySeconds`: быстрый старт пройдёт за 3 секунды, а медленный получит запас до 2–3 минут."
                ]
              }
            ]
          },
          {
            title: "Главная ловушка: проверка базы данных в livenessProbe",
            estMin: 4,
            blocks: [
              { type: "case", title: "Из практики: каскадный суицид микросервисов", text: "Команда вывела на один эндпоинт `/health` проверку подключения к PostgreSQL и указала его сразу в `readinessProbe` и `livenessProbe`. Однажды во время failover база была недоступна 15 секунд. Сначала трафик корректно снялся, а через 30 секунд `livenessProbe` начал массово убивать все 40 подов API! Когда база вернулась, вместо обработки заказов все 40 подов одновременно стартовали, прогревали пулы и снова положили PostgreSQL шквалом коннектов." },
              { type: "callout", variant: "warn", title: "Золотое правило разделения эндпоинтов", text: "`livenessProbe` (`/livez`) должен проверять **только** живость самого процесса (отвечает ли HTTP-сервер, не завис ли event loop). Проверку PostgreSQL, Redis и внешних API размещают **исключительно** в `readinessProbe` (`/readyz`), чтобы при сбое зависимости Pod просто перестал получать трафик, а не уходил в `CrashLoopBackOff`." }
            ]
          },
          {
            title: "Диагностика проб в кластере и словарик",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Когда проба падает, в `kubectl get pods` видна колонка `READY 0/1` (провал `readinessProbe`) или растущее число `RESTARTS` (провал `livenessProbe`). Точную причину (`Liveness probe failed: HTTP probe failed with statuscode: 500`) всегда смотрите в `kubectl describe pod <name>` и событиях кластера:" },
              { type: "code", lang: "bash", code: "kubectl get pods\nkubectl get events" },
              {
                type: "glossary",
                items: [
                  { term: "startupProbe", desc: "Однократная стартовая проверка: блокирует liveness и readiness, пока приложение не инициализируется." },
                  { term: "readinessProbe", desc: "Управляет включением Pod в Endpoints Service; при провале трафик на Pod не отправляется." },
                  { term: "livenessProbe", desc: "Обнаруживает зависание процесса и инициирует перезапуск контейнера через kubelet." },
                  { term: "Endpoints", desc: "Список IP-адресов готовых (`Ready`) Подов, на которые Service балансирует трафик." },
                  { term: "CrashLoopBackOff", desc: "Состояние, когда контейнер постоянно падает (в том числе из-за livenessProbe), а kubelet наращивает паузу перед рестартом." }
                ]
              }
            ]
          }
        ]
      },
      {
        id: "m13-l02-probes-practice",
        kind: "practice",
        category: "Kubernetes Pro · Практика",
        title: "Практика: пробы для сервиса",
        durationMin: 8,
        lab: {
          goal: "Найти причину падения `orders-api`, переключить `livenessProbe` на `/livez`, добавить `readinessProbe` на `/readyz` и применить исправленный манифест.",
          briefing: "После деплоя сервис `orders-api` в `/home/devops/probes` ушёл в `CrashLoopBackOff`.\n\n1. Проверьте статус и события упавшего пода: `kubectl get pods` и `kubectl describe pod orders-api-bad`.\n2. В файле `deploy.yaml` переключите путь `livenessProbe` с `/health-db` на `/livez` (`sed -i` или `nano`) и добавьте `readinessProbe` с проверкой `/readyz`.\n3. Примените манифест (`kubectl apply -f deploy.yaml`) и убедитесь, что обе реплики `orders-api` в статусе `Running`.",
          hints: [
            "`kubectl get pods` и `kubectl describe pod orders-api-bad` покажут ошибку liveness-пробы.",
            "`sed -i 's/health-db/livez/g' deploy.yaml` переключит livenessProbe на `/livez`.",
            "Добавьте блок readinessProbe: `echo '          readinessProbe:' >> deploy.yaml` и `echo '            httpGet: { path: /readyz, port: 8080 }' >> deploy.yaml`, затем `kubectl apply -f deploy.yaml`."
          ],
          solution: "kubectl get pods\nkubectl describe pod orders-api-bad\nsed -i 's/health-db/livez/g' deploy.yaml\necho '          readinessProbe:' >> deploy.yaml\necho '            httpGet: { path: /readyz, port: 8080 }' >> deploy.yaml\nkubectl apply -f deploy.yaml\nkubectl get pods",
          envSpec: {
            hostname: "k8s-ops-01",
            initialCwd: "/home/devops/probes",
            initialFiles: {
              "/home/devops/probes/deploy.yaml": "apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: orders-api\nspec:\n  replicas: 2\n  template:\n    spec:\n      containers:\n        - name: api\n          image: orders-api:2.4.1\n          livenessProbe:\n            httpGet:\n              path: /health-db\n              port: 8080"
            },
            k8s: {
              nodes: [
                { name: "k8s-cp-01", status: "Ready", roles: "control-plane", version: "v1.30.2" },
                { name: "k8s-wk-01", status: "Ready", roles: "worker", version: "v1.30.2" }
              ],
              namespaces: ["default", "kube-system"],
              deployments: [
                { name: "orders-api", replicas: 2, readyReplicas: 0, image: "orders-api:2.4.1", age: "6m" }
              ],
              pods: [
                {
                  name: "orders-api-bad",
                  image: "orders-api:2.4.1",
                  ready: "0/1",
                  status: "CrashLoopBackOff",
                  restarts: 5,
                  age: "6m",
                  events: [
                    "  Warning  Unhealthy  2m  Liveness probe failed: GET /health-db returned 503 (DB timeout)",
                    "  Normal   Killing    2m  Container api failed liveness probe, will be restarted"
                  ]
                }
              ],
              services: [
                { name: "orders-api-svc", ns: "default", type: "ClusterIP", clusterIp: "10.96.20.10", ports: "8080/TCP" }
              ],
              ingresses: [], configmaps: [], secrets: [], pvcs: [], hpas: [], rbac: [], helmReleases: []
            }
          },
          checks: [
            { label: "Проведена диагностика пода через kubectl describe pod", check: (e) => e.history.some((c) => c.includes("kubectl describe")) },
            { label: "В deploy.yaml livenessProbe переведён на /livez и добавлена readinessProbe (/readyz)", check: (e) => { const f = e.files["/home/devops/probes/deploy.yaml"] || ""; return f.includes("/livez") && !f.includes("/health-db") && f.includes("readinessProbe") && f.includes("/readyz"); } },
            { label: "Deployment orders-api обновлён и обе реплики Running (2/2)", check: (e) => e.k8s.deployments.some((d) => d.name === "orders-api" && d.replicas === 2 && d.readyReplicas === 2) }
          ]
        }
      },
      {
        id: "m13-l03-resources-hpa-theory",
        kind: "theory",
        category: "Kubernetes Pro · Теория",
        title: "Ресурсы: requests, limits и автомасштабирование",
        durationMin: 18,
        steps: [
          {
            title: "Requests vs Limits: как CPU и память ведут себя по-разному",
            estMin: 5,
            blocks: [
              { type: "paragraph", text: "В Kubernetes у каждого контейнера есть два уровня ресурсов: **`requests`** (гарантированный минимум, который `kube-scheduler` резервирует на ноде при размещении Пода) и **`limits`** (жёсткий потолок потребления через Linux cgroups)." },
              { type: "paragraph", text: "CPU измеряется в ядрах или милликорах (`1000m = 1 vCPU`, `250m = 0.25 ядра`), а память — в двоичных единицах (`Mi`, `Gi`). Ключевое отличие ресурсов в том, что **CPU сжимаемый**, а **RAM — нет**: при превышении `limits.cpu` ядро просто притормаживает процесс (**CPU throttling**), а при выходе за `limits.memory` ядро мгновенно убивает процесс с кодом **137 (`OOMKilled`)**." },
              { type: "code", lang: "yaml", runnable: false, code: "resources:\n  requests:\n    cpu: \"250m\"\n    memory: \"256Mi\"\n  limits:\n    cpu: \"500m\"\n    memory: \"512Mi\"" }
            ]
          },
          {
            title: "Классы QoS и кого kubelet выселит первым",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "На основе ваших `requests` и `limits` Kubernetes автоматически присваивает Поду класс качества обслуживания (**QoS — Quality of Service**). Когда на ноде заканчивается память, `kubelet` и OOM Killer начинают выселять поды строго по приоритету QoS:" },
              {
                type: "visual-files",
                title: "Классы QoS (от самого защищённого к первому на вылет)",
                variant: "mint",
                rows: [
                  { name: "Guaranteed", note: "requests == limits по CPU и RAM у всех контейнеров (идеально для БД и критичного prod)", status: "good" },
                  { name: "Burstable", note: "requests < limits или задана только часть параметров (стандарт для веб-API)", status: "" },
                  { name: "BestEffort", note: "Не заданы ни requests, ни limits — первый кандидат на выселение при нехватке RAM", status: "bad" }
                ]
              },
              { type: "case", title: "Из практики: сосед-прожора (Noisy Neighbor)", text: "Разработчики выкатили аналитический воркер без `requests` и `limits`. Ночью отчёт загрузил в память 12 ГБ CSV-файлов, выел всю RAM воркер-ноды и спровоцировал `Evicted` у соседних платёжных подов. После инцидента команда включила `LimitRange` (дефолтные лимиты на каждый контейнер) и `ResourceQuota` на весь Namespace." }
            ]
          },
          {
            title: "Автомасштабирование: HPA, VPA и Cluster Autoscaler",
            estMin: 5,
            blocks: [
              { type: "paragraph", text: "**HorizontalPodAutoscaler (HPA)** периодически опрашивает `metrics-server` (или кастомные метрики Prometheus) и меняет `replicas` у Deployment по формуле: `desiredReplicas = ceil(currentReplicas * (currentUtilization / targetUtilization))`." },
              { type: "code", lang: "yaml", runnable: false, code: "apiVersion: autoscaling/v2\nkind: HorizontalPodAutoscaler\nmetadata:\n  name: catalog-api-hpa\nspec:\n  scaleTargetRef:\n    apiVersion: apps/v1\n    kind: Deployment\n    name: catalog-api\n  minReplicas: 2\n  maxReplicas: 10\n  metrics:\n    - type: Resource\n      resource:\n        name: cpu\n        target:\n          type: Utilization\n          averageUtilization: 70" },
              { type: "callout", variant: "warn", title: "Почему HPA показывает <unknown>/70%?", text: "HPA вычисляет процент загрузки CPU **относительно `requests.cpu`**, а не `limits.cpu`! Если в Deployment не указан `resources.requests.cpu` (или не установлен `metrics-server`), HPA не сможет рассчитать утилизацию и вообще не будет масштабировать поды." }
            ]
          },
          {
            title: "Инспекция автоскейлера и словарик",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Для горизонтального роста не забывайте про запас на уровне узлов: HPA добавляет Поды, а когда на нодах кончаются свободные `requests`, в дело вступает **Cluster Autoscaler** (или **Karpenter**), заказывая новые ВМ в облаке." },
              { type: "code", lang: "bash", code: "kubectl get nodes\nkubectl get deploy\nkubectl get hpa" },
              {
                type: "glossary",
                items: [
                  { term: "requests", desc: "Минимально гарантированные ресурсы для планировщика `kube-scheduler` и расчёта процентов в HPA." },
                  { term: "limits", desc: "Верхний предел потребления контейнера (cgroups): throttling по CPU и OOMKilled по RAM." },
                  { term: "OOMKilled (Exit 137)", desc: "Принудительное завершение контейнера ядром Linux (SIGKILL = 128 + 9) при превышении лимита памяти." },
                  { term: "HPA", desc: "HorizontalPodAutoscaler — автоматически меняет количество реплик Подов по нагрузке CPU/RAM или RPS." },
                  { term: "LimitRange / ResourceQuota", desc: "Политики Namespace, задающие лимиты по умолчанию и суммарный бюджет ресурсов команды." }
                ]
              }
            ]
          }
        ]
      },
      {
        id: "m13-l04-resources-hpa-practice",
        kind: "practice",
        category: "Kubernetes Pro · Практика",
        title: "Практика: ресурсы сервиса",
        durationMin: 8,
        lab: {
          goal: "Диагностировать OOMKilled у `catalog-api`, увеличить `limits.memory` до `256Mi`, переприменить Deployment и подключить `HPA`.",
          briefing: "Сервис `catalog-api` в `/home/devops/resources` постоянно перезапускается под нагрузкой.\n\n1. Посмотрите поды и причину падения: `kubectl get pods` и `kubectl describe pod catalog-api-oom`.\n2. В `deploy.yaml` увеличьте лимит памяти с `64Mi` до `256Mi` (`sed -i` или `nano`).\n3. Примените `kubectl apply -f deploy.yaml` и автоскейлер `kubectl apply -f hpa.yaml`, затем проверьте `kubectl get hpa`.",
          hints: [
            "`kubectl describe pod catalog-api-oom` покажет `Last State: Terminated (Reason: OOMKilled, Exit Code: 137)`.",
            "`sed -i 's/64Mi/256Mi/g' deploy.yaml` увеличит лимит памяти.",
            "`kubectl apply -f deploy.yaml`, `kubectl apply -f hpa.yaml` и `kubectl get hpa`."
          ],
          solution: "kubectl get pods\nkubectl describe pod catalog-api-oom\nsed -i 's/64Mi/256Mi/g' deploy.yaml\nkubectl apply -f deploy.yaml\nkubectl apply -f hpa.yaml\nkubectl get hpa",
          envSpec: {
            hostname: "k8s-ops-01",
            initialCwd: "/home/devops/resources",
            initialFiles: {
              "/home/devops/resources/deploy.yaml": "apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: catalog-api\nspec:\n  replicas: 2\n  template:\n    spec:\n      containers:\n        - name: catalog\n          image: catalog-api:1.8.0\n          resources:\n            requests:\n              cpu: 100m\n              memory: 64Mi\n            limits:\n              cpu: 300m\n              memory: 64Mi",
              "/home/devops/resources/hpa.yaml": "apiVersion: autoscaling/v2\nkind: HorizontalPodAutoscaler\nmetadata:\n  name: catalog-api-hpa\nspec:\n  scaleTargetRef:\n    apiVersion: apps/v1\n    kind: Deployment\n    name: catalog-api\n  minReplicas: 2\n  maxReplicas: 8"
            },
            k8s: {
              nodes: [{ name: "k8s-wk-01", status: "Ready", roles: "worker", version: "v1.30.2" }],
              namespaces: ["default", "kube-system"],
              deployments: [{ name: "catalog-api", replicas: 2, readyReplicas: 0, image: "catalog-api:1.8.0", age: "9m" }],
              pods: [
                {
                  name: "catalog-api-oom",
                  image: "catalog-api:1.8.0",
                  ready: "0/1",
                  status: "OOMKilled",
                  restarts: 7,
                  age: "9m",
                  events: [
                    "  Warning  OOMKilling  1m  Memory cgroup out of memory: Killed process (Exit Code 137)",
                    "  Warning  BackOff     30s Back-off restarting failed container catalog"
                  ]
                }
              ],
              services: [{ name: "catalog-svc", ns: "default", type: "ClusterIP", clusterIp: "10.96.31.4", ports: "80/TCP" }],
              ingresses: [], configmaps: [], secrets: [], pvcs: [], hpas: [], rbac: [], helmReleases: []
            }
          },
          checks: [
            { label: "Причина OOMKilled изучена через kubectl describe pod", check: (e) => e.history.some((c) => c.includes("kubectl describe")) },
            { label: "Лимит памяти в deploy.yaml увеличен до 256Mi и catalog-api работает (2/2)", check: (e) => (e.files["/home/devops/resources/deploy.yaml"] || "").includes("256Mi") && e.k8s.deployments.some((d) => d.name === "catalog-api" && d.readyReplicas === 2) },
            { label: "Подключён HPA catalog-api-hpa и проверен через kubectl get hpa", check: (e) => (e.k8s.hpas || []).some((h) => h.name === "catalog-api-hpa") && e.history.some((c) => c.includes("kubectl get hpa")) }
          ]
        }
      },
      {
        id: "m13-l05-volumes-theory",
        kind: "theory",
        category: "Kubernetes Pro · Теория",
        title: "Тома: данные, которые переживают под",
        durationMin: 16,
        steps: [
          {
            title: "Эфемерная файловая система Пода и временные тома",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Файловая система внутри контейнера живёт ровно столько, сколько сам контейнер. При перезапуске из-за `OOMKilled` или переносе Пода на другую воркер-ноду все файлы, записанные в локальный `/tmp` или `/var/lib/data`, исчезают бесследно." },
              { type: "paragraph", text: "Для временного обмена файлами между контейнерами одного Пода (например, основной сервис + сайдкар) используют том **`emptyDir`** — он переживает рестарт контейнера, но удаляется вместе с Подом. Для хранения данных, которые обязаны пережить пересоздание Пода и переезд на другую ноду, нужна подсистема **Persistent Volumes**." }
            ]
          },
          {
            title: "PV, PVC, StorageClass и режимы доступа",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Kubernetes разделяет «железо» и «запрос приложения»: администратор настраивает **`StorageClass`** (например, быстрые SSD-диски в облаке через CSI-драйвер), а разработчик описывает **`PersistentVolumeClaim (PVC)`** — заявку на объём и режим доступа. Контроллер автоматически создаёт сетевой диск **`PersistentVolume (PV)`** и привязывает его к PVC (`Bound`)." },
              {
                type: "visual-files",
                title: "Режимы доступа (AccessModes) к томам",
                variant: "mint",
                rows: [
                  { name: "ReadWriteOnce (RWO)", note: "Чтение и запись с одной ноды (облачные блочные диски EBS / Yandex Disk, БД)", status: "good" },
                  { name: "ReadOnlyMany (ROX)", note: "Только чтение сразу с множества нод (статические ассеты, ML-модели)", status: "" },
                  { name: "ReadWriteMany (RWX)", note: "Общая запись с разных нод одновременно (NFS, CephFS, S3-шлюзы)", status: "" }
                ]
              },
              { type: "code", lang: "yaml", runnable: false, code: "apiVersion: v1\nkind: PersistentVolumeClaim\nmetadata:\n  name: media-pvc\nspec:\n  storageClassName: fast-ssd\n  accessModes:\n    - ReadWriteOnce\n  resources:\n    requests:\n      storage: 20Gi" }
            ]
          },
          {
            title: "ReclaimPolicy (Retain vs Delete) и ловушка удаления PVC",
            estMin: 4,
            blocks: [
              { type: "case", title: "Из практики: одна команда стерла 400 ГБ пользовательских файлов", text: "В `StorageClass` по умолчанию стоял параметр `reclaimPolicy: Delete`. Во время уборки тестовых манифестов инженер случайно выполнил `kubectl delete -f pvc.yaml` не в том контексте кластера. Облачный CSI-драйвер послушно удалил и сам сетевой диск вместе с данными за 3 секунды! Для критичных данных и баз всегда используйте `reclaimPolicy: Retain`." },
              { type: "callout", variant: "warn", title: "WaitForFirstConsumer в мультизонных кластерах", text: "Задавайте в `StorageClass` параметр `volumeBindingMode: WaitForFirstConsumer`. Тогда облачный диск создастся именно в той зоне доступности (AZ), куда `kube-scheduler` поселил Pod — иначе Pod зависнет в `Pending` из-за невозможности примонтировать диск из другой зоны." }
            ]
          },
          {
            title: "Проверка PVC в кластере и словарик",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Проверить статус привязки томов (`Bound` или `Pending`) и события CSI-драйвера можно двумя командами:" },
              { type: "code", lang: "bash", code: "kubectl get pvc\nkubectl get events" },
              {
                type: "glossary",
                items: [
                  { term: "PersistentVolume (PV)", desc: "Кластерный ресурс реального хранилища (облачный диск, NFS, Ceph), независимый от жизненного цикла Пода." },
                  { term: "PersistentVolumeClaim (PVC)", desc: "Заявка приложения на определённый объём, класс хранилища и режим доступа (RWO/RWX)." },
                  { term: "StorageClass", desc: "Шаблон динамического создания дисков через CSI-драйвер (тип диска, IOPS, ReclaimPolicy)." },
                  { term: "ReclaimPolicy", desc: "Что делать с диском после удаления PVC: `Retain` (сохранить данные) или `Delete` (удалить диск в облаке)." }
                ]
              }
            ]
          }
        ]
      },
      {
        id: "m13-l06-volumes-practice",
        kind: "practice",
        category: "Kubernetes Pro · Практика",
        title: "Практика: данные сервиса",
        durationMin: 7,
        lab: {
          goal: "Увеличить запрашиваемый объём в `pvc.yaml` до `20Gi`, создать PVC `media-pvc`, развернуть `media-api` и проверить статус тома.",
          briefing: "Сервису `media-api` в `/home/devops/storage` нужен постоянный диск на `20Gi`, но в шаблоне `pvc.yaml` указан `1Gi`.\n\n1. В файле `pvc.yaml` измените `storage: 1Gi` на `storage: 20Gi`.\n2. Примените манифесты: `kubectl apply -f pvc.yaml` и `kubectl apply -f deploy.yaml`.\n3. Проверьте привязку тома (`kubectl get pvc`) и запуск подов (`kubectl get pods`).",
          hints: [
            "`sed -i 's/1Gi/20Gi/g' pvc.yaml`",
            "`kubectl apply -f pvc.yaml` и `kubectl apply -f deploy.yaml`",
            "`kubectl get pvc` и `kubectl get pods`"
          ],
          solution: "sed -i 's/1Gi/20Gi/g' pvc.yaml\nkubectl apply -f pvc.yaml\nkubectl apply -f deploy.yaml\nkubectl get pvc\nkubectl get pods",
          envSpec: {
            hostname: "k8s-ops-01",
            initialCwd: "/home/devops/storage",
            initialFiles: {
              "/home/devops/storage/pvc.yaml": "apiVersion: v1\nkind: PersistentVolumeClaim\nmetadata:\n  name: media-pvc\nspec:\n  storageClassName: fast-ssd\n  accessModes:\n    - ReadWriteOnce\n  resources:\n    requests:\n      storage: 1Gi",
              "/home/devops/storage/deploy.yaml": "apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: media-api\nspec:\n  replicas: 2\n  template:\n    spec:\n      containers:\n        - name: media\n          image: media-api:1.2.0\n          volumeMounts:\n            - name: uploads\n              mountPath: /data/uploads\n      volumes:\n        - name: uploads\n          persistentVolumeClaim:\n            claimName: media-pvc"
            },
            k8s: {
              nodes: [{ name: "k8s-wk-01", status: "Ready", roles: "worker", version: "v1.30.2" }],
              namespaces: ["default", "kube-system"],
              deployments: [],
              pods: [],
              services: [{ name: "kubernetes", ns: "default", type: "ClusterIP", clusterIp: "10.96.0.1", ports: "443/TCP" }],
              ingresses: [], configmaps: [], secrets: [], pvcs: [], hpas: [], rbac: [], helmReleases: []
            }
          },
          checks: [
            { label: "В pvc.yaml запрошено 20Gi и создан PVC media-pvc", check: (e) => (e.files["/home/devops/storage/pvc.yaml"] || "").includes("20Gi") && (e.k8s.pvcs || []).some((p) => p.name === "media-pvc") },
            { label: "Deployment media-api развёрнут и обе реплики Running", check: (e) => e.k8s.deployments.some((d) => d.name === "media-api" && d.readyReplicas === 2) },
            { label: "Статус тома проверен командой kubectl get pvc", check: (e) => e.history.some((c) => c.includes("kubectl get pvc")) }
          ]
        }
      },
      {
        id: "m13-l07-ingress-theory",
        kind: "theory",
        category: "Kubernetes Pro · Теория",
        title: "Вход снаружи: Ingress и Gateway API",
        durationMin: 18,
        videos: [
          { title: "СЕТЬ В KUBERNETES", url: "https://www.youtube.com/watch?v=1MlOpq06kg0" }
        ],
        steps: [
          {
            title: "Зачем нужен L7-вход поверх ClusterIP и LoadBalancer",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Если у вас 30 микросервисов и вы откроете каждый через `Service` типа `LoadBalancer`, облако создаст 30 платных внешних балансировщиков с 30 разными IP-адресами, а сертификаты TLS придётся настраивать в 30 местах. **Ingress** решает задачу элегантно: снаружи стоит **один** L7-контроллер, который принимает трафик на порты 80/443, завершает HTTPS и раскладывает запросы по внутренним `ClusterIP`-сервисам по домену (`Host`) и пути (`/api`, `/`)." },
              {
                type: "visual-files",
                title: "Сравнение способов публикации сервисов",
                variant: "mint",
                rows: [
                  { name: "ClusterIP", note: "Только внутри кластера (фундамент для всех внутренних микросервисов)", status: "" },
                  { name: "NodePort / LoadBalancer", note: "L4-уровень (TCP/UDP): удобно для самого Ingress Controller или внешних БД", status: "" },
                  { name: "Ingress / Gateway API", note: "L7-уровень (HTTP/HTTPS): единый IP, виртуальные хосты, пути, TLS, редиректы", status: "good" }
                ]
              }
            ]
          },
          {
            title: "Ingress Controller, маршрутизация и автоматический TLS (cert-manager)",
            estMin: 5,
            blocks: [
              { type: "paragraph", text: "Сам по себе YAML-объект `Ingress` ничего не делает — это лишь набор правил. Реальный трафик пропускает установленный в кластере **Ingress Controller** (чаще всего `ingress-nginx`, `Traefik` или `Envoy`). А автоматический выпуск и продление бесплатных Let's Encrypt сертификатов берёт на себя **`cert-manager`**: достаточно добавить аннотацию `cert-manager.io/cluster-issuer` и блок `tls:`." },
              { type: "code", lang: "yaml", runnable: false, code: "apiVersion: networking.k8s.io/v1\nkind: Ingress\nmetadata:\n  name: shop-ingress\n  annotations:\n    cert-manager.io/cluster-issuer: letsencrypt-prod\nspec:\n  ingressClassName: nginx\n  tls:\n    - hosts: [shop.prod.local]\n      secretName: shop-tls-cert\n  rules:\n    - host: shop.prod.local\n      http:\n        paths:\n          - path: /api\n            pathType: Prefix\n            backend:\n              service:\n                name: api-svc\n                port: { number: 8080 }\n          - path: /\n            pathType: Prefix\n            backend:\n              service:\n                name: web-svc\n                port: { number: 80 }" }
            ]
          },
          {
            title: "Gateway API: современный стандарт на смену Ingress",
            estMin: 5,
            blocks: [
              { type: "paragraph", text: "У классического `Ingress` есть ограничение: всё, что выходит за рамки простого host/path (таймауты, canary-веса, заголовки, TCP/gRPC), приходится писать нестандартными аннотациями конкретного контроллера. Новый стандарт **Gateway API** разделяет ответственность между командами:" },
              {
                type: "list",
                items: [
                  "**`GatewayClass`** — выбирает движок (Envoy Gateway, Cilium, NGINX Gateway Fabric);",
                  "**`Gateway`** — настраивается платформенной командой (порты 80/443, TLS-сертификаты, внешние IP);",
                  "**`HTTPRoute`** — создаётся разработчиками в своих Namespace (пути, фильтры заголовков, канареечное деление трафика 90% / 10%)."
                ]
              },
              { type: "case", title: "Из практики: конфликт путей и 502 от Ingress", text: "При переезде на NGINX Ingress одна команда забыла указать `ingressClassName: nginx` — контроллер проигнорировал манифест, и домен отдавал `404 default backend`. Вторая частая ошибка — несоответствие `service.port.number` в Ingress и порта в `Service`, что моментально даёт `502 Bad Gateway`." }
            ]
          },
          {
            title: "Проверка маршрутов и словарик",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "После применения `Ingress` проверьте, что ему присвоен внешний адрес (`ADDRESS`) и что целевые `Service` существуют в том же Namespace:" },
              { type: "code", lang: "bash", code: "kubectl get svc\nkubectl get ing" },
              {
                type: "glossary",
                items: [
                  { term: "Ingress", desc: "L7-манифест маршрутизации HTTP/HTTPS трафика по доменам и путям к внутренним Service." },
                  { term: "Ingress Controller", desc: "Прокси-сервер (NGINX, Traefik, Envoy), который следит за объектами Ingress и реально обрабатывает трафик." },
                  { term: "cert-manager", desc: "Контроллер Kubernetes, автоматически выпускающий и обновляющий TLS-сертификаты (Let's Encrypt / Vault)." },
                  { term: "Gateway API", desc: "Ролевая модель L4/L7-маршрутизации нового поколения (`GatewayClass`, `Gateway`, `HTTPRoute`)." }
                ]
              }
            ]
          }
        ]
      },
      {
        id: "m13-l08-ingress-practice",
        kind: "practice",
        category: "Kubernetes Pro · Практика",
        title: "Практика: один адрес сервиса",
        durationMin: 7,
        lab: {
          goal: "Развернуть внутренние сервисы `web-svc` и `api-svc`, настроить боевой домен `shop.prod.local` в `ingress.yaml` и применить маршрут.",
          briefing: "Объединяем фронтенд (`/`) и бэкенд (`/api`) под одним адресом в `/home/devops/ingress`.\n\n1. Примените оба внутренних сервиса: `kubectl apply -f svc-web.yaml` и `kubectl apply -f svc-api.yaml`.\n2. В файле `ingress.yaml` замените тестовый домен `shop.dev.local` на боевой `shop.prod.local`.\n3. Примените `kubectl apply -f ingress.yaml` и проверьте таблицу маршрутов через `kubectl get ingress`.",
          hints: [
            "`kubectl apply -f svc-web.yaml` и `kubectl apply -f svc-api.yaml`",
            "`sed -i 's/shop.dev.local/shop.prod.local/g' ingress.yaml`",
            "`kubectl apply -f ingress.yaml` и `kubectl get ingress`"
          ],
          solution: "kubectl apply -f svc-web.yaml\nkubectl apply -f svc-api.yaml\nsed -i 's/shop.dev.local/shop.prod.local/g' ingress.yaml\nkubectl apply -f ingress.yaml\nkubectl get ingress",
          envSpec: {
            hostname: "k8s-ops-01",
            initialCwd: "/home/devops/ingress",
            initialFiles: {
              "/home/devops/ingress/svc-web.yaml": "apiVersion: v1\nkind: Service\nmetadata:\n  name: web-svc\nspec:\n  ports:\n    - port: 80",
              "/home/devops/ingress/svc-api.yaml": "apiVersion: v1\nkind: Service\nmetadata:\n  name: api-svc\nspec:\n  ports:\n    - port: 8080",
              "/home/devops/ingress/ingress.yaml": "apiVersion: networking.k8s.io/v1\nkind: Ingress\nmetadata:\n  name: shop-ingress\nspec:\n  ingressClassName: nginx\n  rules:\n    - host: shop.dev.local\n      http:\n        paths:\n          - path: /api\n            pathType: Prefix\n            backend:\n              service:\n                name: api-svc\n                port:\n                  number: 8080\n          - path: /\n            pathType: Prefix\n            backend:\n              service:\n                name: web-svc\n                port:\n                  number: 80"
            },
            k8s: {
              nodes: [{ name: "k8s-wk-01", status: "Ready", roles: "worker", version: "v1.30.2" }],
              namespaces: ["default", "kube-system"],
              deployments: [],
              pods: [],
              services: [{ name: "kubernetes", ns: "default", type: "ClusterIP", clusterIp: "10.96.0.1", ports: "443/TCP" }],
              ingresses: [], configmaps: [], secrets: [], pvcs: [], hpas: [], rbac: [], helmReleases: []
            }
          },
          checks: [
            { label: "Созданы внутренние сервисы web-svc и api-svc", check: (e) => e.k8s.services.some((s) => s.name === "web-svc") && e.k8s.services.some((s) => s.name === "api-svc") },
            { label: "Создан Ingress shop-ingress для домена shop.prod.local", check: (e) => e.k8s.ingresses.some((i) => i.name === "shop-ingress" && i.host === "shop.prod.local") },
            { label: "Таблица маршрутов проверена через kubectl get ingress", check: (e) => e.history.some((c) => c.includes("kubectl get ing")) }
          ]
        }
      },
      {
        id: "m13-l09-workloads-theory",
        kind: "theory",
        category: "Kubernetes Pro · Теория",
        title: "Не только Deployment: StatefulSet, DaemonSet, Job, CronJob",
        durationMin: 17,
        steps: [
          {
            title: "Матрица выбора контроллера под тип нагрузки",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "`Deployment` отлично подходит для безсостоятельных (stateless) веб-сервисов, где все реплики взаимозаменяемы и имеют случайные имена вроде `api-7b9f8c-x9k2`. Но в продакшне есть базы данных, системные агенты на каждой машине, миграции БД и ночные отчёты — для них в Kubernetes существуют специализированные контроллеры." },
              {
                type: "visual-files",
                title: "Какой контроллер выбрать",
                variant: "mint",
                rows: [
                  { name: "Deployment", note: "Stateless API, фронтенд, воркеры очередей — взаимозаменяемые реплики", status: "" },
                  { name: "StatefulSet", note: "БД, Kafka, ZooKeeper, Redis — стабильные имена (pg-0, pg-1) и личный PVC у каждого Пода", status: "good" },
                  { name: "DaemonSet", note: "Строго 1 Под на каждой воркер-ноде (сбор логов, node_exporter, CNI)", status: "good" },
                  { name: "Job / CronJob", note: "Разовая задача до успешного завершения (миграция) или запуск по cron-расписанию", status: "" }
                ]
              }
            ]
          },
          {
            title: "StatefulSet и Headless Service",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "В **`StatefulSet`** Поды создаются строго по порядку (`pg-0`, затем `pg-1`, затем `pg-2`) и удаляются в обратном порядке. Через секцию `volumeClaimTemplates` каждый Под получает собственный персональный PVC (`data-pg-0`, `data-pg-1`), который переподключится именно к `pg-0` даже после его переезда на другую ноду." },
              { type: "paragraph", text: "Чтобы узлы кластера могли обращаться напрямую друг к другу (например, `pg-1` подключался к `pg-0` для репликации), перед StatefulSet ставят **Headless Service** (`clusterIP: None`), который выдаёт индивидуальные DNS-имена вида `pg-0.pg-headless.default.svc.cluster.local`." }
            ]
          },
          {
            title: "DaemonSet, Job и ловушка CronJob",
            estMin: 5,
            blocks: [
              { type: "paragraph", text: "**`DaemonSet`** автоматически подселяет один Под на каждую существующую и новую ноду кластера — идеально для агентов логирования (`Grafana Alloy`, `Fluent Bit`) и метрик (`node_exporter`). **`Job`** запускает контейнер с `restartPolicy: OnFailure` (или `Never`) и считает задачу выполненной, когда процесс завершился с кодом `0`, а **`CronJob`** создаёт `Job` по расписанию." },
              { type: "code", lang: "yaml", runnable: false, code: "apiVersion: batch/v1\nkind: CronJob\nmetadata:\n  name: nightly-backup\nspec:\n  schedule: \"0 3 * * *\"\n  concurrencyPolicy: Forbid     # не запускать новый, если прошлый ещё идёт!\n  successfulJobsHistoryLimit: 3\n  failedJobsHistoryLimit: 3\n  jobTemplate:\n    spec:\n      backoffLimit: 2\n      template:\n        spec:\n          restartPolicy: OnFailure\n          containers:\n            - name: backup\n              image: pg-backup:16" },
              { type: "case", title: "Из практики: 300 зависших подов бэкапа за одну ночь", text: "CronJob запускался каждые 5 минут с политикой по умолчанию `concurrencyPolicy: Allow`. Из-за тормозов S3 задача перестала укладываться в 5 минут — каждый раз стартовал новый Под поверх старого. К утру на нодах висело 300 зависших подов, выевших лимит подов на воркерах. Всегда явно задавайте `concurrencyPolicy: Forbid` (или `Replace`) и `activeDeadlineSeconds`!" }
            ]
          },
          {
            title: "Проверка контроллеров в кластере и словарик",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "У каждого контроллера есть короткий алиас для `kubectl get`: `sts` (StatefulSet), `ds` (DaemonSet), `cj` (CronJob), `jobs` (Job):" },
              { type: "code", lang: "bash", code: "kubectl get sts\nkubectl get ds\nkubectl get cronjob\nkubectl get jobs" },
              {
                type: "glossary",
                items: [
                  { term: "StatefulSet", desc: "Контроллер для stateful-приложений со стабильными именами, DNS и персональными PVC." },
                  { term: "Headless Service", desc: "Service с `clusterIP: None`, возвращающий DNS A-записи конкретных Подов вместо единого балансировщика." },
                  { term: "DaemonSet", desc: "Контроллер, гарантирующий запуск ровно одного экземпляра Пода на каждой подходящей ноде." },
                  { term: "concurrencyPolicy", desc: "Поведение CronJob при наложении запусков: `Allow` (параллельно), `Forbid` (пропустить новый), `Replace` (убить старый)." }
                ]
              }
            ]
          }
        ]
      },
      {
        id: "m13-l10-workloads-practice",
        kind: "practice",
        category: "Kubernetes Pro · Практика",
        title: "Практика: не только Deployment",
        durationMin: 8,
        lab: {
          goal: "Защитить `nightly-backup-cj.yaml` от наложения запусков (`Forbid`) и развернуть StatefulSet, DaemonSet, Job и CronJob.",
          briefing: "Разворачиваем полный набор специализированных контроллеров в `/home/devops/workloads`:\n\n1. В файле `nightly-backup-cj.yaml` замените опасную политику `concurrencyPolicy: Allow` на `concurrencyPolicy: Forbid`.\n2. Примените все 4 манифеста: `postgres-sts.yaml`, `log-agent-ds.yaml`, `db-migrate-job.yaml`, `nightly-backup-cj.yaml`.\n3. Проверьте развёрнутые контроллеры командами `kubectl get sts` и `kubectl get cronjob`.",
          hints: [
            "`sed -i 's/Allow/Forbid/g' nightly-backup-cj.yaml`",
            "`kubectl apply -f postgres-sts.yaml`, `log-agent-ds.yaml`, `db-migrate-job.yaml`, `nightly-backup-cj.yaml`",
            "`kubectl get sts` и `kubectl get cronjob`"
          ],
          solution: "sed -i 's/Allow/Forbid/g' nightly-backup-cj.yaml\nkubectl apply -f postgres-sts.yaml\nkubectl apply -f log-agent-ds.yaml\nkubectl apply -f db-migrate-job.yaml\nkubectl apply -f nightly-backup-cj.yaml\nkubectl get sts\nkubectl get cronjob",
          envSpec: {
            hostname: "k8s-ops-01",
            initialCwd: "/home/devops/workloads",
            initialFiles: {
              "/home/devops/workloads/postgres-sts.yaml": "apiVersion: apps/v1\nkind: StatefulSet\nmetadata:\n  name: pg-store\nspec:\n  serviceName: pg-headless\n  replicas: 2",
              "/home/devops/workloads/log-agent-ds.yaml": "apiVersion: apps/v1\nkind: DaemonSet\nmetadata:\n  name: log-agent",
              "/home/devops/workloads/db-migrate-job.yaml": "apiVersion: batch/v1\nkind: Job\nmetadata:\n  name: db-migrate",
              "/home/devops/workloads/nightly-backup-cj.yaml": "apiVersion: batch/v1\nkind: CronJob\nmetadata:\n  name: nightly-backup\nspec:\n  schedule: \"0 3 * * *\"\n  concurrencyPolicy: Allow"
            },
            k8s: {
              nodes: [{ name: "k8s-wk-01", status: "Ready", roles: "worker", version: "v1.30.2" }],
              namespaces: ["default", "kube-system"],
              deployments: [], pods: [],
              services: [{ name: "kubernetes", ns: "default", type: "ClusterIP", clusterIp: "10.96.0.1", ports: "443/TCP" }],
              ingresses: [], configmaps: [], secrets: [], pvcs: [], hpas: [], rbac: [], helmReleases: []
            }
          },
          checks: [
            { label: "В nightly-backup-cj.yaml задана политика concurrencyPolicy: Forbid", check: (e) => { const f = e.files["/home/devops/workloads/nightly-backup-cj.yaml"] || ""; return f.includes("Forbid") && !f.includes("Allow"); } },
            { label: "В кластере созданы StatefulSet pg-store и DaemonSet log-agent", check: (e) => (e.k8s.workloads || []).some((w) => w.kind === "StatefulSet" && w.name === "pg-store") && (e.k8s.workloads || []).some((w) => w.kind === "DaemonSet" && w.name === "log-agent") },
            { label: "В кластере созданы Job db-migrate и CronJob nightly-backup", check: (e) => (e.k8s.workloads || []).some((w) => w.kind === "Job" && w.name === "db-migrate") && (e.k8s.workloads || []).some((w) => w.kind === "CronJob" && w.name === "nightly-backup") }
          ]
        }
      },
      {
        id: "m13-l11-mission-sale-night",
        kind: "practice",
        category: "Миссия · Модуль 13",
        title: "Миссия: Ночь распродажи",
        durationMin: 9,
        lab: {
          goal: "Стабилизировать прод перед пиком Чёрной пятницы: откатить сломанный `promo-banner`, срочно масштабировать `checkout-api` до 6 реплик и включить `HPA`.",
          briefing: "23:55 — через 5 минут старт Чёрной пятницы! Мониторинг уже фиксирует пятикратный рост трафика на `checkout-api`, а маркетинг 2 минуты назад сломал релиз `promo-banner`.\n\n1. Проверьте состояние подов: `kubectl get pods`.\n2. Откатите сломанный релиз: `kubectl rollout undo deploy/promo-banner`.\n3. Экстренно промасштабируйте корзину: `kubectl scale deploy/checkout-api --replicas=6`.\n4. Подключите автоскейлер `kubectl apply -f hpa-checkout.yaml` и проверьте `kubectl get hpa`.",
          hints: [
            "`kubectl get pods` покажет `ImagePullBackOff` у `promo-banner` и всего 1 реплику у `checkout-api`.",
            "`kubectl rollout undo deploy/promo-banner` и `kubectl scale deploy/checkout-api --replicas=6`",
            "`kubectl apply -f hpa-checkout.yaml` и `kubectl get hpa`"
          ],
          solution: "kubectl get pods\nkubectl rollout undo deploy/promo-banner\nkubectl scale deploy/checkout-api --replicas=6\nkubectl apply -f hpa-checkout.yaml\nkubectl get hpa",
          envSpec: {
            hostname: "k8s-prod-01",
            initialCwd: "/home/devops/sale-night",
            initialFiles: {
              "/home/devops/sale-night/hpa-checkout.yaml": "apiVersion: autoscaling/v2\nkind: HorizontalPodAutoscaler\nmetadata:\n  name: checkout-hpa\nspec:\n  scaleTargetRef:\n    apiVersion: apps/v1\n    kind: Deployment\n    name: checkout-api\n  minReplicas: 6\n  maxReplicas: 20"
            },
            k8s: {
              nodes: [
                { name: "k8s-wk-01", status: "Ready", roles: "worker", version: "v1.30.2" },
                { name: "k8s-wk-02", status: "Ready", roles: "worker", version: "v1.30.2" }
              ],
              namespaces: ["default", "kube-system"],
              deployments: [
                { name: "checkout-api", replicas: 1, readyReplicas: 1, image: "checkout:3.2.0", age: "2d" },
                { name: "promo-banner", replicas: 2, readyReplicas: 0, image: "promo:v999-broken", age: "2m" }
              ],
              pods: [
                { name: "checkout-api-7f8a1", image: "checkout:3.2.0", ready: "1/1", status: "Running", restarts: 0, age: "2d" },
                { name: "promo-banner-bad-1", image: "promo:v999-broken", ready: "0/1", status: "ImagePullBackOff", restarts: 2, age: "2m" }
              ],
              services: [
                { name: "checkout-svc", ns: "default", type: "ClusterIP", clusterIp: "10.96.40.10", ports: "80/TCP" }
              ],
              ingresses: [], configmaps: [], secrets: [], pvcs: [], hpas: [], rbac: [], helmReleases: []
            }
          },
          checks: [
            { label: "Deployment promo-banner откачен на стабильную версию (2/2 Ready)", check: (e) => e.k8s.deployments.some((d) => d.name === "promo-banner" && d.readyReplicas === 2) },
            { label: "Deployment checkout-api экстренно масштабирован до 6 реплик (6/6 Ready)", check: (e) => e.k8s.deployments.some((d) => d.name === "checkout-api" && d.replicas === 6 && d.readyReplicas === 6) },
            { label: "Подключён HPA checkout-hpa для ночного автоскейлинга", check: (e) => (e.k8s.hpas || []).some((h) => h.name === "checkout-hpa") }
          ]
        }
      },
      {
        id: "m13-l12-security-rbac-theory",
        kind: "theory",
        category: "Kubernetes Pro · Теория",
        title: "Доступы и безопасность в кластере",
        durationMin: 18,
        steps: [
          {
            title: "RBAC: кто, что и в каком Namespace может делать в API",
            estMin: 5,
            blocks: [
              { type: "paragraph", text: "Доступ к `kube-apiserver` регулируется системой **RBAC (Role-Based Access Control)**. Она строится из трёх сущностей: **субъект** (`User`, `Group` или `ServiceAccount` для Подов), **роль** (`Role` внутри одного Namespace или `ClusterRole` на весь кластер) и **связка** (`RoleBinding` / `ClusterRoleBinding`)." },
              { type: "code", lang: "yaml", runnable: false, code: "apiVersion: rbac.authorization.k8s.io/v1\nkind: Role\nmetadata:\n  name: payments-reader\n  namespace: prod\nrules:\n  - apiGroups: [\"\"]\n    resources: [\"pods\", \"configmaps\"]\n    verbs: [\"get\", \"list\", \"watch\"]" },
              { type: "paragraph", text: "Никогда не выдавайте приложениям `verbs: [\"*\"]` и не используйте встроенный `default` ServiceAccount с правами — создавайте отдельный `ServiceAccount` на каждый сервис, а если Поду вообще не нужно общаться с Kubernetes API, отключайте монтирование токена: `automountServiceAccountToken: false`." }
            ]
          },
          {
            title: "Слои защиты: NetworkPolicy и SecurityContext (non-root)",
            estMin: 5,
            blocks: [
              { type: "paragraph", text: "По умолчанию сеть Kubernetes **плоская**: любой скомпрометированный Под фронтенда может напрямую постучаться в Под базы данных в другом Namespace. **`NetworkPolicy`** работает как L3/L4-файрвол на уровне CNI-плагина (Calico, Cilium): сначала включают политику «запретить всё входящее» (`default-deny`), а затем разрешают трафик строго между нужными метками Подов." },
              {
                type: "visual-files",
                title: "Эшелонированная защита Пода в продакшне",
                variant: "mint",
                rows: [
                  { name: "RBAC + ServiceAccount", note: "Минимум прав в Kubernetes API (только нужные resources и verbs)", status: "good" },
                  { name: "NetworkPolicy (Zero Trust)", note: "Запрет всего лишнего сетевого трафика между Подами и Namespace", status: "good" },
                  { name: "SecurityContext (non-root)", note: "runAsNonRoot: true, readOnlyRootFilesystem: true, drop: [ALL]", status: "good" },
                  { name: "Pod Security Admission", note: "Кластерный запрет на запуск privileged-контейнеров в prod Namespace", status: "" }
                ]
              }
            ]
          },
          {
            title: "Пример NetworkPolicy и безопасного SecurityContext",
            estMin: 4,
            blocks: [
              { type: "code", lang: "yaml", runnable: false, code: "apiVersion: networking.k8s.io/v1\nkind: NetworkPolicy\nmetadata:\n  name: payments-deny-all\nspec:\n  podSelector:\n    matchLabels:\n      app: payments\n  policyTypes: [Ingress]\n---\nsecurityContext:\n  runAsNonRoot: true\n  runAsUser: 10001\n  readOnlyRootFilesystem: true\n  allowPrivilegeEscalation: false\n  capabilities:\n    drop: [\"ALL\"]" },
              { type: "case", title: "Из практики: побег через токен default ServiceAccount", text: "Из-за уязвимости в библиотеке парсинга PDF злоумышленник получил RCE внутри контейнера. Контейнер работал от `root`, а в `/var/run/secrets/kubernetes.io/serviceaccount/token` лежал токен с выданным ранее `cluster-admin`. Через 2 минуты атакующий выгрузил все `Secret` кластера. Изоляция `non-root` + `automountServiceAccountToken: false` + `NetworkPolicy` полностью блокируют такой сценарий." }
            ]
          },
          {
            title: "Проверка контекста и словарик",
            estMin: 4,
            blocks: [
              { type: "callout", variant: "warn", title: "Важно про CNI и NetworkPolicy", text: "Если в кластере установлен простой CNI вроде `Flannel`, объекты `NetworkPolicy` применятся без ошибки, но **не будут фильтровать трафик**! Для реального применения политик нужны `Cilium` или `Calico`." },
              { type: "code", lang: "bash", code: "kubectl get ns\nkubectl get pods" },
              {
                type: "glossary",
                items: [
                  { term: "RBAC", desc: "Модель разграничения доступа к API Kubernetes через `Role`/`ClusterRole` и `RoleBinding`." },
                  { term: "ServiceAccount", desc: "Учётная запись для процессов внутри Пода при обращении к API кластера." },
                  { term: "NetworkPolicy", desc: "Правила L3/L4-фильтрации входящего (Ingress) и исходящего (Egress) трафика Подов." },
                  { term: "SecurityContext", desc: "Настройки безопасности контейнера: `runAsNonRoot`, `readOnlyRootFilesystem`, сброс Linux capabilities." }
                ]
              }
            ]
          }
        ]
      },
      {
        id: "m13-l13-security-rbac-practice",
        kind: "practice",
        category: "Kubernetes Pro · Практика",
        title: "Практика: доступы и безопасность",
        durationMin: 8,
        lab: {
          goal: "Урезать избыточное право `delete` в `role.yaml`, включить `runAsNonRoot: true` в `deploy.yaml` и применить `Role`, `NetworkPolicy` и `Deployment`.",
          briefing: "Аудит безопасности выявил три проблемы у сервиса `payments` в `/home/devops/security`:\n\n1. В `role.yaml` у роли `payments-reader` есть лишнее право `delete` — удалите `, \"delete\"` (оставьте только `get` и `list`).\n2. В `deploy.yaml` смените `runAsNonRoot: false` на `runAsNonRoot: true`.\n3. Примените все три манифеста: `kubectl apply -f role.yaml`, `kubectl apply -f netpol.yaml`, `kubectl apply -f deploy.yaml`.",
          hints: [
            "`sed -i 's/, \"delete\"//g' role.yaml` уберёт лишнее право `delete`.",
            "`sed -i 's/runAsNonRoot: false/runAsNonRoot: true/g' deploy.yaml`",
            "`kubectl apply -f role.yaml`, `kubectl apply -f netpol.yaml`, `kubectl apply -f deploy.yaml`"
          ],
          solution: "sed -i 's/, \"delete\"//g' role.yaml\nsed -i 's/runAsNonRoot: false/runAsNonRoot: true/g' deploy.yaml\nkubectl apply -f role.yaml\nkubectl apply -f netpol.yaml\nkubectl apply -f deploy.yaml",
          envSpec: {
            hostname: "k8s-sec-01",
            initialCwd: "/home/devops/security",
            initialFiles: {
              "/home/devops/security/role.yaml": "apiVersion: rbac.authorization.k8s.io/v1\nkind: Role\nmetadata:\n  name: payments-reader\nrules:\n  - apiGroups: [\"\"]\n    resources: [\"pods\"]\n    verbs: [\"get\", \"list\", \"delete\"]",
              "/home/devops/security/netpol.yaml": "apiVersion: networking.k8s.io/v1\nkind: NetworkPolicy\nmetadata:\n  name: payments-deny-all\nspec:\n  podSelector:\n    matchLabels:\n      app: payments\n  policyTypes:\n    - Ingress",
              "/home/devops/security/deploy.yaml": "apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: payments\nspec:\n  replicas: 2\n  template:\n    spec:\n      containers:\n        - name: payments\n          image: payments-api:3.1.0\n          securityContext:\n            runAsNonRoot: false"
            },
            k8s: {
              nodes: [{ name: "k8s-wk-01", status: "Ready", roles: "worker", version: "v1.30.2" }],
              namespaces: ["default", "kube-system"],
              deployments: [], pods: [],
              services: [{ name: "kubernetes", ns: "default", type: "ClusterIP", clusterIp: "10.96.0.1", ports: "443/TCP" }],
              ingresses: [], configmaps: [], secrets: [], pvcs: [], hpas: [], rbac: [], helmReleases: []
            }
          },
          checks: [
            { label: "Из role.yaml убрано право delete и роль payments-reader применена", check: (e) => { const f = e.files["/home/devops/security/role.yaml"] || ""; return !f.includes("delete") && (e.k8s.rbac || []).some((r) => r.kind === "Role" && r.name === "payments-reader"); } },
            { label: "Применена сетевая политика NetworkPolicy payments-deny-all", check: (e) => (e.k8s.rbac || []).some((r) => r.kind === "NetworkPolicy" && r.name === "payments-deny-all") },
            { label: "В deploy.yaml включён runAsNonRoot: true и Deployment payments работает (2/2)", check: (e) => (e.files["/home/devops/security/deploy.yaml"] || "").includes("runAsNonRoot: true") && e.k8s.deployments.some((d) => d.name === "payments" && d.readyReplicas === 2) }
          ]
        }
      },
      {
        id: "m13-l14-helm-theory",
        kind: "theory",
        category: "Kubernetes Pro · Теория",
        title: "Helm: чарт сервиса",
        durationMin: 17,
        videos: [
          { title: "Как устроен Helm", url: "https://www.youtube.com/watch?v=EDdzOFMiaw4" }
        ],
        steps: [
          {
            title: "Зачем Helm, если уже есть kubectl apply",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Один микросервис в продакшне — это уже 6–8 YAML-файлов (`Deployment`, `Service`, `Ingress`, `HPA`, `ConfigMap`, `NetworkPolicy`, `ServiceAccount`). А окружений минимум три: `dev`, `stage`, `prod` — везде разные домены, число реплик, теги образов и лимиты памяти. Копировать YAML вручную — гарантированный путь к рассинхронизации." },
              { type: "paragraph", text: "**Helm** — это пакетный менеджер и шаблонизатор для Kubernetes. Он объединяет манифесты в единый пакет (**Chart**), подставляет параметры из файла **`values.yaml`** (и переопределений `values-prod.yaml`) и хранит историю версий установленных релизов (**Release**) прямо в кластере." }
            ]
          },
          {
            title: "Структура чарта и шаблоны Go Templates",
            estMin: 4,
            blocks: [
              {
                type: "visual-files",
                title: "Анатомия Helm-чарта",
                variant: "mint",
                rows: [
                  { name: "Chart.yaml", note: "Паспорт чарта: имя, версия чарта (version) и версия приложения (appVersion)", status: "good" },
                  { name: "values.yaml", note: "Значения параметров по умолчанию (replicas, image.tag, resources)", status: "good" },
                  { name: "values-prod.yaml", note: "Переопределения для боевой среды (3+ реплик, prod-домен, HPA)", status: "" },
                  { name: "templates/", note: "Go-шаблоны YAML (`deployment.yaml`, `service.yaml`, `_helpers.tpl`)", status: "" }
                ]
              },
              { type: "code", lang: "yaml", runnable: false, code: "apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: {{ .Release.Name }}\nspec:\n  replicas: {{ .Values.replicaCount }}\n  template:\n    spec:\n      containers:\n        - name: app\n          image: \"{{ .Values.image.repository }}:{{ .Values.image.tag }}\"\n          resources:\n            {{- toYaml .Values.resources | nindent 12 }}" }
            ]
          },
          {
            title: "Боевой цикл деплоя: upgrade --install, --atomic и rollback",
            estMin: 5,
            blocks: [
              { type: "paragraph", text: "В CI/CD почти всегда используют идемпотентную команду `helm upgrade --install`: если релиза ещё нет — она его установит, если есть — обновит и создаст новую ревизию. Перед раскаткой шаблоны проверяют локально через `helm lint` и `helm template`:" },
              { type: "code", lang: "bash", runnable: false, code: "# Проверка синтаксиса и рендера YAML до деплоя (CI)\nhelm lint ./shop-chart\nhelm template shop ./shop-chart -f shop-chart/values-prod.yaml\n\n# Атомарная выкатка с автооткатом при сбое проб\nhelm upgrade --install shop ./shop-chart -f values-prod.yaml --atomic --timeout 5m\n\n# История ревизий и мгновенный ручной откат\nhelm history shop\nhelm rollback shop 1" },
              { type: "case", title: "Из практики: релиз завис в статусе pending-upgrade", text: "Раннер GitLab CI оборвался по таймауту посреди `helm upgrade` без флага `--atomic`. Релиз застрял в статусе `pending-upgrade`, и все последующие деплои падали с ошибкой `another operation (install/upgrade/rollback) is in progress`. Спасает либо `helm rollback <release> <prev-rev>`, либо профилактика — всегда передавать `--atomic --timeout 5m`." }
            ]
          },
          {
            title: "Просмотр релизов и словарик",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Проверить список установленных в кластере релизов и их текущие ревизии можно командой `helm list`:" },
              { type: "code", lang: "bash", code: "helm list" },
              {
                type: "glossary",
                items: [
                  { term: "Chart", desc: "Пакет шаблонов Kubernetes-манифестов (`Chart.yaml`, `values.yaml`, `templates/`)." },
                  { term: "Values", desc: "YAML-файл с параметрами, подставляемыми в шаблоны (`-f values-prod.yaml` или `--set`)." },
                  { term: "Release", desc: "Конкретный установленный экземпляр чарта в кластере со своей историей ревизий." },
                  { term: "--atomic", desc: "Флаг `helm upgrade --install`: ждёт готовности Подов и автоматически откатывает релиз при провале." }
                ]
              }
            ]
          }
        ]
      },
      {
        id: "m13-l15-helm-practice",
        kind: "practice",
        category: "Kubernetes Pro · Практика",
        title: "Практика: чарт сервиса",
        durationMin: 8,
        lab: {
          goal: "Обновить `values-prod.yaml` (3 реплики, тег `1.4.2` вместо `latest`), установить релиз `shop-prod` через Helm и проверить `helm list`.",
          briefing: "Подготовьте продакшн-деплой чарта `./shop-chart` в `/home/devops/helm-shop`:\n\n1. Посмотрите содержимое `shop-chart/values-prod.yaml` (`cat shop-chart/values-prod.yaml`).\n2. Замените `replicaCount: 1` на `replicaCount: 3` и `tag: latest` на зафиксированную версию `tag: 1.4.2`.\n3. Установите чарт: `helm upgrade --install shop-prod ./shop-chart -f shop-chart/values-prod.yaml` и проверьте `helm list`.",
          hints: [
            "`cat shop-chart/values-prod.yaml`",
            "`sed -i 's/replicaCount: 1/replicaCount: 3/g' shop-chart/values-prod.yaml` и `sed -i 's/tag: latest/tag: 1.4.2/g' shop-chart/values-prod.yaml`",
            "`helm upgrade --install shop-prod ./shop-chart -f shop-chart/values-prod.yaml` и `helm list`"
          ],
          solution: "cat shop-chart/values-prod.yaml\nsed -i 's/replicaCount: 1/replicaCount: 3/g' shop-chart/values-prod.yaml\nsed -i 's/tag: latest/tag: 1.4.2/g' shop-chart/values-prod.yaml\nhelm upgrade --install shop-prod ./shop-chart -f shop-chart/values-prod.yaml\nhelm list",
          envSpec: {
            hostname: "k8s-ops-01",
            initialCwd: "/home/devops/helm-shop",
            initialFiles: {
              "/home/devops/helm-shop/shop-chart/Chart.yaml": "apiVersion: v2\nname: shop-chart\nversion: 1.0.0\nappVersion: \"1.4.2\"",
              "/home/devops/helm-shop/shop-chart/values.yaml": "replicaCount: 1\nimage:\n  repository: registry.local/shop\n  tag: latest",
              "/home/devops/helm-shop/shop-chart/values-prod.yaml": "replicaCount: 1\nimage:\n  repository: registry.local/shop\n  tag: latest\nhpa:\n  enabled: true",
              "/home/devops/helm-shop/shop-chart/templates/deployment.yaml": "apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: {{ .Release.Name }}\nspec:\n  replicas: {{ .Values.replicaCount }}"
            },
            k8s: {
              nodes: [{ name: "k8s-wk-01", status: "Ready", roles: "worker", version: "v1.30.2" }],
              namespaces: ["default", "kube-system"],
              deployments: [], pods: [],
              services: [{ name: "kubernetes", ns: "default", type: "ClusterIP", clusterIp: "10.96.0.1", ports: "443/TCP" }],
              ingresses: [], configmaps: [], secrets: [], pvcs: [], hpas: [], rbac: [], helmReleases: []
            }
          },
          checks: [
            { label: "В values-prod.yaml указано replicaCount: 3 и тег 1.4.2 (без latest)", check: (e) => { const f = e.files["/home/devops/helm-shop/shop-chart/values-prod.yaml"] || ""; return f.includes("replicaCount: 3") && f.includes("1.4.2") && !f.includes("latest"); } },
            { label: "Установлен Helm-релиз shop-prod", check: (e) => e.k8s.helmReleases.some((r) => r.name === "shop-prod") },
            { label: "Список релизов проверен через helm list", check: (e) => e.history.some((c) => c.includes("helm list")) }
          ]
        }
      },
      {
        id: "m13-l16-final-prod-practice",
        kind: "practice",
        category: "Финал модуля 13",
        title: "Финал модуля: сервис выходит в prod",
        durationMin: 10,
        lab: {
          goal: "Вывести сервис `billing` в prod: откатить битый релиз, применить PVC, HPA, Ingress и NetworkPolicy, а также установить Helm-чарт `shop-portal`.",
          briefing: "Финальная готовность кластера в `/home/devops/k8s-prod`:\n\n1. Откатите сломанный релиз: `kubectl rollout undo deploy/billing`.\n2. Примените продакшн-инфраструктуру: `kubectl apply -f pvc.yaml`, `kubectl apply -f hpa.yaml`, `kubectl apply -f ingress.yaml`, `kubectl apply -f netpol.yaml`.\n3. Раскатайте витрину через Helm: `helm upgrade --install shop-portal ./chart` и проверьте `helm list`.",
          hints: [
            "`kubectl rollout undo deploy/billing`",
            "`kubectl apply -f pvc.yaml`, `hpa.yaml`, `ingress.yaml`, `netpol.yaml`",
            "`helm upgrade --install shop-portal ./chart` и `helm list`"
          ],
          solution: "kubectl rollout undo deploy/billing\nkubectl apply -f pvc.yaml\nkubectl apply -f hpa.yaml\nkubectl apply -f ingress.yaml\nkubectl apply -f netpol.yaml\nhelm upgrade --install shop-portal ./chart\nhelm list",
          envSpec: {
            hostname: "k8s-prod-01",
            initialCwd: "/home/devops/k8s-prod",
            initialFiles: {
              "/home/devops/k8s-prod/pvc.yaml": "apiVersion: v1\nkind: PersistentVolumeClaim\nmetadata:\n  name: billing-data\nspec:\n  accessModes: [ReadWriteOnce]\n  resources:\n    requests:\n      storage: 50Gi",
              "/home/devops/k8s-prod/hpa.yaml": "apiVersion: autoscaling/v2\nkind: HorizontalPodAutoscaler\nmetadata:\n  name: billing-hpa\nspec:\n  minReplicas: 2\n  maxReplicas: 12",
              "/home/devops/k8s-prod/ingress.yaml": "apiVersion: networking.k8s.io/v1\nkind: Ingress\nmetadata:\n  name: billing-ing\nspec:\n  rules:\n    - host: billing.prod.local",
              "/home/devops/k8s-prod/netpol.yaml": "apiVersion: networking.k8s.io/v1\nkind: NetworkPolicy\nmetadata:\n  name: billing-deny-all",
              "/home/devops/k8s-prod/chart/Chart.yaml": "apiVersion: v2\nname: shop-portal\nversion: 2.0.0"
            },
            k8s: {
              nodes: [
                { name: "k8s-cp-01", status: "Ready", roles: "control-plane", version: "v1.30.2" },
                { name: "k8s-wk-01", status: "Ready", roles: "worker", version: "v1.30.2" }
              ],
              namespaces: ["default", "kube-system"],
              deployments: [{ name: "billing", replicas: 2, readyReplicas: 0, image: "billing:v999-broken", age: "4m" }],
              pods: [{ name: "billing-bad-1", image: "billing:v999-broken", ready: "0/1", status: "ImagePullBackOff", restarts: 4, age: "4m" }],
              services: [{ name: "billing-svc", ns: "default", type: "ClusterIP", clusterIp: "10.96.12.5", ports: "80/TCP" }],
              ingresses: [], configmaps: [], secrets: [], pvcs: [], hpas: [], rbac: [], helmReleases: []
            }
          },
          checks: [
            { label: "Deployment billing откачен и все 2 реплики Running", check: (e) => e.k8s.deployments.some((d) => d.name === "billing" && d.readyReplicas === 2) },
            { label: "Применены PVC billing-data, HPA billing-hpa и Ingress billing-ing", check: (e) => (e.k8s.pvcs || []).some((x) => x.name === "billing-data") && (e.k8s.hpas || []).some((x) => x.name === "billing-hpa") && e.k8s.ingresses.some((x) => x.name === "billing-ing") },
            { label: "Применена NetworkPolicy billing-deny-all и установлен Helm-релиз shop-portal", check: (e) => (e.k8s.rbac || []).some((x) => x.name === "billing-deny-all") && e.k8s.helmReleases.some((r) => r.name === "shop-portal") }
          ]
        }
      },
      {
        id: "m13-l17-exam",
        kind: "exam",
        category: "Квиз · Модуль 13",
        title: "Квиз: Kubernetes — продвинутый",
        durationMin: 6,
        passScore: 4,
        videos: [
          { title: "ТОП 10 ВОПРОСОВ НА СОБЕСЕДОВАНИИ ПО KUBERNETES", url: "https://www.youtube.com/watch?v=9VyaUkwoLyk" }
        ],
        questions: [
          {
            q: "Почему опасно проверять подключение к PostgreSQL внутри `livenessProbe`?",
            options: [
              "При кратковременном сбое БД kubelet начнёт массово перезапускать все Поды API, провоцируя каскадную аварию; внешние зависимости проверяют в `readinessProbe`",
              "Потому что `livenessProbe` не поддерживает HTTP-запросы",
              "Потому что `livenessProbe` запускается только один раз при создании Пода"
            ],
            correctIndex: 0,
            explanation: "Перезапуск здорового процесса приложения не починит упавшую БД, а лишь убьёт пулы соединений и усугубит сбой."
          },
          {
            q: "Что происходит при превышении `limits.memory`, и почему без `requests.cpu` не работает HPA?",
            options: [
              "При превышении RAM ядро убивает контейнер с `OOMKilled` (Exit Code 137), а HPA вычисляет процент загрузки CPU относительно `requests.cpu`",
              "Контейнер просто замедляется по памяти, а HPA считает загрузку от `limits.cpu`",
              "Kubernetes автоматически удваивает `limits.memory`, а HPA работает без `requests`"
            ],
            correctIndex: 0,
            explanation: "Память — несжимаемый ресурс (OOMKiller = 137), троттлинг работает только для CPU; для формулы HPA обязателен `requests`."
          },
          {
            q: "Какое сочетание настроек защищает данные базы в кластере от случайного удаления диска и гарантирует стабильные имена узлов?",
            options: [
              "`StatefulSet` с `volumeClaimTemplates` + `StorageClass` с `reclaimPolicy: Retain`",
              "`Deployment` с `emptyDir` + `reclaimPolicy: Delete`",
              "`DaemonSet` с `ConfigMap`"
            ],
            correctIndex: 0,
            explanation: "StatefulSet даёт стабильные имена (`pg-0`, `pg-1`) и персональные PVC, а `Retain` не даст облаку удалить диск при удалении PVC."
          },
          {
            q: "Какой контроллер нужен для сбора логов на КАЖДОЙ ноде, и какой параметр защитит CronJob от наложения долгих запусков?",
            options: [
              "`DaemonSet` для агента на каждой ноде и `concurrencyPolicy: Forbid` для CronJob",
              "`StatefulSet` для агента и `concurrencyPolicy: Allow` для CronJob",
              "`Job` для агента и `restartPolicy: Always` для CronJob"
            ],
            correctIndex: 0,
            explanation: "DaemonSet размещает ровно 1 под на каждой ноде, а `Forbid` запрещает стартовать новую задачу, пока предыдущая не завершилась."
          },
          {
            q: "Что делает флаг `--atomic` в `helm upgrade --install`?",
            options: [
              "Ждёт готовности всех Подов и автоматически откатывает релиз на предыдущую ревизию при провале обновления",
              "Удаляет все `NetworkPolicy` перед деплоем",
              "Шифрует `values.yaml` ключом RSA"
            ],
            correctIndex: 0,
            explanation: "Флаг `--atomic` предотвращает зависание релиза в полуживом состоянии при неудачном обновлении в CI/CD."
          }
        ]
      }
    ]
  },
  {
    id: "m14",
    num: "14",
    title: "Базы данных: PostgreSQL и Redis",
    interviewTopic: "Базы данных",
    lessons: [
      {
        id: "m14-l01-db-devops-theory",
        kind: "theory",
        category: "БД · Теория",
        title: "Базы данных в руках DevOps",
        durationMin: 16,
        videos: [
          { title: "ВСЕ ЧТО НУЖНО ЗНАТЬ ПРО БАЗЫ ДАННЫХ", url: "https://www.youtube.com/watch?v=ApyFWo1Qimg" }
        ],
        steps: [
          {
            title: "Почему потеря базы данных страшнее падения всех серверов API",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Контейнеры с приложением можно пересобрать из Git за две минуты, а упавший воркер Kubernetes заменит сам за 10 секунд — они **stateless**. База данных хранит состояние всего бизнеса (**stateful**): балансы пользователей, оплаченные заказы, складские остатки и контракты. Потерять прод-БД без рабочих бэкапов часто означает закрытие компании." },
              { type: "paragraph", text: "Надёжность хранения измеряют двумя бизнес-метриками: **RPO (Recovery Point Objective)** — сколько минут данных допустимо потерять при аварии (например, 0 секунд при синхронной репликации или 5 минут при архивации WAL), и **RTO (Recovery Time Objective)** — за сколько минут база должна вернуться в строй." }
            ]
          },
          {
            title: "SQL vs NoSQL и гарантии ACID",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Реляционные базы (**PostgreSQL**, MySQL) строятся вокруг жёсткой схемы таблиц, связей и строгих транзакций **ACID**: **Atomicity** (перевод денег либо списался и зачислился целиком, либо откатился), **Consistency** (ограничения целостности не нарушаются), **Isolation** (параллельные транзакции не ломают друг друга), **Durability** (подтверждённая запись переживёт обрыв питания)." },
              {
                type: "visual-files",
                title: "Какую БД выбирают под задачу в продакшне",
                variant: "mint",
                rows: [
                  { name: "PostgreSQL (SQL / OLTP)", note: "Основной источник истины: пользователи, заказы, финансы, строгий ACID", status: "good" },
                  { name: "Redis (Key-Value / In-Memory)", note: "Сверхбыстрый кэш (< 1 мс), сессии, счётчики, rate limiting, блокировки", status: "good" },
                  { name: "ClickHouse (Колоночная / OLAP)", note: "Аналитика по миллиардам событий, метрики и отчёты за секунды", status: "" },
                  { name: "MongoDB / Elasticsearch", note: "Документы с гибкой схемой и полнотекстовый поиск по каталогу", status: "" }
                ]
              }
            ]
          },
          {
            title: "Граница ответственности: что на разработчике, а что на DevOps",
            estMin: 4,
            blocks: [
              {
                type: "list",
                items: [
                  "**Разработчик:** проектирует таблицы, SQL-запросы, индексы и миграции схемы (Flyway, Liquibase, Alembic);",
                  "**DevOps / DBA:** отвечает за диски и IOPS, тюнинг памяти (`shared_buffers`), доступы и TLS, пулинг соединений (`PgBouncer`), репликацию + failover (`Patroni`), бэкапы с проверкой `restore` (PITR) и мониторинг метрик."
                ]
              },
              { type: "case", title: "Из практики: «просто подними Postgres в Docker»", text: "Стартап запустил боевой PostgreSQL в контейнере без явного volume (`-v`) и без ночных бэкапов. Через полгода при обновлении Docker-демона старый контейнер пересоздали — вся база с 180 тысячами клиентов исчезла навсегда. Золотое правило: для БД либо Managed DB в облаке, либо выделенные узлы с проверенным PITR и репликацией." }
            ]
          },
          {
            title: "Первая проверка PostgreSQL и Redis + словарик",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Два главных CLI-клиента, с которыми вы будете работать ежедневно — `psql` для PostgreSQL и `redis-cli` для Redis. Попробуйте прямо сейчас:" },
              { type: "code", lang: "bash", code: "psql -c \"\\dt\"\nredis-cli PING" },
              {
                type: "glossary",
                items: [
                  { term: "ACID", desc: "Четыре гарантии надёжной транзакции: Atomicity, Consistency, Isolation, Durability." },
                  { term: "OLTP vs OLAP", desc: "OLTP — тысячи коротких транзакций в секунду (Postgres); OLAP — тяжёлые аналитические агрегации (ClickHouse)." },
                  { term: "RPO", desc: "Максимально допустимый интервал потери данных при аварии (точка, на которую откатывается БД)." },
                  { term: "RTO", desc: "Максимально допустимое время простоя базы до полного восстановления работы сервиса." }
                ]
              }
            ]
          }
        ]
      },
      {
        id: "m14-l02-pg-arch-theory",
        kind: "theory",
        category: "PostgreSQL · Теория",
        title: "Архитектура и установка PostgreSQL",
        durationMin: 18,
        steps: [
          {
            title: "Процессная архитектура: postmaster, backends и фоновые воркеры",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "В отличие от многопоточных баз данных, PostgreSQL использует **мультипроцессную модель**. Главный процесс **`postmaster`** слушает порт `5432` и при каждом новом клиентском подключении делает `fork()` — порождает отдельный процесс ОС (**backend**), который потребляет 5–15 МБ оперативной памяти." },
              { type: "paragraph", text: "Рядом с клиентскими процессами работают критичные фоновые службы: **`walwriter`** (сбрасывает журнал транзакций на диск), **`bgwriter`** и **`checkpointer`** (выгружают «грязные» страницы из оперативной памяти на диск) и **`autovacuum`** (очищает устаревшие версии строк)." }
            ]
          },
          {
            title: "Два главных файла: postgresql.conf и pg_hba.conf",
            estMin: 5,
            blocks: [
              { type: "paragraph", text: "В Ubuntu/Debian конфигурация PostgreSQL 16 лежит в `/etc/postgresql/16/main/`. Параметры движка задаются в **`postgresql.conf`**, а сетевой контроль доступа (Host-Based Authentication) — в **`pg_hba.conf`**, причём правила в `pg_hba.conf` проверяются **строго сверху вниз до первого совпадения**!" },
              {
                type: "visual-files",
                title: "Ключевые параметры тюнинга postgresql.conf",
                variant: "mint",
                rows: [
                  { name: "shared_buffers", note: "Общий кэш страниц БД в RAM — ставят ~25% оперативной памяти сервера (дефолт 128MB крайне мал!)", status: "good" },
                  { name: "effective_cache_size", note: "Подсказка планировщику о доступном кэше ОС + БД (~50–75% RAM)", status: "" },
                  { name: "work_mem", note: "Память на одну сортировку/хеш внутри запроса (осторожно: умножается на число активных операций!)", status: "" },
                  { name: "max_connections", note: "Предел прямых подключений (обычно 100–300; при большем числе ставят PgBouncer)", status: "good" }
                ]
              },
              { type: "code", lang: "conf", runnable: false, code: "# /etc/postgresql/16/main/postgresql.conf\nlisten_addresses = '10.0.1.20'\nport = 5432\nmax_connections = 200\nshared_buffers = 4GB\neffective_cache_size = 12GB\nwork_mem = 16MB\n\n# /etc/postgresql/16/main/pg_hba.conf\n# TYPE  DATABASE  USER      ADDRESS         METHOD\nhostssl app_db    app_user  10.0.1.0/24     scram-sha-256" }
            ]
          },
          {
            title: "MVCC и WAL: почему читатели не ждут писателей",
            estMin: 5,
            blocks: [
              { type: "paragraph", text: "PostgreSQL реализует **MVCC (Multi-Version Concurrency Control)**: при `UPDATE` строка не перезаписывается на месте — создаётся её новая версия, а старая помечается как «мёртвый кортеж» (dead tuple). Благодаря этому длинный отчёт `SELECT` видит согласованный снимок данных и не блокирует входящие `UPDATE`/`INSERT`." },
              { type: "paragraph", text: "Чтобы гарантировать сохранность данных (`Durability`) без тормозов случайной записи по всему диску, PostgreSQL использует **WAL (Write-Ahead Logging)**: любое изменение сначала последовательно дописывается в конец лога WAL и синхронизируется (`fsync`), а сами страницы таблиц записываются на диск позже в фоне при `checkpoint`." },
              { type: "case", title: "Из практики: дефолтный shared_buffers = 128MB на сервере с 64 ГБ RAM", text: "Команда купила мощный сервер с 64 ГБ RAM и NVMe, поставила `apt install postgresql` и оставила конфиг «из коробки». База тормозила уже на 300 RPS: `shared_buffers = 128MB` заставлял движок постоянно гонять страницы туда-сюда, а `max_connections = 100` упирался в потолок. После базового тюнинга `shared_buffers = 16GB` p95 время ответа упало с 480 мс до 14 мс." }
            ]
          },
          {
            title: "Проверка состояния PostgreSQL и словарик",
            estMin: 4,
            blocks: [
              { type: "callout", variant: "mint", title: "reload vs restart в PostgreSQL", text: "Изменения в `pg_hba.conf` и части `postgresql.conf` применяются без разрыва соединений (`systemctl reload postgresql`). Но правка `shared_buffers`, `max_connections` или `listen_addresses` требует полного перезапуска (`systemctl restart postgresql`)." },
              { type: "code", lang: "bash", code: "psql -c \"\\dt\"\npsql -c \"SELECT * FROM pg_stat_activity\"" },
              {
                type: "glossary",
                items: [
                  { term: "shared_buffers", desc: "Основной буферный кэш PostgreSQL в разделяемой оперативной памяти (обычно 25% RAM)." },
                  { term: "pg_hba.conf", desc: "Файл правил доступа по подсетям, базам, ролям и методу проверки пароля (`scram-sha-256`)." },
                  { term: "MVCC", desc: "Хранение нескольких версий строк, чтобы чтение и запись не блокировали друг друга." },
                  { term: "WAL", desc: "Write-Ahead Log — журнал упреждающей записи, основа отказоустойчивости, PITR и репликации." }
                ]
              }
            ]
          }
        ]
      },
      {
        id: "m14-l03-pg-config-practice",
        kind: "practice",
        category: "PostgreSQL · Практика",
        title: "Практика: конфигурация и доступ PostgreSQL",
        durationMin: 8,
        lab: {
          goal: "Настроить `shared_buffers = 2GB` и `max_connections = 200` в `postgresql.conf`, заменить `trust` на `scram-sha-256` в `pg_hba.conf` и перезапустить службу.",
          briefing: "Новый сервер `pg-prod-01` запущен с опасными дефолтными настройками:\n\n1. В `/etc/postgresql/16/main/postgresql.conf` измените `shared_buffers = 128MB` на `shared_buffers = 2GB` и `max_connections = 100` на `max_connections = 200`.\n2. В `/etc/postgresql/16/main/pg_hba.conf` замените небезопасный метод `trust` на `scram-sha-256`.\n3. Перезапустите PostgreSQL (`systemctl restart postgresql`) и проверьте прослушиваемый порт командой `ss -tulpn`.",
          hints: [
            "`sed -i 's/128MB/2GB/g' /etc/postgresql/16/main/postgresql.conf` и `sed -i 's/100/200/g' /etc/postgresql/16/main/postgresql.conf`",
            "`sed -i 's/trust/scram-sha-256/g' /etc/postgresql/16/main/pg_hba.conf`",
            "`systemctl restart postgresql` и `ss -tulpn`"
          ],
          solution: "sed -i 's/128MB/2GB/g' /etc/postgresql/16/main/postgresql.conf\nsed -i 's/100/200/g' /etc/postgresql/16/main/postgresql.conf\nsed -i 's/trust/scram-sha-256/g' /etc/postgresql/16/main/pg_hba.conf\nsystemctl restart postgresql\nss -tulpn",
          envSpec: {
            hostname: "pg-prod-01",
            initialCwd: "/etc/postgresql/16/main",
            initialFiles: {
              "/etc/postgresql/16/main/postgresql.conf": "listen_addresses = '10.0.1.20'\nport = 5432\nmax_connections = 100\nshared_buffers = 128MB",
              "/etc/postgresql/16/main/pg_hba.conf": "# TYPE  DATABASE  USER  ADDRESS      METHOD\nhost    all       all   10.0.1.0/24  trust"
            },
            services: {
              postgresql: { active: true, enabled: true, port: 5432, bind: "10.0.1.20", desc: "PostgreSQL 16 Database Server" }
            }
          },
          checks: [
            { label: "В postgresql.conf настроены shared_buffers = 2GB и max_connections = 200", check: (e) => { const f = e.files["/etc/postgresql/16/main/postgresql.conf"] || ""; return f.includes("shared_buffers = 2GB") && f.includes("max_connections = 200"); } },
            { label: "В pg_hba.conf убран trust и включён scram-sha-256", check: (e) => { const f = e.files["/etc/postgresql/16/main/pg_hba.conf"] || ""; return f.includes("scram-sha-256") && !f.includes("trust"); } },
            { label: "Служба postgresql перезапущена и проверена через ss -tulpn", check: (e) => e.services.postgresql?.active && e.history.some((c) => c.includes("systemctl restart postgresql")) && e.history.some((c) => c.includes("ss")) }
          ]
        }
      },
      {
        id: "m14-l04-pg-roles-theory",
        kind: "theory",
        category: "PostgreSQL · Теория",
        title: "Роли, схемы и права доступа",
        durationMin: 15,
        steps: [
          {
            title: "Принцип наименьших привилегий в базах данных",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Одна из самых опасных антипрактик — подключать веб-приложение, аналитиков и бэкапы под встроенным суперпользователем **`postgres`**. Суперпользователь обходит любые ограничения прав, может читать файлы на диске сервера, выполнять системные команды через `COPY ... FROM PROGRAM` и удалить любую базу одной строкой." },
              {
                type: "visual-files",
                title: "Ролевая модель здорового продакшна",
                variant: "mint",
                rows: [
                  { name: "postgres (SUPERUSER)", note: "Только для аварийных работ DBA, вход закрыт для приложений", status: "bad" },
                  { name: "migrator (DDL)", note: "Владелец таблиц: запускает миграции схем в CI/CD (`CREATE/ALTER TABLE`)", status: "" },
                  { name: "app_rw (DML)", note: "Рабочая роль приложения: только `SELECT, INSERT, UPDATE, DELETE`", status: "good" },
                  { name: "analytics_ro (RO)", note: "Роль для BI/аналитиков и экспортеров: строго `SELECT` (лучше на Read Replica)", status: "good" }
                ]
              }
            ]
          },
          {
            title: "Групповые роли, схемы и ALTER DEFAULT PRIVILEGES",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "В PostgreSQL пользователи и группы — это единая сущность **Role** (разница лишь в атрибуте `LOGIN`). Удобно создавать групповые роли (`NOLOGIN`), раздавать им права на схему и таблицы, а затем включать в них личные учётные записи сотрудников. С версии **PostgreSQL 15** права `CREATE` на схему `public` у группы `PUBLIC` отозваны по умолчанию." },
              { type: "code", lang: "sql", runnable: false, code: "-- Групповая роль только для чтения\nCREATE ROLE readonly_group NOLOGIN;\nGRANT USAGE ON SCHEMA public TO readonly_group;\nGRANT SELECT ON ALL TABLES IN SCHEMA public TO readonly_group;\n\n-- Чтобы будущие таблицы мигратора тоже были видны на чтение!\nALTER DEFAULT PRIVILEGES FOR ROLE migrator IN SCHEMA public\n  GRANT SELECT ON TABLES TO readonly_group;\n\n-- Личная учётка аналитика\nCREATE ROLE bi_bot LOGIN PASSWORD 'strong-secret';\nGRANT readonly_group TO bi_bot;" }
            ]
          },
          {
            title: "Аутентификация scram-sha-256 и принудительный TLS (hostssl)",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "В `pg_hba.conf` забудьте про `trust` (вход вообще без пароля) и устаревший `md5` (уязвим к перебору и не защищает обмен от replay-атак). Современный стандарт PostgreSQL — **`scram-sha-256`** в связке с **`hostssl`**, который отклоняет незашифрованные TCP-подключения." },
              { type: "case", title: "Из практики: случайный DROP TABLE от аналитика", text: "Аналитик подключался к базе из DBeaver под общей учёткой с правами владельца БД, чтобы строить отчёты. Перепутав вкладку тестового и боевого стенда, он запустил очистку таблицы `orders`. Если бы у BI была отдельная роль `readonly_group` на реплике, PostgreSQL просто вернул бы `ERROR: permission denied for table orders`." }
            ]
          },
          {
            title: "Проверка прав и словарик",
            estMin: 3,
            blocks: [
              { type: "callout", variant: "warn", title: "Не забывайте про ALTER DEFAULT PRIVILEGES", text: "`GRANT SELECT ON ALL TABLES` действует только на **уже существующие** таблицы! После первой же новой миграции `analytics_ro` получит `permission denied`, если заранее не настроен `ALTER DEFAULT PRIVILEGES`." },
              { type: "code", lang: "bash", code: "psql -c \"SELECT current_user\"\npsql -c \"\\dt\"" },
              {
                type: "glossary",
                items: [
                  { term: "Least Privilege", desc: "Выдача каждой роли строго минимального набора прав, необходимого для её задачи." },
                  { term: "scram-sha-256", desc: "Современный криптостойкий метод аутентификации с солью и защитой от перехвата хэша." },
                  { term: "hostssl", desc: "Тип правила в `pg_hba.conf`, требующий обязательного TLS-шифрования соединения." },
                  { term: "ALTER DEFAULT PRIVILEGES", desc: "Правило автоматической выдачи прав на все новые таблицы, которые появятся после миграций." }
                ]
              }
            ]
          }
        ]
      },
      {
        id: "m14-l05-pg-roles-practice",
        kind: "practice",
        category: "PostgreSQL · Практика",
        title: "Практика: роли, схемы и права",
        durationMin: 7,
        lab: {
          goal: "Урезать права в `roles.sql` до `GRANT SELECT`, заменить `md5` на `scram-sha-256` в `pg_hba.conf` и применить команды создания роли через `psql`.",
          briefing: "Подготовьте безопасный доступ для BI-отчётов в `/home/devops/pg-rbac`:\n\n1. В файле `roles.sql` замените избыточное `GRANT ALL PRIVILEGES` на `GRANT SELECT`.\n2. В `/etc/postgresql/16/main/pg_hba.conf` замените устаревший `md5` на `scram-sha-256`.\n3. Выполните в `psql` создание роли и выдачу прав чтения:\n   `psql -c \"CREATE ROLE readonly_bi LOGIN\"`\n   `psql -c \"GRANT SELECT ON ALL TABLES IN SCHEMA public TO readonly_bi\"`",
          hints: [
            "`sed -i 's/ALL PRIVILEGES/SELECT/g' roles.sql`",
            "`sed -i 's/md5/scram-sha-256/g' /etc/postgresql/16/main/pg_hba.conf`",
            "`psql -c \"CREATE ROLE readonly_bi LOGIN\"` и `psql -c \"GRANT SELECT ON ALL TABLES IN SCHEMA public TO readonly_bi\"`"
          ],
          solution: "sed -i 's/ALL PRIVILEGES/SELECT/g' roles.sql\nsed -i 's/md5/scram-sha-256/g' /etc/postgresql/16/main/pg_hba.conf\npsql -c \"CREATE ROLE readonly_bi LOGIN\"\npsql -c \"GRANT SELECT ON ALL TABLES IN SCHEMA public TO readonly_bi\"",
          envSpec: {
            hostname: "pg-prod-01",
            initialCwd: "/home/devops/pg-rbac",
            initialFiles: {
              "/home/devops/pg-rbac/roles.sql": "CREATE ROLE readonly_bi LOGIN;\nGRANT USAGE ON SCHEMA public TO readonly_bi;\nGRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO readonly_bi;",
              "/etc/postgresql/16/main/pg_hba.conf": "hostssl  shop_db  readonly_bi  10.0.2.0/24  md5"
            }
          },
          checks: [
            { label: "В roles.sql выданы только права GRANT SELECT (без ALL PRIVILEGES)", check: (e) => { const f = e.files["/home/devops/pg-rbac/roles.sql"] || ""; return f.includes("GRANT SELECT") && !f.includes("ALL PRIVILEGES"); } },
            { label: "В pg_hba.conf используется scram-sha-256 вместо md5", check: (e) => { const f = e.files["/etc/postgresql/16/main/pg_hba.conf"] || ""; return f.includes("scram-sha-256") && !f.includes("md5"); } },
            { label: "Через psql выполнены CREATE ROLE readonly_bi и GRANT SELECT", check: (e) => e.history.some((c) => c.includes("CREATE ROLE readonly_bi")) && e.history.some((c) => c.includes("GRANT SELECT")) }
          ]
        }
      },
      {
        id: "m14-l06-pg-troubleshoot-theory",
        kind: "theory",
        category: "PostgreSQL · Теория",
        title: "Траблшутинг PostgreSQL",
        durationMin: 18,
        steps: [
          {
            title: "Живая диагностика: pg_stat_activity и блокировки (locks)",
            estMin: 5,
            blocks: [
              { type: "paragraph", text: "Когда сайт резко «встал», первым делом откройте системное представление **`pg_stat_activity`** — это `ps aux` мира PostgreSQL. Оно показывает каждое открытое соединение, его состояние (`active`, `idle`, `idle in transaction`), событие ожидания (`wait_event`) и текст текущего SQL-запроса." },
              {
                type: "visual-files",
                title: "Состояния соединений в pg_stat_activity",
                variant: "mint",
                rows: [
                  { name: "active", note: "Прямо сейчас выполняется запрос (смотрим duration > 5s и wait_event_type = Lock)", status: "" },
                  { name: "idle", note: "Соединение открыто и ждёт команд (много idle → нужен PgBouncer)", status: "" },
                  { name: "idle in transaction", note: "ОПАСНО: транзакция открыта, но не закрыта — держит блокировки и мешает Autovacuum!", status: "bad" }
                ]
              },
              { type: "code", lang: "sql", runnable: false, code: "-- Топ долгих активных запросов и блокировок\nSELECT pid, state, now() - query_start AS duration, wait_event_type, left(query, 80)\nFROM pg_stat_activity\nWHERE state <> 'idle'\nORDER BY duration DESC;\n\n-- Мягкая отмена запроса / жёсткий разрыв сессии\nSELECT pg_cancel_backend(12345);\nSELECT pg_terminate_backend(12345);" }
            ]
          },
          {
            title: "Поиск тормозов: pg_stat_statements и EXPLAIN ANALYZE",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Расширение **`pg_stat_statements`** агрегирует статистику всех запросов за время работы базы (кто съел больше всего суммарного CPU). Когда виновник найден, запускают **`EXPLAIN (ANALYZE, BUFFERS)`**: если на таблице в 10 миллионов строк планировщик делает **`Seq Scan`** (полное чтение таблицы с диска) вместо **`Index Scan`**, нужен индекс." },
              { type: "callout", variant: "warn", title: "Никогда не делайте обычный CREATE INDEX на проде!", text: "Обычный `CREATE INDEX` вешает блокировку записи на всю таблицу — заказы встанут на минуты! На продакшне всегда используйте **`CREATE INDEX CONCURRENTLY`**, который строит индекс в фоне без блокировки записей." }
            ]
          },
          {
            title: "Autovacuum, Bloat и пулинг соединений PgBouncer",
            estMin: 5,
            blocks: [
              { type: "paragraph", text: "Из-за MVCC каждый `UPDATE` и `DELETE` оставляет на диске мёртвые строки (dead tuples). Фоновый процесс **`Autovacuum`** регулярно помечает это пространство как свободное для переиспользования, обновляет статистику планировщика (`ANALYZE`) и защищает базу от критического переполнения счётчика транзакций (**Transaction ID Wraparound**)." },
              { type: "paragraph", text: "Вторая классическая болезнь продакшна — исчерпание `max_connections` микросервисами. Между приложением и PostgreSQL ставят лёгкий пулер **`PgBouncer`** в режиме **`transaction`**: 2 000 клиентских подключений от Подов Kubernetes обслуживаются всего 40–60 реальными серверными процессами PostgreSQL, экономя гигабайты RAM." },
              { type: "case", title: "Из практики: таблица раздулась в 4 раза из-за забытого транзакционного курсора", text: "Один скрипт открыл транзакцию `BEGIN;`, получил ошибку в Python и не вызвал `ROLLBACK`, оставшись висеть в статусе `idle in transaction` на 12 часов. Пока эта транзакция жила, `Autovacuum` не имел права очищать ни одну изменённую строку в активно обновляемой таблице сессий — она разрослась с 4 ГБ до 18 ГБ. Профилактика: задайте `idle_in_transaction_session_timeout = '5min'` в `postgresql.conf`!" }
            ]
          },
          {
            title: "Диагностика в терминале и словарик",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Проверьте текущую нагрузку по подключениям и план выполнения запроса прямо сейчас:" },
              { type: "code", lang: "bash", code: "psql -c \"SELECT * FROM pg_stat_activity\"\npsql -c \"EXPLAIN ANALYZE SELECT * FROM orders\"" },
              {
                type: "glossary",
                items: [
                  { term: "pg_stat_activity", desc: "Системное представление активных подключений, состояний транзакций и текущих SQL-запросов." },
                  { term: "EXPLAIN ANALYZE", desc: "Реальное выполнение запроса с отчётом планировщика (Seq Scan vs Index Scan, реальное время, буферы)." },
                  { term: "Autovacuum", desc: "Фоновый процесс очистки мёртвых кортежей MVCC, обновления статистики и защиты от XID Wraparound." },
                  { term: "PgBouncer", desc: "Лёгкий пулер соединений перед PostgreSQL (режим `transaction` мультиплексирует тысячи клиентов в десятки коннектов)." },
                  { term: "Table Bloat", desc: "Раздувание таблиц и индексов на диске из-за невычищенных мёртвых версий строк." }
                ]
              }
            ]
          }
        ]
      },
      {
        id: "m14-l07-pg-troubleshoot-practice",
        kind: "practice",
        category: "PostgreSQL · Практика",
        title: "Практика: траблшутинг PostgreSQL",
        durationMin: 8,
        lab: {
          goal: "Диагностировать переполнение соединений и медленный запрос, перевести `PgBouncer` в режим `transaction` (`default_pool_size = 40`) и перезапустить пулер.",
          briefing: "На продакшне почти исчерпан лимит соединений PostgreSQL (`96 / 100`) и тормозит таблица `orders`:\n\n1. Проверьте подключения: `psql -c \"SELECT * FROM pg_stat_activity\"` и найдите медленный запрос в `/var/log/postgresql/slow.log` (`grep Seq /var/log/postgresql/slow.log`).\n2. В `/etc/pgbouncer/pgbouncer.ini` измените `pool_mode = session` на `pool_mode = transaction` и `default_pool_size = 10` на `default_pool_size = 40`.\n3. Проанализируйте запрос: `psql -c \"EXPLAIN ANALYZE SELECT * FROM orders WHERE user_id = 42\"` и перезапустите пулер `systemctl restart pgbouncer`.",
          hints: [
            "`psql -c \"SELECT * FROM pg_stat_activity\"` и `grep Seq /var/log/postgresql/slow.log`",
            "`sed -i 's/pool_mode = session/pool_mode = transaction/g' /etc/pgbouncer/pgbouncer.ini` и `sed -i 's/default_pool_size = 10/default_pool_size = 40/g' /etc/pgbouncer/pgbouncer.ini`",
            "`psql -c \"EXPLAIN ANALYZE SELECT * FROM orders WHERE user_id = 42\"` и `systemctl restart pgbouncer`"
          ],
          solution: "psql -c \"SELECT * FROM pg_stat_activity\"\ngrep Seq /var/log/postgresql/slow.log\nsed -i 's/pool_mode = session/pool_mode = transaction/g' /etc/pgbouncer/pgbouncer.ini\nsed -i 's/default_pool_size = 10/default_pool_size = 40/g' /etc/pgbouncer/pgbouncer.ini\npsql -c \"EXPLAIN ANALYZE SELECT * FROM orders WHERE user_id = 42\"\nsystemctl restart pgbouncer",
          envSpec: {
            hostname: "pg-prod-01",
            initialCwd: "/etc/pgbouncer",
            initialFiles: {
              "/etc/pgbouncer/pgbouncer.ini": "[pgbouncer]\nlisten_port = 6432\npool_mode = session\nmax_client_conn = 2000\ndefault_pool_size = 10",
              "/var/log/postgresql/slow.log": "2026-12-06 18:10:11 duration: 3420 ms  plan: Seq Scan on orders (user_id=42)\n2026-12-06 18:10:19 duration: 2980 ms  plan: Seq Scan on orders (user_id=99)"
            },
            services: {
              pgbouncer: { active: true, enabled: true, port: 6432, desc: "PgBouncer connection pooler" },
              postgresql: { active: true, enabled: true, port: 5432, desc: "PostgreSQL 16" }
            },
            db: {
              tables: ["users", "orders", "payments"],
              maxConnections: 100,
              activeConnections: 96,
              backupCreated: false,
              redis: {}
            }
          },
          checks: [
            { label: "Проверены подключения pg_stat_activity и выполнен EXPLAIN ANALYZE", check: (e) => e.history.some((c) => c.includes("pg_stat_activity")) && e.history.some((c) => c.includes("EXPLAIN ANALYZE")) },
            { label: "В pgbouncer.ini включён pool_mode = transaction и default_pool_size = 40", check: (e) => { const f = e.files["/etc/pgbouncer/pgbouncer.ini"] || ""; return f.includes("pool_mode = transaction") && f.includes("default_pool_size = 40"); } },
            { label: "Сервис pgbouncer перезапущен и работает", check: (e) => e.services.pgbouncer?.active && e.history.some((c) => c.includes("systemctl restart pgbouncer")) }
          ]
        }
      },
      {
        id: "m14-l08-pg-backups-pitr-theory",
        kind: "theory",
        category: "PostgreSQL · Теория",
        title: "Бэкапы и Point-in-Time Recovery",
        durationMin: 17,
        steps: [
          {
            title: "Логический (pg_dump) vs Физический бэкап (pg_basebackup)",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Выбор инструмента резервного копирования зависит от размера базы и требований бизнеса по RPO/RTO. **`pg_dump`** выгружает логический SQL (или сжатый архив `-Fc`) — его удобно перенести на другую версию PostgreSQL или снять перед миграцией одной таблицы. Но базу размером 800 ГБ `pg_dump` будет дампить и восстанавливать часами, и он **не умеет** восстанавливать состояние между бэкапами." },
              {
                type: "visual-files",
                title: "Сравнение стратегий бэкапов PostgreSQL",
                variant: "mint",
                rows: [
                  { name: "pg_dump / pg_restore", note: "Логический срез одной БД; переносим между мажорными версиями, но нет PITR", status: "" },
                  { name: "pg_basebackup + WAL", note: "Физическая копия кластера + поток WAL-файлов → быстрое восстановление и PITR до секунды", status: "good" },
                  { name: "pgBackRest / WAL-G", note: "Прод-инструменты: инкрементальные бэкапы, сжатие, шифрование и выгрузка WAL сразу в S3", status: "good" }
                ]
              }
            ]
          },
          {
            title: "Как устроен Point-in-Time Recovery (PITR)",
            estMin: 5,
            blocks: [
              { type: "paragraph", text: "Идея **PITR** проста и гениальна: раз в сутки снимается физический базовый бэкап (`pg_basebackup`), а каждые 16 МБ (или каждую минуту) заполненный WAL-сегмент автоматически копируется во внешнее хранилище S3 (`archive_mode = on`). Если в 14:32 кто-то по ошибке выполнил `DELETE FROM orders;` без `WHERE`, мы разворачиваем ночной базовый бэкап и проигрываем WAL-журнал ровно до **`14:31:55`**!" },
              { type: "code", lang: "conf", runnable: false, code: "# Включение непрерывной архивации WAL в postgresql.conf\nwal_level = replica\narchive_mode = on\narchive_command = 'wal-g wal-push %p'\n\n# Параметры восстановления на точную секунду (PITR)\nrestore_command = 'wal-g wal-fetch %f %p'\nrecovery_target_time = '2026-12-06 14:31:55+03'\nrecovery_target_action = 'promote'" }
            ]
          },
          {
            title: "Правило 3-2-1 и обязательная проверка restore",
            estMin: 4,
            blocks: [
              { type: "case", title: "Из практики: три года идеальных бэкапов... пустого файла", text: "Крон-скрипт `pg_dump > backup.sql` три года присылал в Telegram статус «OK». В день реального падения диска выяснилось, что в скрипте не было `set -o pipefail`, пароль истёк два года назад, и все бэкапы весили ровно 0 байт. С тех пор правило железное: автоматический ночной тест восстановления (`restore`) на отдельный стенд с проверкой `SELECT count(*) FROM orders`!" },
              { type: "callout", variant: "warn", title: "Репликация ≠ бэкап!", text: "Если разработчик выполнит `DROP TABLE payments;` на Primary, потоковая репликация послушно и мгновенно удалит таблицу `payments` на всех репликах за 10 миллисекунд! Реплика спасает от поломки «железа», но от логических ошибок людей спасает только внешний бэкап и PITR." }
            ]
          },
          {
            title: "Снятие дампа в терминале и словарик",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Снимите логический дамп в тренажёре и проверьте, что файл реально создан и не пустой:" },
              { type: "code", lang: "bash", code: "pg_dump -f demo_backup.sql\ncat demo_backup.sql" },
              {
                type: "glossary",
                items: [
                  { term: "pg_dump", desc: "Утилита логического дампа одной БД PostgreSQL (SQL или сжатый формат `-Fc` для `pg_restore`)." },
                  { term: "pg_basebackup", desc: "Снятие согласованной физической копии всего кластера PostgreSQL без остановки работы." },
                  { term: "PITR", desc: "Point-in-Time Recovery — восстановление БД на точную секунду времени из базового бэкапа и архива WAL." },
                  { term: "WAL-G / pgBackRest", desc: "Промышленные менеджеры бэкапов PostgreSQL с потоковой архивацией WAL в S3 и дедупликацией." }
                ]
              }
            ]
          }
        ]
      },
      {
        id: "m14-l09-pg-backups-pitr-practice",
        kind: "practice",
        category: "PostgreSQL · Практика",
        title: "Практика: бэкапы и восстановление на точку во времени",
        durationMin: 8,
        lab: {
          goal: "Включить архивацию WAL (`archive_mode = on`), снять предрелизный дамп `shop_pre_release.sql` и задать целевое время восстановления PITR в `recovery.conf`.",
          briefing: "Настраиваем защиту от потери данных в `/home/devops/pg-pitr`:\n\n1. В `/etc/postgresql/16/main/postgresql.conf` включите архивацию WAL: замените `archive_mode = off` на `archive_mode = on`.\n2. Снимите дамп базы в текущий каталог: `pg_dump -f /home/devops/pg-pitr/shop_pre_release.sql` и проверьте его содержимое командой `cat shop_pre_release.sql`.\n3. В файле `/home/devops/pg-pitr/recovery.conf` укажите целевую секунду до аварии: замените `TBD` на `2026-12-06 14:31:55`.",
          hints: [
            "`sed -i 's/archive_mode = off/archive_mode = on/g' /etc/postgresql/16/main/postgresql.conf`",
            "`pg_dump -f /home/devops/pg-pitr/shop_pre_release.sql` и `cat shop_pre_release.sql`",
            "`sed -i 's/TBD/2026-12-06 14:31:55/g' recovery.conf`"
          ],
          solution: "sed -i 's/archive_mode = off/archive_mode = on/g' /etc/postgresql/16/main/postgresql.conf\npg_dump -f /home/devops/pg-pitr/shop_pre_release.sql\ncat shop_pre_release.sql\nsed -i 's/TBD/2026-12-06 14:31:55/g' recovery.conf",
          envSpec: {
            hostname: "pg-backup-01",
            initialCwd: "/home/devops/pg-pitr",
            initialFiles: {
              "/etc/postgresql/16/main/postgresql.conf": "wal_level = replica\narchive_mode = off\narchive_command = 'wal-g wal-push %p'",
              "/home/devops/pg-pitr/recovery.conf": "restore_command = 'wal-g wal-fetch %f %p'\nrecovery_target_time = 'TBD'\nrecovery_target_action = 'promote'"
            }
          },
          checks: [
            { label: "В postgresql.conf включена архивация WAL (archive_mode = on)", check: (e) => (e.files["/etc/postgresql/16/main/postgresql.conf"] || "").includes("archive_mode = on") },
            { label: "Создан и проверен дамп /home/devops/pg-pitr/shop_pre_release.sql", check: (e) => e.db.backupCreated && "/home/devops/pg-pitr/shop_pre_release.sql" in e.files },
            { label: "В recovery.conf задан recovery_target_time = '2026-12-06 14:31:55'", check: (e) => (e.files["/home/devops/pg-pitr/recovery.conf"] || "").includes("2026-12-06 14:31:55") }
          ]
        }
      },
      {
        id: "m14-l10-pg-replication-theory",
        kind: "theory",
        category: "PostgreSQL · Теория",
        title: "Репликация и отказоустойчивость",
        durationMin: 18,
        videos: [
          { title: "ВСЕ ЧТО НАДО ЗНАТЬ ПРО БАЗЫ ДАННЫХ НА СОБЕСЕДОВАНИЯХ DEVOPS", url: "https://www.youtube.com/watch?v=uMnJaoH9wts" }
        ],
        steps: [
          {
            title: "Потоковая репликация (Streaming Replication) и слоты",
            estMin: 5,
            blocks: [
              { type: "paragraph", text: "Один сервер PostgreSQL — это единая точка отказа (SPOF). В **Streaming Replication** главный узел (**Primary**) принимает запись и в реальном времени передаёт поток WAL-записей через процесс `walsender` на резервные узлы (**Standby / Read Replicas**), где `walreceiver` применяет их на лету. При этом Standby может обслуживать тяжёлые аналитические `SELECT`-запросы, разгружая Primary." },
              { type: "paragraph", text: "Чтобы Primary не удалил WAL-сегменты, пока реплика ненадолго отвалилась, используют **Replication Slots**. Но у слотов есть коварная особенность: если реплика умерла насовсем, а слот не удалён (и не задан `max_slot_wal_keep_size`), Primary будет копить WAL до полного заполнения диска и упадёт сам!" }
            ]
          },
          {
            title: "Асинхронная vs синхронная репликация",
            estMin: 4,
            blocks: [
              {
                type: "visual-files",
                title: "Компромисс между скоростью записи и RPO",
                variant: "mint",
                rows: [
                  { name: "Асинхронная (по умолчанию)", note: "Primary отвечает COMMIT сразу после записи в свой WAL: минимальная задержка, но при внезапной смерти узла возможен лаг в миллисекунды", status: "" },
                  { name: "Синхронная (synchronous_commit)", note: "Primary ждёт подтверждения записи WAL минимум от одной Standby: RPO = 0, но чуть выше задержка записи", status: "good" },
                  { name: "Logical Replication", note: "Репликация отдельных таблиц и zero-downtime апгрейд мажорных версий (например, PG 14 → PG 16)", status: "" }
                ]
              }
            ]
          },
          {
            title: "Patroni + etcd + HAProxy и защита от Split-Brain",
            estMin: 5,
            blocks: [
              { type: "paragraph", text: "Сам PostgreSQL не умеет автоматически переключать роль Primary на Standby при падении сервера. В продакшне этим управляет **Patroni**: демон на каждом узле БД держит короткий TTL-ключ лидера в распределённом консенсус-хранилище **etcd** (минимум 3 узла для кворума Raft). Если Primary пропадает, лидер-лок истекает за 30 секунд, Patroni проводит выборы самой свежей реплики, делает ей `promote`, а **HAProxy** (опрашивая REST API Patroni `/primary` и `/replica`) автоматически перенаправляет трафик приложений на новый Primary." },
              { type: "case", title: "Из практики: Split-Brain при ручном переключении", text: "Сеть между двумя дата-центрами моргнула на 20 секунд. Дежурный решил, что Primary умер, и вручную выполнил `pg_ctl promote` на Standby. Когда сеть вернулась, в продакшне одновременно работали **два Primary**, и часть клиентов писала заказы в первый, а часть — во второй! Слить две разошедшиеся БД почти невозможно. Patroni исключает Split-Brain: старый Primary при потере связи с etcd сам переводит себя в режим `read-only`." }
            ]
          },
          {
            title: "Проверка статуса репликации и словарик",
            estMin: 4,
            blocks: [
              { type: "callout", variant: "warn", title: "Всегда нечётное число узлов etcd (3 или 5)", text: "Кластеру консенсуса Raft для кворума нужно строго больше половины голосов (`N/2 + 1`). Кластер из 2 узлов хуже 1 — при потере одного узла кворум исчезает и переключение невозможно. Минимум для HA — **3 узла**." },
              { type: "code", lang: "bash", code: "psql -c \"SELECT * FROM pg_stat_replication\"" },
              {
                type: "glossary",
                items: [
                  { term: "Streaming Replication", desc: "Непрерывная передача WAL-потока с Primary на Standby-реплики по сети." },
                  { term: "Replication Slot", desc: "Механизм удержания нужных WAL-сегментов на Primary (обязательно ограничивайте `max_slot_wal_keep_size`)." },
                  { term: "Patroni", desc: "Оркестратор высокой доступности PostgreSQL: автовыборы Primary, failover и защита от Split-Brain через etcd." },
                  { term: "Split-Brain", desc: "Аварийная ситуация с двумя активными Primary одновременно, ведущая к расхождению и потере данных." }
                ]
              }
            ]
          }
        ]
      },
      {
        id: "m14-l11-pg-replication-practice",
        kind: "practice",
        category: "PostgreSQL · Практика",
        title: "Практика: потоковая репликация и переключение",
        durationMin: 8,
        lab: {
          goal: "Включить `wal_level = replica` и `max_wal_senders = 10` в `postgresql.conf`, активировать `synchronous_mode: true` в `patroni.yml`, перезапустить PostgreSQL и проверить `pg_stat_replication`.",
          briefing: "Готовим HA-кластер PostgreSQL + Patroni в `/home/devops/pg-ha`:\n\n1. В `/etc/postgresql/16/main/postgresql.conf` замените `wal_level = minimal` на `wal_level = replica` и `max_wal_senders = 0` на `max_wal_senders = 10`.\n2. В `/home/devops/pg-ha/patroni.yml` включите синхронную защиту от потери транзакций: замените `synchronous_mode: false` на `synchronous_mode: true`.\n3. Перезапустите службу `systemctl restart postgresql` и проверьте статус репликации: `psql -c \"SELECT * FROM pg_stat_replication\"`.",
          hints: [
            "`sed -i 's/wal_level = minimal/wal_level = replica/g' /etc/postgresql/16/main/postgresql.conf` и `sed -i 's/max_wal_senders = 0/max_wal_senders = 10/g' /etc/postgresql/16/main/postgresql.conf`",
            "`sed -i 's/synchronous_mode: false/synchronous_mode: true/g' patroni.yml`",
            "`systemctl restart postgresql` и `psql -c \"SELECT * FROM pg_stat_replication\"`"
          ],
          solution: "sed -i 's/wal_level = minimal/wal_level = replica/g' /etc/postgresql/16/main/postgresql.conf\nsed -i 's/max_wal_senders = 0/max_wal_senders = 10/g' /etc/postgresql/16/main/postgresql.conf\nsed -i 's/synchronous_mode: false/synchronous_mode: true/g' patroni.yml\nsystemctl restart postgresql\npsql -c \"SELECT * FROM pg_stat_replication\"",
          envSpec: {
            hostname: "pg-primary-01",
            initialCwd: "/home/devops/pg-ha",
            initialFiles: {
              "/etc/postgresql/16/main/postgresql.conf": "listen_addresses = '*'\nwal_level = minimal\nmax_wal_senders = 0\nmax_slot_wal_keep_size = 20GB",
              "/home/devops/pg-ha/patroni.yml": "scope: pg-prod-cluster\nname: pg-primary-01\nbootstrap:\n  dcs:\n    ttl: 30\n    loop_wait: 10\n    synchronous_mode: false"
            },
            services: {
              postgresql: { active: true, enabled: true, port: 5432, desc: "PostgreSQL 16 Primary" }
            }
          },
          checks: [
            { label: "В postgresql.conf настроены wal_level = replica и max_wal_senders = 10", check: (e) => { const f = e.files["/etc/postgresql/16/main/postgresql.conf"] || ""; return f.includes("wal_level = replica") && f.includes("max_wal_senders = 10"); } },
            { label: "В patroni.yml включён synchronous_mode: true", check: (e) => (e.files["/home/devops/pg-ha/patroni.yml"] || "").includes("synchronous_mode: true") },
            { label: "Служба postgresql перезапущена и проверен pg_stat_replication", check: (e) => e.services.postgresql?.active && e.history.some((c) => c.includes("systemctl restart postgresql")) && e.history.some((c) => c.includes("pg_stat_replication")) }
          ]
        }
      },
      {
        id: "m14-l12-mission-pre-release",
        kind: "practice",
        category: "Миссия · Модуль 14",
        title: "Миссия: Ночь перед релизом",
        durationMin: 9,
        lab: {
          goal: "Провести предрелизный аудит БД, закрыть небезопасный `trust` в `pg_hba.conf`, перезагрузить PostgreSQL и снять защищённый (`chmod 600`) дамп перед миграцией.",
          briefing: "Через час команда выкатывает крупную миграцию таблицы `orders`. Ваша задача — перестраховать базу на `pg-prod-01` (`/home/devops/release-prep`):\n\n1. Проверьте список таблиц и текущие подключения: `psql -c \"\\dt\"` и `psql -c \"SELECT * FROM pg_stat_activity\"`.\n2. Закройте найденную дыру в `/etc/postgresql/16/main/pg_hba.conf`: замените `trust` на `scram-sha-256` и выполните мягкую перезагрузку `systemctl reload postgresql`.\n3. Снимите страховочный дамп `pg_dump -f /home/devops/release-prep/before_migration.sql` и ограничьте права доступа к файлу (`chmod 600 /home/devops/release-prep/before_migration.sql`).",
          hints: [
            "`psql -c \"\\dt\"` и `psql -c \"SELECT * FROM pg_stat_activity\"`",
            "`sed -i 's/trust/scram-sha-256/g' /etc/postgresql/16/main/pg_hba.conf` и `systemctl reload postgresql`",
            "`pg_dump -f /home/devops/release-prep/before_migration.sql` и `chmod 600 /home/devops/release-prep/before_migration.sql`"
          ],
          solution: "psql -c \"\\dt\"\npsql -c \"SELECT * FROM pg_stat_activity\"\nsed -i 's/trust/scram-sha-256/g' /etc/postgresql/16/main/pg_hba.conf\nsystemctl reload postgresql\npg_dump -f /home/devops/release-prep/before_migration.sql\nchmod 600 /home/devops/release-prep/before_migration.sql",
          envSpec: {
            hostname: "pg-prod-01",
            initialCwd: "/home/devops/release-prep",
            initialFiles: {
              "/etc/postgresql/16/main/pg_hba.conf": "# TYPE  DATABASE  USER     ADDRESS       METHOD\nhostssl shop_db   app_rw   10.0.1.0/24   trust"
            },
            services: {
              postgresql: { active: true, enabled: true, port: 5432, desc: "PostgreSQL 16 Production" }
            }
          },
          checks: [
            { label: "Проведён аудит таблиц (\\dt) и подключений (pg_stat_activity)", check: (e) => e.history.some((c) => c.includes("\\dt")) && e.history.some((c) => c.includes("pg_stat_activity")) },
            { label: "В pg_hba.conf заменён trust на scram-sha-256 и выполнен systemctl reload postgresql", check: (e) => { const f = e.files["/etc/postgresql/16/main/pg_hba.conf"] || ""; return f.includes("scram-sha-256") && !f.includes("trust") && e.history.some((c) => c.includes("systemctl reload postgresql")); } },
            { label: "Снят дамп before_migration.sql и выставлены права 600", check: (e) => e.db.backupCreated && "/home/devops/release-prep/before_migration.sql" in e.files && e.permissions["/home/devops/release-prep/before_migration.sql"] === "600" }
          ]
        }
      },
      {
        id: "m14-l13-redis-core-theory",
        kind: "theory",
        category: "Redis · Теория",
        title: "Redis: структуры данных и персистентность",
        durationMin: 17,
        steps: [
          {
            title: "Зачем нужен Redis и его ключевые структуры данных",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "**Redis** хранит данные непосредственно в оперативной памяти и обрабатывает команды в сверхбыстром однопоточном цикле событий (event loop), отдавая сотни тысяч операций в секунду с задержкой **менее 1 мс**. Он снимает 80–90% повторяющихся чтений с PostgreSQL." },
              {
                type: "list",
                items: [
                  "**`String`** — кэш страниц/JSON, счётчики (`INCR`) и rate-limiting с автоматическим `TTL` (сроком жизни);",
                  "**`Hash`** — хранение объектов с полями (например, сессия пользователя `session:42` с полями `role`, `ip`);",
                  "**`List` / `Stream`** — лёгкие очереди задач и потоки событий;",
                  "**`Set` / `Sorted Set (ZSET)`** — уникальные теги, рейтинги, лидерборды и отложенные задачи по timestamp."
                ]
              }
            ]
          },
          {
            title: "Персистентность: RDB vs AOF и гибридный режим",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Несмотря на работу в RAM, Redis умеет сохранять данные на диск двумя механизмами (на проде их часто включают вместе):" },
              {
                type: "visual-files",
                title: "Сравнение RDB и AOF",
                variant: "mint",
                rows: [
                  { name: "RDB (Snapshotting)", note: "Компактный бинарный дамп по расписанию (через fork + Copy-on-Write). Быстрый рестарт, но можно потерять последние минуты", status: "" },
                  { name: "AOF (Append-Only File)", note: "Журнал каждой команды записи (`appendonly yes`, `appendfsync everysec`). Потеря максимум 1 секунда, но файл больше", status: "good" },
                  { name: "Гибрид (RDB + AOF)", note: "В Redis 7 по умолчанию включён `aof-use-rdb-preamble yes` — быстрый старт RDB + надёжный хвост AOF", status: "good" }
                ]
              }
            ]
          },
          {
            title: "Лимит памяти maxmemory и политики вытеснения (maxmemory-policy)",
            estMin: 5,
            blocks: [
              { type: "paragraph", text: "Самая частая ошибка настройки Redis — оставить `maxmemory 0` (без ограничений) или `noeviction` для кэша. Всегда задавайте жёсткий потолок RAM (`maxmemory 2gb`, оставляя запас 30–40% под `fork()` RDB/AOF!) и правильную стратегию вытеснения ключей:" },
              { type: "code", lang: "conf", runnable: false, code: "# /etc/redis/redis.conf\nmaxmemory 2gb\nmaxmemory-policy allkeys-lru   # для кэша: вытеснять самые давно неиспользовавшиеся ключи\n# maxmemory-policy volatile-lru # вытеснять только ключи с заданным TTL\n# maxmemory-policy noeviction   # для очередей/состояния: возвращать ошибку вместо удаления\n\nappendonly yes\nappendfsync everysec" },
              { type: "case", title: "Из практики: как Redis убил PostgreSQL и положил прод командой KEYS *", text: "На общем сервере кэш Redis без `maxmemory` разросся до 14 ГБ, и OOM Killer ядра убил соседний процесс PostgreSQL. А через месяц другой инженер запустил `KEYS *` на 15 миллионах ключей — из-за однопоточности Redis полностью завис на 8 секунд, повесив все запросы авторизации. На проде вместо `KEYS *` всегда используйте неблокирующий `SCAN`!" }
            ]
          },
          {
            title: "Работа с redis-cli и словарик",
            estMin: 4,
            blocks: [
              { type: "callout", variant: "warn", title: "Не оставляйте Redis открытым в интернет без пароля", text: "Обязательно привязывайте `bind 127.0.0.1 10.0.1.30`, включайте `protected-mode yes` и задавайте сложный пароль (`requirepass` / ACL)." },
              { type: "code", lang: "bash", code: "redis-cli PING\nredis-cli INFO memory\nredis-cli SET cache:item 42\nredis-cli GET cache:item" },
              {
                type: "glossary",
                items: [
                  { term: "RDB", desc: "Периодический бинарный снимок памяти Redis на диск (`dump.rdb`) для компактных бэкапов и быстрого старта." },
                  { term: "AOF", desc: "Append-Only File — лог всех операций записи (`appendfsync everysec`), сокращающий потерю данных до 1 сек." },
                  { term: "maxmemory-policy", desc: "Правило поведения при заполнении `maxmemory` (`allkeys-lru`, `allkeys-lfu`, `volatile-lru`, `noeviction`)." },
                  { term: "TTL", desc: "Time To Live — автоматическое время истечения ключа кэша (`EXPIRE` / `SET key val EX 300`)." }
                ]
              }
            ]
          }
        ]
      },
      {
        id: "m14-l14-redis-memory-practice",
        kind: "practice",
        category: "Redis · Практика",
        title: "Практика: память, кэш и сохранение Redis",
        durationMin: 7,
        lab: {
          goal: "Ограничить память Redis до `512mb`, перевести политику вытеснения на `allkeys-lru`, включить `appendonly yes`, перезапустить службу и проверить запись ключа.",
          briefing: "Подготовьте кэш-сервер `redis-cache-01` к боевой нагрузке:\n\n1. В `/etc/redis/redis.conf` замените `maxmemory 0` на `maxmemory 512mb`, `noeviction` на `allkeys-lru` и `appendonly no` на `appendonly yes`.\n2. Перезапустите службу (`systemctl restart redis`) и проверьте состояние памяти (`redis-cli INFO memory`).\n3. Проверьте запись и чтение кэша: `redis-cli SET feature:checkout enabled` и `redis-cli GET feature:checkout`.",
          hints: [
            "`sed -i 's/maxmemory 0/maxmemory 512mb/g' /etc/redis/redis.conf`, `sed -i 's/noeviction/allkeys-lru/g' /etc/redis/redis.conf`, `sed -i 's/appendonly no/appendonly yes/g' /etc/redis/redis.conf`",
            "`systemctl restart redis` и `redis-cli INFO memory`",
            "`redis-cli SET feature:checkout enabled` и `redis-cli GET feature:checkout`"
          ],
          solution: "sed -i 's/maxmemory 0/maxmemory 512mb/g' /etc/redis/redis.conf\nsed -i 's/noeviction/allkeys-lru/g' /etc/redis/redis.conf\nsed -i 's/appendonly no/appendonly yes/g' /etc/redis/redis.conf\nsystemctl restart redis\nredis-cli INFO memory\nredis-cli SET feature:checkout enabled\nredis-cli GET feature:checkout",
          envSpec: {
            hostname: "redis-cache-01",
            initialCwd: "/etc/redis",
            initialFiles: {
              "/etc/redis/redis.conf": "bind 10.0.1.30\nport 6379\nmaxmemory 0\nmaxmemory-policy noeviction\nappendonly no\nappendfsync everysec"
            },
            services: {
              redis: { active: true, enabled: true, port: 6379, bind: "10.0.1.30", desc: "Redis In-Memory Store" }
            }
          },
          checks: [
            { label: "В redis.conf заданы maxmemory 512mb, allkeys-lru и appendonly yes", check: (e) => { const f = e.files["/etc/redis/redis.conf"] || ""; return f.includes("maxmemory 512mb") && f.includes("allkeys-lru") && f.includes("appendonly yes"); } },
            { label: "Служба redis перезапущена и проверена через redis-cli INFO memory", check: (e) => e.services.redis?.active && e.history.some((c) => c.includes("systemctl restart redis")) && e.history.some((c) => c.includes("INFO memory")) },
            { label: "Ключ feature:checkout установлен в значение enabled", check: (e) => e.db.redis["feature:checkout"] === "enabled" }
          ]
        }
      },
      {
        id: "m14-l15-redis-ha-theory",
        kind: "theory",
        category: "Redis · Теория",
        title: "Redis: репликация, Sentinel и Cluster",
        durationMin: 18,
        videos: [
          { title: "KAFKA ЗА 14 МИНУТ", url: "https://www.youtube.com/watch?v=L-6tg-JhdJI" }
        ],
        steps: [
          {
            title: "Репликация Master → Replica и пределы одного узла",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Для чтения и резервирования к главному Redis (**Master**) подключают реплики директивой `replicaof <master-ip> 6379`. Репликация в Redis асинхронная (`PSYNC`): Master принимает записи и фоном стримит команды на реплики. Но если Master выключится, реплики сами не станут мастером — нужен автоматический оркестратор **Redis Sentinel**." }
            ]
          },
          {
            title: "Redis Sentinel: кворум, SDOWN/ODOWN и автопереключение",
            estMin: 5,
            blocks: [
              { type: "paragraph", text: "**Redis Sentinel** — это кластер из минимум **3 независимых наблюдателей** (обычно на отдельных нодах). Когда один Sentinel не получает `PONG` от мастера за `down-after-milliseconds`, он помечает его как субъективно упавший (**`SDOWN`**). Когда с ним соглашается число наблюдателей не меньше **`quorum`** (для 3 узлов — `quorum = 2`), мастер объявляется объективно упавшим (**`ODOWN`**), Sentinel выбирает новую реплику, переводит её в Master и оповещает клиентов." },
              {
                type: "visual-files",
                title: "Архитектуры развёртывания Redis",
                variant: "mint",
                rows: [
                  { name: "Standalone (1 узел)", note: "Только dev/stage или некритичный кэш (единая точка отказа)", status: "" },
                  { name: "Master + Replicas + Sentinel (3+)", note: "Высокая доступность (HA) и авто-failover, когда все данные помещаются в RAM одной ноды", status: "good" },
                  { name: "Redis Cluster (6+ узлов)", note: "Горизонтальное шардирование по 16384 хэш-слотам + встроенный failover для сотен ГБ данных", status: "good" }
                ]
              },
              { type: "code", lang: "conf", runnable: false, code: "# /etc/redis/sentinel.conf (на каждом из 3 узлов Sentinel)\nsentinel monitor mymaster 10.0.1.30 6379 2\nsentinel down-after-milliseconds mymaster 5000\nsentinel failover-timeout mymaster 15000\nsentinel parallel-syncs mymaster 1" }
            ]
          },
          {
            title: "Redis Cluster и где рядом в архитектуре живёт Apache Kafka",
            estMin: 5,
            blocks: [
              { type: "paragraph", text: "Когда объём кэша перестаёт влезать в память одного сервера, переходят на **Redis Cluster**: ключи автоматически распределяются по **16 384 хэш-слотам** между несколькими Master-шардами (минимум 3 мастера + 3 реплики = 6 узлов)." },
              { type: "paragraph", text: "На собеседованиях часто спрашивают: *«Если в Redis есть Pub/Sub и Streams, зачем рядом ставят **Apache Kafka**?»* Ответ инженерный: Redis оптимизирован под миллисекундный кэш и эфемерное состояние в RAM, а **Kafka** — это персистентный распределённый commit-лог на дисках с партициями, consumer groups, хранением событий днями/неделями, строгими гарантиями доставки и возможностью перечитать историю заново." },
              { type: "case", title: "Из практики: потерянные платежи в Redis Pub/Sub", text: "Команда отправила события оплаты заказов через `Redis Pub/Sub` вместо Kafka/RabbitMQ. Воркер биллинга перезагружался 8 секунд во время деплоя — а `Pub/Sub` работает по принципу «отправил и забыл» (fire-and-forget) и не хранит сообщения для отключённых подписчиков. 140 оплаченных заказов так и не дошли до доставки. Для бизнес-событий и межсервисных очередей используйте **Kafka** (или RabbitMQ)!" }
            ]
          },
          {
            title: "Проверка состояния репликации и словарик",
            estMin: 4,
            blocks: [
              { type: "code", lang: "bash", code: "redis-cli PING\nredis-cli INFO replication" },
              {
                type: "glossary",
                items: [
                  { term: "Redis Sentinel", desc: "Распределённый мониторинг и автоматический failover Redis Master → Replica на основе кворума." },
                  { term: "Quorum", desc: "Минимальное число Sentinel-узлов, согласных с тем, что Master недоступен (для 3 узлов ставят `2`)." },
                  { term: "SDOWN / ODOWN", desc: "Subjectively Down (увидел 1 Sentinel) vs Objectively Down (подтвердил кворум → старт failover)." },
                  { term: "Hash Slots (16384)", desc: "Пространство ключей Redis Cluster (`CRC16(key) mod 16384`), распределяемое по шардам." },
                  { term: "Apache Kafka", desc: "Распределённый персистентный брокер событий с партициями, репликацией и хранением истории на диске." }
                ]
              }
            ]
          }
        ]
      },
      {
        id: "m14-l16-redis-ha-practice",
        kind: "practice",
        category: "Redis · Практика",
        title: "Практика: репликация Redis и Sentinel",
        durationMin: 8,
        lab: {
          goal: "Указать адрес мастера `10.0.1.30` в `redis-replica.conf`, настроить кворум `2` и таймаут `5000` в `sentinel.conf`, перезапустить `redis-sentinel` и записать `ha:quorum = 2`.",
          briefing: "Настраиваем отказоустойчивую связку Redis + Sentinel в `/etc/redis`:\n\n1. В `/etc/redis/redis-replica.conf` замените локальную заглушку `127.0.0.1` на IP боевого мастера `10.0.1.30`.\n2. В `/etc/redis/sentinel.conf` исправьте кворум с `6379 1` на `6379 2` и уменьшите время реакции `60000` до `5000` мс.\n3. Перезапустите службу `systemctl restart redis-sentinel`, проверьте `redis-cli PING` и зафиксируйте статус `redis-cli SET ha:quorum 2`.",
          hints: [
            "`sed -i 's/127.0.0.1/10.0.1.30/g' /etc/redis/redis-replica.conf`",
            "`sed -i 's/6379 1/6379 2/g' /etc/redis/sentinel.conf` и `sed -i 's/60000/5000/g' /etc/redis/sentinel.conf`",
            "`systemctl restart redis-sentinel`, `redis-cli PING` и `redis-cli SET ha:quorum 2`"
          ],
          solution: "sed -i 's/127.0.0.1/10.0.1.30/g' /etc/redis/redis-replica.conf\nsed -i 's/6379 1/6379 2/g' /etc/redis/sentinel.conf\nsed -i 's/60000/5000/g' /etc/redis/sentinel.conf\nsystemctl restart redis-sentinel\nredis-cli PING\nredis-cli SET ha:quorum 2",
          envSpec: {
            hostname: "redis-ha-02",
            initialCwd: "/etc/redis",
            initialFiles: {
              "/etc/redis/redis-replica.conf": "port 6379\nreplicaof 127.0.0.1 6379\nreplica-read-only yes",
              "/etc/redis/sentinel.conf": "port 26379\nsentinel monitor mymaster 10.0.1.30 6379 1\nsentinel down-after-milliseconds mymaster 60000\nsentinel failover-timeout mymaster 15000"
            },
            services: {
              "redis-sentinel": { active: true, enabled: true, port: 26379, desc: "Redis Sentinel Monitor" }
            }
          },
          checks: [
            { label: "В redis-replica.conf прописан мастер replicaof 10.0.1.30 6379", check: (e) => (e.files["/etc/redis/redis-replica.conf"] || "").includes("replicaof 10.0.1.30 6379") },
            { label: "В sentinel.conf настроен кворум 2 и таймаут 5000 мс", check: (e) => { const f = e.files["/etc/redis/sentinel.conf"] || ""; return f.includes("6379 2") && f.includes("5000") && !f.includes("60000"); } },
            { label: "Служба redis-sentinel перезапущена и в Redis записан ключ ha:quorum = 2", check: (e) => e.services["redis-sentinel"]?.active && e.history.some((c) => c.includes("systemctl restart redis-sentinel")) && e.db.redis["ha:quorum"] === "2" }
          ]
        }
      },
      {
        id: "m14-l17-db-monitoring-theory",
        kind: "theory",
        category: "Мониторинг БД · Теория",
        title: "Мониторинг PostgreSQL и Redis",
        durationMin: 16,
        steps: [
          {
            title: "Экспортеры postgres_exporter и redis_exporter",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Сами PostgreSQL и Redis не отдают HTTP `/metrics` в формате Prometheus. Рядом с ними запускают лёгкие агенты-экспортеры: **`postgres_exporter`** (порт `:9187`, подключается под отдельной read-only ролью с правом `pg_monitor`) и **`redis_exporter`** (порт `:9121`, опрашивает `INFO`). Prometheus периодически забирает с них метрики и строит дашборды в Grafana." },
              { type: "code", lang: "yaml", runnable: false, code: "scrape_configs:\n  - job_name: 'postgres'\n    static_configs:\n      - targets: ['10.0.1.20:9187']\n  - job_name: 'redis'\n    static_configs:\n      - targets: ['10.0.1.30:9121']" }
            ]
          },
          {
            title: "Ключевые метрики PostgreSQL, которые спасают от ночных аварий",
            estMin: 4,
            blocks: [
              {
                type: "visual-files",
                title: "Топ метрик PostgreSQL и Redis для алертинга",
                variant: "mint",
                rows: [
                  { name: "pg_up / redis_up == 0", note: "Критический алерт: инстанс БД или экспортер недоступен", status: "bad" },
                  { name: "pg_stat_database_numbackends", note: "Занятость пула подключений (алерт при > 80% от max_connections)", status: "good" },
                  { name: "pg_replication_lag", note: "Отставание реплики в байтах/секундах (критично для RPO и Read-трафика)", status: "" },
                  { name: "pg_stat_user_tables_n_dead_tup", note: "Рост мёртвых кортежей → сигнал, что Autovacuum не справляется", status: "" },
                  { name: "redis_evicted_keys_total", note: "Резкий рост вытеснений → кэшу не хватает RAM (увеличивайте maxmemory!)", status: "bad" }
                ]
              }
            ]
          },
          {
            title: "Cache Hit Ratio и эффект лавины при переполнении Redis",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "И в PostgreSQL (`blks_hit / (blks_hit + blks_read)`), и в Redis (`keyspace_hits / (keyspace_hits + keyspace_misses)`) важнейший индикатор здоровья — **Cache Hit Ratio**. Для здорового OLTP PostgreSQL он держится выше **99%**, а для горячего кэша Redis — выше **85–95%**." },
              { type: "case", title: "Из практики: шторм evicted_keys положил PostgreSQL", text: "После маркетинговой рассылки число уникальных карточек в кэше выросло в 3 раза. Redis упёрся в `maxmemory`, и метрика `rate(redis_evicted_keys_total[5m])` подскочила с 0 до 4 500 ключей в секунду — горячие ключи вымывались через пару секунд, Cache Hit Ratio упал с 94% до 28%, и весь поток чтений хлынул прямо в PostgreSQL. Алерт на `evicted_keys` позволил бы расширить память за час до аварии." }
            ]
          },
          {
            title: "Запросы PromQL по БД в терминале и словарик",
            estMin: 4,
            blocks: [
              { type: "paragraph", text: "Попробуйте выполнить PromQL-запросы к метрикам PostgreSQL и Redis прямо сейчас:" },
              { type: "code", lang: "promql", code: "pg_stat_database_numbackends" },
              { type: "code", lang: "bash", code: "promql 'redis_memory_used_bytes'" },
              {
                type: "glossary",
                items: [
                  { term: "postgres_exporter", desc: "Prometheus-экспортер метрик PostgreSQL (порт `:9187`, роль `pg_monitor`)." },
                  { term: "redis_exporter", desc: "Prometheus-экспортер метрик Redis (порт `:9121`, читает `INFO` и статистику команд)." },
                  { term: "Cache Hit Ratio", desc: "Доля обращений, обслуженных из оперативной памяти без похода на диск или в основную БД." },
                  { term: "Evictions", desc: "Принудительное удаление ключей из Redis при достижении `maxmemory`." }
                ]
              }
            ]
          }
        ]
      },
      {
        id: "m14-l18-db-monitoring-practice",
        kind: "practice",
        category: "Мониторинг БД · Практика",
        title: "Практика: мониторинг PostgreSQL и Redis",
        durationMin: 8,
        lab: {
          goal: "Исправить порт `redis_exporter` на `9121` в `prometheus.yml`, создать правило алерта `PostgresHighConnections` (`for: 5m`) в `db_alerts.yml` и проверить метрики через `promql`.",
          briefing: "Подключаем наблюдаемость data-слоя в `/etc/prometheus`:\n\n1. В `/etc/prometheus/prometheus.yml` исправьте неверный порт `redis_exporter` с `9999` на стандартный `9121`.\n2. Создайте файл `/etc/prometheus/db_alerts.yml` с алертом `PostgresHighConnections` и задержкой `for: 5m`.\n3. Выполните проверку метрик обеих БД: `promql 'pg_stat_database_numbackends'` и `promql 'redis_memory_used_bytes'`.",
          hints: [
            "`sed -i 's/9999/9121/g' /etc/prometheus/prometheus.yml`",
            "`echo 'alert: PostgresHighConnections' > /etc/prometheus/db_alerts.yml` и `echo 'for: 5m' >> /etc/prometheus/db_alerts.yml`",
            "`promql 'pg_stat_database_numbackends'` и `promql 'redis_memory_used_bytes'`"
          ],
          solution: "sed -i 's/9999/9121/g' /etc/prometheus/prometheus.yml\necho 'alert: PostgresHighConnections' > /etc/prometheus/db_alerts.yml\necho 'for: 5m' >> /etc/prometheus/db_alerts.yml\npromql 'pg_stat_database_numbackends'\npromql 'redis_memory_used_bytes'",
          envSpec: {
            hostname: "mon-db-01",
            initialCwd: "/etc/prometheus",
            initialFiles: {
              "/etc/prometheus/prometheus.yml": "global:\n  scrape_interval: 15s\nrule_files:\n  - db_alerts.yml\nscrape_configs:\n  - job_name: postgres\n    static_configs:\n      - targets: ['10.0.1.20:9187']\n  - job_name: redis\n    static_configs:\n      - targets: ['10.0.1.30:9999']"
            }
          },
          checks: [
            { label: "В prometheus.yml исправлен порт redis_exporter на 9121", check: (e) => { const f = e.files["/etc/prometheus/prometheus.yml"] || ""; return f.includes("10.0.1.30:9121") && !f.includes("9999"); } },
            { label: "Создан /etc/prometheus/db_alerts.yml с PostgresHighConnections и for: 5m", check: (e) => { const f = e.files["/etc/prometheus/db_alerts.yml"] || ""; return f.includes("PostgresHighConnections") && f.includes("for: 5m"); } },
            { label: "Выполнены PromQL-запросы по PostgreSQL и Redis", check: (e) => e.monitoring.queriesRun.some((q) => q.includes("pg_stat_database_numbackends")) && e.monitoring.queriesRun.some((q) => q.includes("redis_memory_used_bytes")) }
          ]
        }
      },
      {
        id: "m14-l19-final-data-layer",
        kind: "practice",
        category: "Финал модуля 14",
        title: "Финал модуля: Отказоустойчивый data-слой",
        durationMin: 10,
        lab: {
          goal: "Защитить `pg_hba.conf`, перезагрузить PostgreSQL, проверить подключения и снять дамп `prod_final.sql`, перевести Redis на `allkeys-lru` и проверить метрики через `promql`.",
          briefing: "Финальная приёмка продакшн data-слоя (`/home/devops/data-prod`):\n\n1. В `/etc/postgresql/16/main/pg_hba.conf` замените `trust` на `scram-sha-256` и выполните `systemctl reload postgresql`.\n2. Проверьте подключения `psql -c \"SELECT * FROM pg_stat_activity\"` и снимите дамп `pg_dump -f /home/devops/data-prod/prod_final.sql`.\n3. В `/etc/redis/redis.conf` смените `noeviction` на `allkeys-lru`, выполните `systemctl restart redis`, проверьте `redis-cli INFO memory` и запишите `redis-cli SET data_layer ready`.\n4. Проверьте метрику подключений БД: `promql 'pg_stat_database_numbackends'`.",
          hints: [
            "`sed -i 's/trust/scram-sha-256/g' /etc/postgresql/16/main/pg_hba.conf` → `systemctl reload postgresql` → `psql -c \"SELECT * FROM pg_stat_activity\"` → `pg_dump -f /home/devops/data-prod/prod_final.sql`",
            "`sed -i 's/noeviction/allkeys-lru/g' /etc/redis/redis.conf` → `systemctl restart redis` → `redis-cli INFO memory` → `redis-cli SET data_layer ready`",
            "`promql 'pg_stat_database_numbackends'`"
          ],
          solution: "sed -i 's/trust/scram-sha-256/g' /etc/postgresql/16/main/pg_hba.conf\nsystemctl reload postgresql\npsql -c \"SELECT * FROM pg_stat_activity\"\npg_dump -f /home/devops/data-prod/prod_final.sql\nsed -i 's/noeviction/allkeys-lru/g' /etc/redis/redis.conf\nsystemctl restart redis\nredis-cli INFO memory\nredis-cli SET data_layer ready\npromql 'pg_stat_database_numbackends'",
          envSpec: {
            hostname: "data-prod-01",
            initialCwd: "/home/devops/data-prod",
            initialFiles: {
              "/etc/postgresql/16/main/pg_hba.conf": "hostssl  shop_db  app_rw  10.0.1.0/24  trust",
              "/etc/redis/redis.conf": "maxmemory 1gb\nmaxmemory-policy noeviction\nappendonly yes"
            },
            services: {
              postgresql: { active: true, enabled: true, port: 5432, desc: "PostgreSQL 16" },
              redis: { active: true, enabled: true, port: 6379, desc: "Redis 7" }
            }
          },
          checks: [
            { label: "pg_hba.conf переведён на scram-sha-256, выполнен reload и снят дамп prod_final.sql", check: (e) => { const f = e.files["/etc/postgresql/16/main/pg_hba.conf"] || ""; return f.includes("scram-sha-256") && !f.includes("trust") && e.history.some((c) => c.includes("systemctl reload postgresql")) && e.db.backupCreated && "/home/devops/data-prod/prod_final.sql" in e.files; } },
            { label: "Redis переведён на allkeys-lru, перезапущен и выставлен флаг data_layer = ready", check: (e) => (e.files["/etc/redis/redis.conf"] || "").includes("allkeys-lru") && e.history.some((c) => c.includes("systemctl restart redis")) && e.db.redis["data_layer"] === "ready" },
            { label: "Проверены подключения psql и метрика БД через promql", check: (e) => e.history.some((c) => c.includes("pg_stat_activity")) && e.monitoring.queriesRun.some((q) => q.includes("pg_stat_database_numbackends")) }
          ]
        }
      },
      {
        id: "m14-l20-exam",
        kind: "exam",
        category: "Квиз · Модуль 14",
        title: "Квиз: базы данных",
        durationMin: 6,
        passScore: 4,
        questions: [
          {
            q: "Зачем перед нагруженным PostgreSQL ставят `PgBouncer` в режиме `transaction`?",
            options: [
              "Каждое прямое подключение в PostgreSQL форкает отдельный процесс ОС и тратит RAM; PgBouncer мультиплексирует тысячи клиентских соединений в десятки серверных",
              "Чтобы заменить SQL-запросы на Redis-кэш",
              "Чтобы отключить WAL-журналирование"
            ],
            correctIndex: 0,
            explanation: "Пулинг в режиме `transaction` защищает PostgreSQL от исчерпания `max_connections` и лишнего переключения контекстов ОС."
          },
          {
            q: "Почему на продакшне категорически нельзя отключать `Autovacuum` в PostgreSQL?",
            options: [
              "Из-за MVCC накопятся мёртвые кортежи (table bloat), запросы деградируют, а при переполнении счётчика транзакций (XID wraparound) база остановит запись",
              "Без Autovacuum перестанет работать `pg_hba.conf`",
              "Autovacuum отвечает за выдачу TLS-сертификатов"
            ],
            correctIndex: 0,
            explanation: "Autovacuum освобождает место от устаревших версий строк MVCC, обновляет статистику планировщика и замораживает XID."
          },
          {
            q: "Что необходимо для Point-in-Time Recovery (восстановления БД на точную секунду до ошибочного DELETE)?",
            options: [
              "Физический базовый бэкап (`pg_basebackup` / WAL-G / pgBackRest) + непрерывный архив WAL-файлов",
              "Только вчерашний `pg_dump` без WAL",
              "Потоковая реплика без внешних бэкапов"
            ],
            correctIndex: 0,
            explanation: "Реплика мгновенно воспроизведёт ошибочный DELETE, а обычный `pg_dump` восстановит лишь вчерашний срез — точную секунду даёт только базовый бэкап + WAL."
          },
          {
            q: "Как связка `Patroni + etcd` защищает кластер PostgreSQL от `Split-Brain`?",
            options: [
              "Лидер удерживает TTL-лок в кластере консенсуса etcd (3+ узла); при потере связи с кворумом старый Primary сам переходит в read-only, не допуская двух мастеров",
              "Patroni отключает все реплики при нагрузке выше 50%",
              "etcd хранит всю таблицу `orders` вместо PostgreSQL"
            ],
            correctIndex: 0,
            explanation: "Распределённый консенсус Raft в etcd гарантирует, что в один момент времени лидер-лок может принадлежать только одному узлу."
          },
          {
            q: "Какая настройка Redis предотвратит падение кэша с ошибкой записи при заполнении памяти, и сколько узлов Sentinel нужно минимум для кворума?",
            options: [
              "`maxmemory` + `maxmemory-policy allkeys-lru` (или `volatile-lru`) и минимум 3 узла Redis Sentinel с `quorum = 2`",
              "`maxmemory 0` + `noeviction` и 2 узла Sentinel с `quorum = 1`",
              "Отключение RDB/AOF и запуск `KEYS *` каждую минуту"
            ],
            correctIndex: 0,
            explanation: "Для кэша всегда задают `maxmemory` и политику вытеснения (`allkeys-lru`), а для надёжного кворума Sentinel требуется минимум 3 узла (`quorum = 2`)."
          }
        ]
      }
    ]
  }
];
