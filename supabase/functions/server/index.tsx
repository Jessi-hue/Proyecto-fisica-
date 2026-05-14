import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";
const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-9d26f6c7/health", (c) => {
  return c.json({ status: "ok" });
});

// POST - Recibir datos del sensor ESP32
app.post("/make-server-9d26f6c7/sensor-data", async (c) => {
  try {
    const body = await c.req.json();
    const { flowRate, totalVolume, pulseFrequency, timestamp } = body;

    // Validar datos
    if (typeof flowRate !== 'number' || typeof totalVolume !== 'number' || typeof pulseFrequency !== 'number') {
      console.log(`Validation error: Invalid sensor data format - ${JSON.stringify(body)}`);
      return c.json({ error: "Invalid data format" }, 400);
    }

    // Guardar datos actuales del sensor
    await kv.set("sensor_current", {
      flowRate,
      totalVolume,
      pulseFrequency,
      timestamp: timestamp || Date.now(),
      receivedAt: new Date().toISOString()
    });

    // Guardar en historial (últimos 100 registros)
    const historyKey = `sensor_history_${Date.now()}`;
    await kv.set(historyKey, {
      flowRate,
      totalVolume,
      pulseFrequency,
      timestamp: timestamp || Date.now()
    });

    console.log(`Sensor data saved: Flow=${flowRate} L/min, Volume=${totalVolume} L, Frequency=${pulseFrequency} Hz`);

    return c.json({
      success: true,
      message: "Data received successfully"
    });
  } catch (error) {
    console.log(`Error receiving sensor data: ${error}`);
    return c.json({ error: "Failed to process sensor data", details: String(error) }, 500);
  }
});

// GET - Obtener datos actuales del sensor
app.get("/make-server-9d26f6c7/sensor-data", async (c) => {
  try {
    const currentData = await kv.get("sensor_current");

    if (!currentData) {
      return c.json({
        flowRate: 0,
        totalVolume: 0,
        pulseFrequency: 0,
        isActive: false,
        message: "No sensor data available yet"
      });
    }

    // Verificar si los datos son recientes (últimos 5 segundos)
    const now = Date.now();
    const dataAge = now - (currentData.timestamp || 0);
    const isActive = dataAge < 5000;

    return c.json({
      flowRate: currentData.flowRate,
      totalVolume: currentData.totalVolume,
      pulseFrequency: currentData.pulseFrequency,
      isActive,
      timestamp: currentData.timestamp,
      receivedAt: currentData.receivedAt
    });
  } catch (error) {
    console.log(`Error getting sensor data: ${error}`);
    return c.json({ error: "Failed to get sensor data", details: String(error) }, 500);
  }
});

// GET - Obtener historial del sensor
app.get("/make-server-9d26f6c7/sensor-history", async (c) => {
  try {
    const historyData = await kv.getByPrefix("sensor_history_");

    // Ordenar por timestamp y tomar los últimos 20
    const sorted = historyData
      .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0))
      .slice(0, 20)
      .reverse();

    return c.json(sorted);
  } catch (error) {
    console.log(`Error getting sensor history: ${error}`);
    return c.json({ error: "Failed to get sensor history", details: String(error) }, 500);
  }
});

// POST - Resetear contador de volumen
app.post("/make-server-9d26f6c7/sensor-reset", async (c) => {
  try {
    const currentData = await kv.get("sensor_current");

    if (currentData) {
      await kv.set("sensor_current", {
        ...currentData,
        totalVolume: 0
      });
    }

    console.log("Sensor volume counter reset");

    return c.json({
      success: true,
      message: "Volume counter reset successfully"
    });
  } catch (error) {
    console.log(`Error resetting sensor: ${error}`);
    return c.json({ error: "Failed to reset sensor", details: String(error) }, 500);
  }
});

Deno.serve(app.fetch);