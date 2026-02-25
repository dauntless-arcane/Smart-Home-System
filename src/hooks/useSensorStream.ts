import type { Sensor } from '@/types/device.types';
import { useEffect, useState } from 'react';

interface SensorUpdate {
  timestamp: string;
  sensors: {
    temperature: Sensor;
    humidity: Sensor;
    motion: Sensor;
  };
}

export function useSensorStream() {
  // Initialize with sensor structure (even if null values)
  const [sensors, setSensors] = useState<Sensor[]>([
    { id: 'temperature', name: 'Temperature Sensor', value: '--', unit: '°C', status: 'inactive' },
    { id: 'motion', name: 'IR Motion Sensor', value: 'Not detected', status: 'inactive' },
    { id: 'humidity', name: 'Humidity Sensor', value: '--', unit: '%', status: 'inactive' },
  ]);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const eventSource = new EventSource('http://localhost:5000/sensors/stream');

    eventSource.onopen = () => {
      console.log('[SensorStream] Connected to real-time updates');
      setIsConnected(true);
      setError(null);
    };

    eventSource.onmessage = (event) => {
      try {
        console.log('[SensorStream] Raw event data:', event.data);
        const data: SensorUpdate = JSON.parse(event.data);
        console.log('[SensorStream] Parsed data:', data);
        const { temperature, humidity, motion } = data.sensors;

        const sensorArray: Sensor[] = [
          {
            id: 'temperature',
            name: 'Temperature Sensor',
            value: temperature.value ?? '--',
            unit: temperature.unit ?? '°C',
            status: temperature.status ?? 'inactive',
          },
          {
            id: 'motion',
            name: 'IR Motion Sensor',
            value: motion.value ?? 'Not detected',
            status: motion.status ?? 'inactive',
          },
          {
            id: 'humidity',
            name: 'Humidity Sensor',
            value: humidity.value ?? '--',
            unit: humidity.unit ?? '%',
            status: humidity.status ?? 'inactive',
          },
        ];

        setSensors(sensorArray);
        console.log('[SensorStream] Updated sensors count:', sensorArray.length);
        console.log('[SensorStream] Updated sensors:', sensorArray);
      } catch (err) {
        console.error('[SensorStream] Parse error:', err);
        console.error('[SensorStream] Error event data was:', event.data);
      }
    };

    eventSource.onerror = (err) => {
      console.error('[SensorStream] Connection failed', err);
      console.error('[SensorStream] ReadyState:', eventSource.readyState);
      setIsConnected(false);
      setError('Failed to connect to sensor stream');
      eventSource.close();
    };

    return () => {
      eventSource.close();
    };
  }, []);

  return { sensors, isConnected, error };
}
