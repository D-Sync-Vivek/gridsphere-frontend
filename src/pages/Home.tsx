import { useEffect, useMemo, useState } from "react";
import { useDevices } from "../context/DeviceContext";
import { listDeviceSensors, getRecentReadings } from "../api/sensors";
import { DeviceSensor, SensorReading } from "../types";
import { getMetricMeta } from "../utils/metrics";
import { Link } from "react-router-dom";
import InsightsPanel from "../components/InsightsPanel";
import ForecastPanel from "../components/ForecastPanel";

export default function Home() {
  const { selectedDevice, isLoading: devicesLoading, error: devicesError } = useDevices();
  const [sensors, setSensors] = useState<DeviceSensor[]>([]);
  const [readings, setReadings] = useState<SensorReading[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedDevice) return;
    setError(null);
    Promise.all([listDeviceSensors(selectedDevice.id), getRecentReadings(selectedDevice.id, 100)])
      .then(([s, r]) => {
        setSensors(s);
        setReadings(r);
      })
      .catch((err) => setError(err?.response?.data?.detail || "Could not load field conditions"));
  }, [selectedDevice]);

  const latestBySensor = useMemo(() => {
    const map = new Map<number, SensorReading>();
    for (const r of readings) {
      const existing = map.get(r.deviceSensorId);
      if (!existing || new Date(r.recordedAt) > new Date(existing.recordedAt)) {
        map.set(r.deviceSensorId, r);
      }
    }
    return map;
  }, [readings]);

  const isOffline = selectedDevice ? selectedDevice.status !== "active" : false;

  if (devicesLoading) {
    return <div className="loading-text">Loading console…</div>;
  }

  if (devicesError) {
    return (
      <div className="container">
        <div className="error-banner" style={{ marginTop: 20 }}>
          {devicesError}
        </div>
      </div>
    );
  }

  if (!selectedDevice) {
    return (
      <div className="container">
        <div className="empty-state panel" style={{ marginTop: 24 }}>
          <h3>No devices yet</h3>
          <p>Register a weather station device to start seeing live field conditions.</p>
          <Link to="/devices" className="btn-ghost" style={{ display: "inline-block", marginTop: 12, textDecoration: "none" }}>
            Go to Devices
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      {isOffline && (
        <div className="offline-banner">
          <div>⚠️</div>
          <div>
            <strong>Device Offline</strong>
            <p>Data is stale. Please contact the Grid Sphere service team.</p>
          </div>
        </div>
      )}

      <div className="panel" style={{ marginTop: 16, marginBottom: 20 }}>
        <div className="panel-header">
          <span className="panel-title">Field Information</span>
        </div>
        <div className="panel-body">
          <div className="info-grid">
            <div>
              <div className="info-item-label">Device ID</div>
              <div className="info-item-value">{selectedDevice.id}</div>
            </div>
            <div>
              <div className="info-item-label">Status</div>
              <div className={`info-item-value ${isOffline ? "status-bad" : "status-ok"}`}>
                {isOffline ? "Offline" : "Online"}
              </div>
            </div>
            <div>
              <div className="info-item-label">Location</div>
              <div className="info-item-value">{selectedDevice.locationName || "Not set"}</div>
            </div>
            <div>
              <div className="info-item-label">Last Online</div>
              <div className="info-item-value">
                {selectedDevice.lastSeenAt ? new Date(selectedDevice.lastSeenAt).toLocaleString() : "Never"}
              </div>
            </div>
            {selectedDevice.batteryLevel != null && (
              <div>
                <div className="info-item-label">Battery</div>
                <div className="info-item-value">
                  {selectedDevice.batteryLevel.toFixed(0)}%{selectedDevice.isSolarCharging ? " ☀️ charging" : ""}
                </div>
              </div>
            )}
            {selectedDevice.signalStrengthDbm != null && (
              <div>
                <div className="info-item-label">Signal</div>
                <div className="info-item-value">{selectedDevice.signalStrengthDbm} dBm</div>
              </div>
            )}
            {selectedDevice.firmwareVersion && (
              <div>
                <div className="info-item-label">Firmware</div>
                <div className="info-item-value">{selectedDevice.firmwareVersion}</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <ForecastPanel deviceId={selectedDevice.id} hasLocation={selectedDevice.latitude != null && selectedDevice.longitude != null} />

      <InsightsPanel deviceId={selectedDevice.id} />

      <p className="page-eyebrow" style={{ marginTop: 8 }}>
        Live Readings
      </p>
      <h1 className="page-title" style={{ marginBottom: 16 }}>
        Field Conditions
      </h1>

      {sensors.length === 0 && (
        <p className="muted">
          No sensors installed on this device yet.{" "}
          <Link to={`/devices/${selectedDevice.id}`} style={{ color: "var(--brand-green)", fontWeight: 600 }}>
            Install one
          </Link>
          .
        </p>
      )}

      <div className="readout-grid">
        {sensors
          .filter((s) => s.isActive)
          .map((sensor) => {
            const reading = latestBySensor.get(sensor.id);
            const meta = getMetricMeta(sensor.sensorLabel);
            return (
              <Link
                to={`/devices/${selectedDevice.id}/sensors/${sensor.id}/history`}
                className="readout-tile"
                key={sensor.id}
                style={{ textDecoration: "none", color: "inherit", display: "block" }}
              >
                <div className="readout-icon">{meta.icon}</div>
                <div className="readout-label">{meta.name}</div>
                <div>
                  <span className="readout-value">{reading ? reading.value.toFixed(1) : "—"}</span>
                  <span className="readout-unit">{meta.unit}</span>
                </div>
              </Link>
            );
          })}
      </div>
    </div>
  );
}
