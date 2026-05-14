import { useState, useEffect } from 'react';
import { FlowMonitor } from './components/FlowMonitor';
import { projectId, publicAnonKey } from '/utils/supabase/info';

export default function App() {
  const [sensorData, setSensorData] = useState({
    flowRate: 0,
    totalVolume: 0,
    pulseFrequency: 0,
    isActive: false,
    history: [] as { id: string; time: string; flowRate: number; timestamp: number }[]
  });
  const [mode, setMode] = useState<'demo' | 'real'>('demo');
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'error'>('connecting');

  const API_URL = `https://${projectId}.supabase.co/functions/v1/make-server-9d26f6c7`;

  // Modo DEMO: Simular datos del sensor YF-S201
  useEffect(() => {
    if (mode !== 'demo') return;

    const interval = setInterval(() => {
      // Simular pulsos del sensor (el YF-S201 genera ~7.5 pulsos por litro)
      const randomPulseFrequency = Math.random() * 450 + 50; // 50-500 Hz
      const flowRate = randomPulseFrequency / 7.5; // L/min
      const flowRatePerSecond = flowRate / 60; // L/s

      setSensorData(prev => {
        const now = new Date();
        const timeString = now.toLocaleTimeString('es-ES');
        const newTotalVolume = prev.totalVolume + flowRatePerSecond;

        // Mantener solo los últimos 20 puntos de datos
        const newHistory = [
          ...prev.history.slice(-19),
          {
            id: `${now.getTime()}-${Math.random()}`,
            time: timeString,
            flowRate: parseFloat(flowRate.toFixed(2)),
            timestamp: now.getTime()
          }
        ];

        return {
          flowRate: parseFloat(flowRate.toFixed(2)),
          totalVolume: parseFloat(newTotalVolume.toFixed(3)),
          pulseFrequency: parseFloat(randomPulseFrequency.toFixed(1)),
          isActive: true,
          history: newHistory
        };
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [mode]);

  // Modo REAL: Obtener datos del servidor
  useEffect(() => {
    if (mode !== 'real') return;

    const fetchSensorData = async () => {
      try {
        const response = await fetch(`${API_URL}/sensor-data`, {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        setConnectionStatus('connected');

        setSensorData(prev => {
          const now = new Date();
          const timeString = now.toLocaleTimeString('es-ES');

          // Solo agregar al historial si hay datos nuevos
          let newHistory = prev.history;
          if (data.flowRate > 0 || data.isActive) {
            newHistory = [
              ...prev.history.slice(-19),
              {
                id: `${now.getTime()}-${Math.random()}`,
                time: timeString,
                flowRate: data.flowRate || 0,
                timestamp: data.timestamp || now.getTime()
              }
            ];
          }

          return {
            flowRate: data.flowRate || 0,
            totalVolume: data.totalVolume || 0,
            pulseFrequency: data.pulseFrequency || 0,
            isActive: data.isActive || false,
            history: newHistory
          };
        });
      } catch (error) {
        console.error('Error fetching sensor data:', error);
        setConnectionStatus('error');
      }
    };

    // Consultar cada segundo
    fetchSensorData();
    const interval = setInterval(fetchSensorData, 1000);

    return () => clearInterval(interval);
  }, [mode, API_URL]);

  const handleReset = async () => {
    if (mode === 'real') {
      try {
        await fetch(`${API_URL}/sensor-reset`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          }
        });
      } catch (error) {
        console.error('Error resetting sensor:', error);
      }
    }

    setSensorData(prev => ({
      ...prev,
      totalVolume: 0,
      history: []
    }));
  };

  const handleModeChange = (newMode: 'demo' | 'real') => {
    setMode(newMode);
    setSensorData({
      flowRate: 0,
      totalVolume: 0,
      pulseFrequency: 0,
      isActive: false,
      history: []
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50 p-6">
      <FlowMonitor
        data={sensorData}
        onReset={handleReset}
        mode={mode}
        onModeChange={handleModeChange}
        connectionStatus={connectionStatus}
      />
    </div>
  );
}
