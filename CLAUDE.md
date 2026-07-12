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
| `phone/accel` | `{"x":0.0,"y":0.0,"z":0.0}` | Aceleración en m/s² |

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
Cualquier app que publique MQTT con acceso al acelerómetro sirve:
- **IoT MQTT Panel** (Android/iOS) — configurable sin código
- **MQTT Dash** (Android)
- Script Python en el teléfono con `paho-mqtt` si se tiene Termux

## Dashboard Node-RED
- URL: `http://localhost:1880/ui`
- Nodo `node-red-dashboard` + gauge/chart para x/y/z
- Opcionalmente `node-red-node-ui-svg` para visualización de orientación
