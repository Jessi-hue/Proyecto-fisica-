import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Droplets, Activity, Database, Waves, Wifi, WifiOff, Play } from 'lucide-react';

interface FlowMonitorProps {
  data: {
    flowRate: number;
    totalVolume: number;
    pulseFrequency: number;
    isActive: boolean;
    history: { id: string; time: string; flowRate: number; timestamp: number }[];
  };
  onReset: () => void;
  mode: 'demo' | 'real';
  onModeChange: (mode: 'demo' | 'real') => void;
  connectionStatus: 'connecting' | 'connected' | 'error';
}

export function FlowMonitor({ data, onReset, mode, onModeChange, connectionStatus }: FlowMonitorProps) {
  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Monitor de Flujo YF-S201</h1>
              <p className="text-gray-600 mt-1">Sensor de flujo tipo turbina en tiempo real</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${data.isActive ? 'bg-green-500 animate-pulse' : 'bg-gray-300'}`} />
                <span className="text-sm font-medium text-gray-700">
                  {data.isActive ? 'Activo' : 'Inactivo'}
                </span>
              </div>
            </div>
          </div>

          {/* Mode Selector */}
          <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
            <div className="flex gap-2">
              <button
                onClick={() => onModeChange('demo')}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  mode === 'demo'
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Play className="w-4 h-4" />
                  Modo Demo
                </div>
              </button>
              <button
                onClick={() => onModeChange('real')}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  mode === 'real'
                    ? 'bg-green-600 text-white shadow-md'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Wifi className="w-4 h-4" />
                  Sensor Real
                </div>
              </button>
            </div>

            {mode === 'real' && (
              <div className="flex items-center gap-2 ml-auto">
                {connectionStatus === 'connecting' && (
                  <>
                    <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse" />
                    <span className="text-sm text-gray-600">Conectando...</span>
                  </>
                )}
                {connectionStatus === 'connected' && (
                  <>
                    <Wifi className="w-4 h-4 text-green-600" />
                    <span className="text-sm text-green-600 font-medium">Conectado</span>
                  </>
                )}
                {connectionStatus === 'error' && (
                  <>
                    <WifiOff className="w-4 h-4 text-red-600" />
                    <span className="text-sm text-red-600 font-medium">Sin conexión</span>
                  </>
                )}
              </div>
            )}
            {mode === 'demo' && (
              <span className="text-sm text-gray-500 ml-auto">Datos simulados</span>
            )}
          </div>
        </div>
      </div>

      {/* Métricas principales */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Flujo actual */}
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-blue-100 rounded-xl">
              <Droplets className="w-6 h-6 text-blue-600" />
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">Flujo Actual</p>
              <p className="text-3xl font-bold text-blue-600">{data.flowRate}</p>
              <p className="text-sm text-gray-500">L/min</p>
            </div>
          </div>
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-500 transition-all duration-300"
              style={{ width: `${Math.min((data.flowRate / 100) * 100, 100)}%` }}
            />
          </div>
        </div>

        {/* Volumen total */}
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-cyan-100 rounded-xl">
              <Database className="w-6 h-6 text-cyan-600" />
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">Volumen Total</p>
              <p className="text-3xl font-bold text-cyan-600">{data.totalVolume}</p>
              <p className="text-sm text-gray-500">Litros</p>
            </div>
          </div>
          <button
            onClick={onReset}
            className="w-full mt-2 px-4 py-2 bg-cyan-50 hover:bg-cyan-100 text-cyan-700 rounded-lg text-sm font-medium transition-colors"
          >
            Resetear contador
          </button>
        </div>

        {/* Frecuencia de pulsos */}
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-purple-100 rounded-xl">
              <Activity className="w-6 h-6 text-purple-600" />
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">Frecuencia</p>
              <p className="text-3xl font-bold text-purple-600">{data.pulseFrequency}</p>
              <p className="text-sm text-gray-500">Hz</p>
            </div>
          </div>
          <div className="text-xs text-gray-500 mt-2">
            Sensor: ~7.5 pulsos/L
          </div>
        </div>
      </div>

      {/* Gráfico de flujo en tiempo real */}
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-blue-100 rounded-lg">
            <Waves className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Historial de Flujo</h2>
            <p className="text-sm text-gray-600">Últimos 20 segundos</p>
          </div>
        </div>

        <div className="w-full h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data.history}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis
                dataKey="time"
                stroke="#6b7280"
                tick={{ fontSize: 12 }}
              />
              <YAxis
                stroke="#6b7280"
                tick={{ fontSize: 12 }}
                label={{ value: 'L/min', angle: -90, position: 'insideLeft', style: { fontSize: 12 } }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                }}
              />
              <Line
                type="monotone"
                dataKey="flowRate"
                stroke="#2563eb"
                strokeWidth={2}
                dot={{ fill: '#2563eb', r: 3 }}
                activeDot={{ r: 5 }}
                name="Flujo"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Información del sensor */}
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Especificaciones del Sensor YF-S201</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">Rango de flujo</p>
            <p className="font-semibold text-gray-900">1-30 L/min</p>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">Presión máxima</p>
            <p className="font-semibold text-gray-900">1.75 MPa</p>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">Voltaje</p>
            <p className="font-semibold text-gray-900">5-24V DC</p>
          </div>
        </div>
      </div>
    </div>
  );
}
