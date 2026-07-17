import { ThermometerIcon, DropletIcon, SunIcon, WindIcon, GaugeIcon } from "../components/icons";

export interface MetricMeta {
  name: string;
  icon: JSX.Element;
  unit: string;
}

// Maps the 5 sensor labels the ingestion endpoint (/readings/add) actually
// supports to a display name + icon + unit. Any other label the user has
// installed still works fine - it just falls back to a generic look
// (see getMetricMeta below).
export const KNOWN_METRICS: Record<string, MetricMeta> = {
  temp: { name: "Air Temp", icon: <ThermometerIcon />, unit: "°C" },
  humidity: { name: "Humidity", icon: <DropletIcon />, unit: "%" },
  light_intensity: { name: "Light Intensity", icon: <SunIcon />, unit: "lx" },
  wind_speed: { name: "Wind", icon: <WindIcon />, unit: "m/s" },
  pressure: { name: "Pressure", icon: <GaugeIcon />, unit: "hPa" },
};

export function getMetricMeta(sensorLabel: string): MetricMeta {
  return (
    KNOWN_METRICS[sensorLabel.toLowerCase()] ?? {
      name: sensorLabel,
      icon: <ThermometerIcon />,
      unit: "",
    }
  );
}
