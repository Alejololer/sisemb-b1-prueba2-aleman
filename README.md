# SISEMB-B1 Prueba 2 — Visualizador de orientación (Wiimote)

Visualiza la orientación del teléfono en tiempo real: los acelerómetros del dispositivo publican datos vía MQTT y Node-RED los procesa con un motor ZUPT para mover un puntero SVG en el dashboard.

## Arquitectura

```
[Teléfono]
    │  Sensor Logger → MQTT publish
    ▼
[Mosquitto :1883]
    │
    ▼
[Node-RED :1880]
  parse_accel → motor ZUPT → SVG puntero
```

## Requisitos

- Docker Desktop
- [Sensor Logger](https://www.tszheichoi.com/sensorlogger) (iOS/Android)
- IP local del PC (`ipconfig` → IPv4 de la interfaz de red activa)

## Levantar el stack

```bash
docker compose up -d
```

Dashboard en: `http://localhost:1880/ui`

## Configurar Sensor Logger

1. Abrir Sensor Logger → **Settings → Data Streaming**
2. Protocolo: **MQTT**
3. Host: `<IP_del_PC>`, puerto `1883`
4. Topic: `sensor-logger`
5. Sensores: activar **Accelerometer**
6. Iniciar streaming

> Alternativa con payload plano `{"x","y","z"}`: IoT MQTT Panel o MQTT Dash, mismo broker y tópico.

## Motor ZUPT

El nodo `motor ZUPT` en Node-RED implementa:

| Constante | Valor | Ajuste |
|-----------|-------|--------|
| `ZUPT`    | 0.3 m/s² | Umbral de quietud; bajar si detecta movimiento en reposo |
| `ALPHA`   | 0.9  | Coeficiente HP; acercar a 1.0 para menor filtrado |
| `SCALE`   | 50 px/(m/s) | Sensibilidad del puntero |
| `CLAMP`   | ±150 px | Límite del área de visualización |

Botón **Recentrar** en el dashboard reinicia posición y velocidad.

## Pruebas

```bash
node test/pointer.test.js
```

Verifica ZUPT, desplazamiento, clamp y reset.

## Estructura

```
.
├── docker-compose.yml
├── mosquitto/config/mosquitto.conf
├── nodered/
│   ├── flows.json
│   └── package.json
└── test/pointer.test.js
```
