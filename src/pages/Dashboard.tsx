import DeviceCard from '@/components/DeviceCard';
import SensorCard from '@/components/SensorCard';
import { useSensorStream } from '@/hooks/useSensorStream';
import { useDeviceStore } from '@/store/deviceStore';
import type { DeviceId, DeviceStatus } from '@/types/device.types';
import { AirVent, Lightbulb, Settings, Thermometer, Wifi, WifiOff, Wind } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function Dashboard() {
  const { devices, sensors: storedSensors, fetchDevices, toggleDevice } = useDeviceStore();
  const { sensors: streamSensors, isConnected, error } = useSensorStream();
  const [isToggling, setIsToggling] = useState<Record<string, boolean>>({});

  // Use real-time stream sensors if available, otherwise use stored sensors
  const sensors = streamSensors.length > 0 ? streamSensors : storedSensors;

  useEffect(() => {
    fetchDevices();
  }, [fetchDevices]);

  const handleToggleDevice = async (deviceId: DeviceId, status: DeviceStatus): Promise<void> => {
    setIsToggling((prev) => ({ ...prev, [deviceId]: true }));
    try {
      await toggleDevice(deviceId, status);
    } catch (error) {
      console.error('Failed to toggle device:', error);
      alert('Failed to toggle device. Please try again.');
    } finally {
      setIsToggling((prev) => ({ ...prev, [deviceId]: false }));
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2">Smart Home Dashboard</h1>
            <p className="text-muted-foreground">Control your IoT devices and monitor sensors</p>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-muted">
            {isConnected ? (
              <>
                <Wifi className="h-5 w-5 text-green-600 animate-pulse" />
                <span className="text-sm font-medium text-green-600">Live</span>
              </>
            ) : (
              <>
                <WifiOff className="h-5 w-5 text-muted-foreground" />
                <span className="text-sm font-medium text-muted-foreground">Offline</span>
              </>
            )}
          </div>
        </div>
        {error && (
          <div className="mt-2 p-2 bg-yellow-100 text-yellow-800 rounded text-sm">
            {error}
          </div>
        )}
      </div>

      <div className="mb-12">
        <div className="flex items-center gap-2 mb-6">
          <Settings className="h-6 w-6" />
          <h2 className="text-2xl font-semibold">Device Controls</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {devices.map((device) => {
            const icon =
              device.id === 'ac' ? <AirVent className="h-6 w-6" /> :
                device.id === 'fan' ? <Wind className="h-6 w-6" /> :
                  <Lightbulb className="h-6 w-6" />;
            return (
              <DeviceCard
                key={device.id}
                device={device}
                icon={icon}
                onToggle={handleToggleDevice}
                isLoading={isToggling[device.id]}
              />
            );
          })}
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-6">
          <Thermometer className="h-6 w-6" />
          <h2 className="text-2xl font-semibold">Sensor Monitoring</h2>
          {!isConnected && (
            <span className="text-xs text-muted-foreground ml-auto">
              (Waiting for live data...)
            </span>
          )}
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          {sensors.map((sensor) => (
            <SensorCard key={sensor.id} sensor={sensor} />
          ))}
        </div>
      </div>
    </div>
  );
}
