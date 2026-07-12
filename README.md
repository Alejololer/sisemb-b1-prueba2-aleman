# SISEMB-B1 Prueba 2 — Visualizador de orientación (Wiimote)

Visualiza la orientación del teléfono en tiempo real: la PWA captura el acelerómetro del dispositivo, publica vía MQTT WebSocket y Node-RED mueve un puntero SVG en el dashboard.

## Arquitectura

```
[Teléfono — PWA]
    │  DeviceMotion API → MQTT sobre WebSocket (:9001)
    ▼
[Mosquitto :1883 / :9001]
    │
    ▼
[Node-RED :1880]
  parse_accel → motor tilt → SVG puntero
```

## Requisitos

- Docker Desktop
- Teléfono en la misma red WiFi que el PC
- IP local del PC (`ipconfig` → IPv4 de la interfaz de red activa)

## Levantar el stack

```bash
docker compose up -d
```

Dashboard en: `http://localhost:1880/ui`

## Aplicación móvil (PWA)

Abre en el navegador del teléfono:

```
http://<IP_del_PC>:1880/index.html
```

1. El broker ya está pre-configurado (`ws://<IP>:9001`)
2. Pulsa **Conectar y transmitir**
3. En iOS: acepta el permiso de movimiento cuando aparezca el diálogo
4. Mueve el teléfono y observa el puntero en el dashboard

> El archivo `nodered/pwa/index.html` se sirve directamente desde Node-RED (httpStatic). No requiere instalar ninguna app.

## Motor tilt

El nodo `motor tilt` calcula la posición del puntero a partir del **ángulo de inclinación gravitacional**, sin integración y sin drift:

```
posición = (g_actual/|g| − g_ref/|g_ref|) × SCALE
```

| Constante | Valor | Ajuste |
|-----------|-------|--------|
| `ALPHA`   | 0.85  | Suavizado LP; bajar para respuesta más rápida |
| `SCALE`   | 150 px | Sensibilidad; 150 px = 90° de inclinación |
| `CLAMP`   | ±150 px | Límite del área de visualización |

Botón **Recentrar** en el dashboard fija la posición actual como centro (0, 0).

## Pruebas

```bash
node test/pointer.test.js
```

## Estructura

```
.
├── docker-compose.yml
├── mosquitto/config/mosquitto.conf   # listeners 1883 (MQTT) y 9001 (WS)
├── nodered/
│   ├── flows.json
│   ├── package.json
│   └── pwa/
│       └── index.html                # PWA acelerómetro → MQTT
└── test/pointer.test.js
```
