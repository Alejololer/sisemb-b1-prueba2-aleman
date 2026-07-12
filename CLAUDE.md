# SISEMB-B1 Prueba 2 — Acelerómetro → Dashboard Node-RED

## Reglas de colaboración
- No agregar co-autores en commits
- Comentarios solo donde el "por qué" no es obvio
- Soluciones limpias y concisas; nada especulativo

## Objetivo del proyecto
Visualizador de orientación del teléfono (estilo Wiimote) usando los acelerómetros del dispositivo móvil, publicados vía MQTT y consumidos en un dashboard Node-RED.

## Arquitectura
```
[Teléfono] → MQTT publish (accel x/y/z) → [Mosquitto broker]
                                                    ↓
                                          [Node-RED] → Dashboard (visualización 3D/orientación)
```

## Stack
- **Mosquitto** (`eclipse-mosquitto`) — broker MQTT, puerto 1883
- **Node-RED** (`nodered/node-red`) — lógica + dashboard, puerto 1880
- Ambos en Docker Compose en la misma red interna

## Tópicos MQTT
| Tópico | Payload | Descripción |
|--------|---------|-------------|
| `sensor-logger` | ver abajo | Payload real de Sensor Logger |

### Payload real (Sensor Logger)
```json
{
  "messageId": 0,
  "sessionId": "abc123",
  "deviceId": "mi-telefono",
  "payload": [
    {
      "name": "Accelerometer",
      "time": 1640000000000000000,
      "values": { "x": 0.12, "y": -0.45, "z": 9.81 }
    }
  ]
}
```

### Mapeo híbrido (función Node-RED)
El nodo función extrae `x/y/z` tanto del formato Sensor Logger (`payload[].values`)
como del formato plano (`{x,y,z}`) para tolerancia:
```js
const d = msg.payload;
const v = d.payload?.[0]?.values ?? d;
msg.payload = { x: v.x, y: v.y, z: v.z };
return msg;
```

## Estructura de archivos
```
.
├── docker-compose.yml
├── mosquitto/
│   └── config/mosquitto.conf
├── nodered/
│   └── flows.json          # exportado desde Node-RED UI
└── CLAUDE.md
```

## Comandos útiles
```bash
docker compose up -d          # levantar stack
docker compose logs -f        # ver logs
docker compose down           # bajar stack
```

## App móvil
- **Sensor Logger** (iOS/Android) — app recomendada; configurar broker IP:1883, tópico `sensor-logger`
- **IoT MQTT Panel** / **MQTT Dash** — alternativas con payload plano `{"x","y","z"}`

## Dashboard Node-RED
- URL: `http://localhost:1880/ui`
- Nodo `node-red-dashboard` + gauge/chart para x/y/z
- Opcionalmente `node-red-node-ui-svg` para visualización de orientación
