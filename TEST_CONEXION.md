# 🧪 Prueba de Conexión - Sensor YF-S201

## Probar la API sin hardware

Puedes probar que todo funciona correctamente **antes** de conectar el sensor físico usando estos métodos:

### Opción 1: Usar cURL desde la terminal

```bash
# Enviar datos de prueba al servidor
curl -X POST https://aplfgpytkowwlfpzbcxf.supabase.co/functions/v1/make-server-9d26f6c7/sensor-data \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFwbGZncHl0a293d2xmcHpiY3hmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg2MzI5NzEsImV4cCI6MjA5NDIwODk3MX0.N12RQsUYLCm72fx_ITgVZ0RGJIbCtBqGt4UhE3qIsKo" \
  -d '{"flowRate": 15.5, "totalVolume": 2.3, "pulseFrequency": 116.25, "timestamp": 1234567890}'

# Obtener los datos actuales
curl https://aplfgpytkowwlfpzbcxf.supabase.co/functions/v1/make-server-9d26f6c7/sensor-data \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFwbGZncHl0a293d2xmcHpiY3hmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg2MzI5NzEsImV4cCI6MjA5NDIwODk3MX0.N12RQsUYLCm72fx_ITgVZ0RGJIbCtBqGt4UhE3qIsKo"
```

### Opción 2: Script de Python para simular el sensor

```python
import requests
import time
import random

# Configuración
API_URL = "https://aplfgpytkowwlfpzbcxf.supabase.co/functions/v1/make-server-9d26f6c7/sensor-data"
API_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFwbGZncHl0a293d2xmcHpiY3hmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg2MzI5NzEsImV4cCI6MjA5NDIwODk3MX0.N12RQsUYLCm72fx_ITgVZ0RGJIbCtBqGt4UhE3qIsKo"

headers = {
    "Content-Type": "application/json",
    "Authorization": f"Bearer {API_KEY}"
}

total_volume = 0

print("🌊 Simulador de Sensor YF-S201")
print("Presiona Ctrl+C para detener\n")

try:
    while True:
        # Simular datos del sensor
        pulse_frequency = random.uniform(50, 500)
        flow_rate = pulse_frequency / 7.5
        total_volume += flow_rate / 60.0

        data = {
            "flowRate": round(flow_rate, 2),
            "totalVolume": round(total_volume, 3),
            "pulseFrequency": round(pulse_frequency, 1),
            "timestamp": int(time.time() * 1000)
        }

        # Enviar datos
        response = requests.post(API_URL, json=data, headers=headers)

        if response.status_code == 200:
            print(f"✅ Flujo: {data['flowRate']} L/min | Volumen: {data['totalVolume']} L")
        else:
            print(f"❌ Error: {response.status_code} - {response.text}")

        time.sleep(1)

except KeyboardInterrupt:
    print("\n\n👋 Simulación detenida")
```

### Opción 3: Script de Node.js

```javascript
const API_URL = "https://aplfgpytkowwlfpzbcxf.supabase.co/functions/v1/make-server-9d26f6c7/sensor-data";
const API_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFwbGZncHl0a293d2xmcHpiY3hmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg2MzI5NzEsImV4cCI6MjA5NDIwODk3MX0.N12RQsUYLCm72fx_ITgVZ0RGJIbCtBqGt4UhE3qIsKo";

let totalVolume = 0;

console.log("🌊 Simulador de Sensor YF-S201");
console.log("Presiona Ctrl+C para detener\n");

setInterval(async () => {
  // Simular datos del sensor
  const pulseFrequency = Math.random() * 450 + 50;
  const flowRate = pulseFrequency / 7.5;
  totalVolume += flowRate / 60.0;

  const data = {
    flowRate: parseFloat(flowRate.toFixed(2)),
    totalVolume: parseFloat(totalVolume.toFixed(3)),
    pulseFrequency: parseFloat(pulseFrequency.toFixed(1)),
    timestamp: Date.now()
  };

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`
      },
      body: JSON.stringify(data)
    });

    if (response.ok) {
      console.log(`✅ Flujo: ${data.flowRate} L/min | Volumen: ${data.totalVolume} L`);
    } else {
      console.log(`❌ Error: ${response.status}`);
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}, 1000);
```

## 🎯 Cómo usar estos scripts

1. **Abre la app web** y cambia a **"Sensor Real"** 
2. **Ejecuta uno de los scripts** de arriba en tu computadora
3. **Verás los datos en tiempo real** en la app web

Esto te permite probar que todo funciona correctamente antes de conectar el hardware real.

## ✅ Verificar que funciona

Después de enviar datos con cURL o los scripts:

1. Ve a la app web
2. Cambia el modo de "Demo" a "Sensor Real"
3. Deberías ver:
   - Estado: "Conectado" (ícono WiFi verde)
   - Los valores que enviaste en las métricas
   - El gráfico actualizándose

Si ves esto, ¡tu backend está funcionando perfectamente! 🎉
