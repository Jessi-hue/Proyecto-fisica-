# 🌊 Guía: Conectar Sensor YF-S201 Real

## 📡 Arquitectura del Sistema

```
Sensor YF-S201 → ESP32/Arduino → WiFi → Supabase → App Web
```

## 🔌 Conexión Física del Sensor

### YF-S201 Pinout:
- **Cable ROJO**: VCC (5-24V DC) → Conectar a 5V del ESP32
- **Cable NEGRO**: GND → Conectar a GND del ESP32  
- **Cable AMARILLO**: Señal de pulsos → Conectar a GPIO (ej: D2, GPIO4)

### Diagrama de conexión ESP32:
```
YF-S201          ESP32
--------         -----
ROJO (VCC)   →   VIN (5V)
NEGRO (GND)  →   GND
AMARILLO     →   GPIO 4 (D2)
```

## 💻 Código para ESP32/ESP8266

### Opción 1: Usando Arduino IDE

```cpp
#include <WiFi.h>
#include <HTTPClient.h>

// Configuración WiFi
const char* ssid = "TU_WIFI";
const char* password = "TU_PASSWORD";

// Configuración Supabase
const char* supabaseUrl = "https://aplfgpytkowwlfpzbcxf.supabase.co";
const char* supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFwbGZncHl0a293d2xmcHpiY3hmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg2MzI5NzEsImV4cCI6MjA5NDIwODk3MX0.N12RQsUYLCm72fx_ITgVZ0RGJIbCtBqGt4UhE3qIsKo";

// Configuración del sensor
const int sensorPin = 4; // GPIO4 (D2)
volatile int pulseCount = 0;
float flowRate = 0.0;
float totalVolume = 0.0;
unsigned long oldTime = 0;

// Interrupción para contar pulsos
void IRAM_ATTR pulseCounter() {
  pulseCount++;
}

void setup() {
  Serial.begin(115200);
  
  // Configurar pin del sensor
  pinMode(sensorPin, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(sensorPin), pulseCounter, FALLING);
  
  // Conectar WiFi
  WiFi.begin(ssid, password);
  Serial.print("Conectando a WiFi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nConectado!");
  Serial.println(WiFi.localIP());
}

void loop() {
  unsigned long currentTime = millis();
  
  // Calcular flujo cada segundo
  if (currentTime - oldTime >= 1000) {
    detachInterrupt(sensorPin);
    
    // Calcular flujo (YF-S201: ~7.5 pulsos/litro)
    flowRate = (pulseCount / 7.5); // L/min
    totalVolume += (flowRate / 60.0); // Acumular litros
    
    Serial.print("Flujo: ");
    Serial.print(flowRate);
    Serial.print(" L/min | Volumen total: ");
    Serial.print(totalVolume);
    Serial.println(" L");
    
    // Enviar datos a Supabase
    enviarDatosSupabase();
    
    pulseCount = 0;
    oldTime = currentTime;
    attachInterrupt(digitalPinToInterrupt(sensorPin), pulseCounter, FALLING);
  }
}

void enviarDatosSupabase() {
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    
    // Endpoint de tu función Supabase Edge
    String endpoint = String(supabaseUrl) + "/functions/v1/make-server-9d26f6c7/sensor-data";
    
    http.begin(endpoint);
    http.addHeader("Content-Type", "application/json");
    http.addHeader("Authorization", "Bearer " + String(supabaseKey));
    
    // Crear JSON con los datos
    String jsonData = "{";
    jsonData += "\"flowRate\":" + String(flowRate) + ",";
    jsonData += "\"totalVolume\":" + String(totalVolume) + ",";
    jsonData += "\"pulseFrequency\":" + String((pulseCount / 1.0) * 1000) + ",";
    jsonData += "\"timestamp\":\"" + String(millis()) + "\"";
    jsonData += "}";
    
    int httpCode = http.POST(jsonData);
    
    if (httpCode > 0) {
      Serial.printf("Datos enviados. Código: %d\n", httpCode);
    } else {
      Serial.printf("Error al enviar: %s\n", http.errorToString(httpCode).c_str());
    }
    
    http.end();
  }
}
```

### Opción 2: Usando PlatformIO (más moderno)

Crea un archivo `platformio.ini`:
```ini
[env:esp32]
platform = espressif32
board = esp32dev
framework = arduino
lib_deps = 
    bblanchon/ArduinoJson@^6.21.0
monitor_speed = 115200
```

## 🗄️ Estructura de la Base de Datos Supabase

Cuando conectes Supabase, necesitarás crear esta tabla:

### Tabla: `sensor_readings`
```sql
CREATE TABLE sensor_readings (
  id BIGSERIAL PRIMARY KEY,
  flow_rate DECIMAL(10,2),
  total_volume DECIMAL(10,3),
  pulse_frequency DECIMAL(10,1),
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índice para consultas rápidas por tiempo
CREATE INDEX idx_sensor_timestamp ON sensor_readings(timestamp DESC);
```

## 🔧 Próximos Pasos

1. ✅ Conectar Supabase en la configuración de Figma Make
2. 📝 Obtener las credenciales (URL y Anon Key)
3. 🔨 Programar el ESP32 con el código de arriba
4. 🔌 Conectar físicamente el sensor al ESP32
5. 📡 Cargar el código al ESP32
6. 🎉 ¡Ver los datos reales en la app!

## 🛠️ Materiales Necesarios

- [ ] Sensor YF-S201
- [ ] ESP32 o ESP8266
- [ ] Cable USB para programar
- [ ] Cables jumper (3 cables)
- [ ] Fuente de 5V (puede ser del USB del ESP32)

## 📚 Recursos Útiles

- [Datasheet YF-S201](https://www.google.com/search?q=YF-S201+datasheet)
- [Guía ESP32 Arduino](https://randomnerdtutorials.com/getting-started-with-esp32/)
- [Documentación Supabase](https://supabase.com/docs)

## ⚠️ Notas Importantes

- El YF-S201 genera aproximadamente **7.5 pulsos por litro**
- Requiere flujo mínimo de ~1 L/min para funcionar correctamente
- Presión máxima: 1.75 MPa
- Temperatura de operación: -25°C a +80°C
