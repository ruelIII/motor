"use client";

import { useEffect, useState } from "react";
import {
  Vehicle,
  ServiceLog,
  MaintenanceItem,
  MaintenanceStatus,
} from "@/lib/types";
import { differenceInDays, parseISO, addDays } from "date-fns";

const DEFAULT_MAINTENANCE_SCHEDULES: Array<
  Omit<MaintenanceItem, "id" | "lastDate" | "lastMileage">
> = [
  { type: "oil", intervalDays: 60, intervalMileage: 5000 },
  { type: "tires", intervalDays: 120, intervalMileage: 8000 },
  { type: "brakes", intervalDays: 240, intervalMileage: 16000 },
  { type: "coolant", intervalDays: 730, intervalMileage: 30000 },
  { type: "brake_fluid", intervalDays: 730, intervalMileage: 30000 },
  { type: "battery", intervalDays: 182, intervalMileage: 12000 },
];

const INITIAL_VEHICLES: Vehicle[] = [
  {
    id: "1",
    name: "My Daily Car",
    type: "Car",
    mileage: 15400,
    items: [
      {
        id: "oil-1",
        type: "oil",
        lastDate: "2024-11-15",
        lastMileage: 12000,
        intervalDays: 60,
        intervalMileage: 5000,
      },
      {
        id: "tires-1",
        type: "tires",
        lastDate: "2024-05-10",
        lastMileage: 8000,
        intervalDays: 182,
        intervalMileage: 8000,
      },
      {
        id: "brakes-1",
        type: "brakes",
        lastDate: "2024-01-20",
        lastMileage: 14500,
        intervalDays: 240,
        intervalMileage: 16000,
      },
    ],
  },
];

const STORAGE_KEYS = {
  vehicles: "motocare_vehicles",
  logs: "motocare_logs",
} as const;

function loadVehicles(): Vehicle[] {
  if (typeof window === "undefined") {
    return INITIAL_VEHICLES;
  }

  const savedVehicles = window.localStorage.getItem(STORAGE_KEYS.vehicles);
  if (!savedVehicles) {
    return INITIAL_VEHICLES;
  }

  try {
    const parsedVehicles = JSON.parse(savedVehicles) as Vehicle[];
    if (parsedVehicles.length === 0) {
      return INITIAL_VEHICLES;
    }

    return parsedVehicles.map(hydrateVehicle);
  } catch {
    return INITIAL_VEHICLES;
  }
}

function loadLogs(): ServiceLog[] {
  if (typeof window === "undefined") {
    return [];
  }

  const savedLogs = window.localStorage.getItem(STORAGE_KEYS.logs);
  if (!savedLogs) {
    return [];
  }

  try {
    return JSON.parse(savedLogs) as ServiceLog[];
  } catch {
    return [];
  }
}

function createDefaultMaintenanceItems(currentMileage: number): MaintenanceItem[] {
  const today = new Date().toISOString().slice(0, 10);

  return DEFAULT_MAINTENANCE_SCHEDULES.map((schedule) => ({
    ...schedule,
    id: crypto.randomUUID(),
    lastDate: today,
    lastMileage: currentMileage,
  }));
}

function hydrateVehicle(vehicle: Vehicle): Vehicle {
  if (vehicle.items.length > 0) {
    return vehicle;
  }

  return {
    ...vehicle,
    items: createDefaultMaintenanceItems(vehicle.mileage),
  };
}

export function useMotoCare() {
  const [vehicles, setVehicles] = useState<Vehicle[]>(loadVehicles);
  const [logs, setLogs] = useState<ServiceLog[]>(loadLogs);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(
    () => loadVehicles()[0]?.id ?? null
  );

  // SAVE DATA
  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.vehicles, JSON.stringify(vehicles));
  }, [vehicles]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.logs, JSON.stringify(logs));
  }, [logs]);

  // ADD VEHICLE
  const addVehicle = (vehicle: Omit<Vehicle, "id" | "items">) => {
    const newVehicle: Vehicle = {
      ...vehicle,
      id: crypto.randomUUID(),
      items: createDefaultMaintenanceItems(vehicle.mileage),
    };

    setVehicles((prev) => [...prev, newVehicle]);
    setSelectedVehicleId(newVehicle.id);
  };

  // REMOVE VEHICLE
  const removeVehicle = (id: string) => {
    setVehicles((prev) => prev.filter((v) => v.id !== id));
    setLogs((prev) => prev.filter((l) => l.vehicleId !== id));
  };

  // ADD LOG
  const addLog = (log: Omit<ServiceLog, "id">) => {
    const newLog: ServiceLog = {
      ...log,
      id: crypto.randomUUID(),
    };

    setLogs((prev) => [newLog, ...prev]);
  };

  // UPDATE MILEAGE
  const incrementMileage = (id: string, delta: number) => {
    setVehicles((prev) =>
      prev.map((v) =>
        v.id === id ? { ...v, mileage: v.mileage + delta } : v
      )
    );
  };

  // CORE LOGIC: STATUS CHECK
  const calculateStatus = (
    item: MaintenanceItem,
    currentMileage: number
  ): { status: MaintenanceStatus; daysLeft: number } => {
    const lastDate = parseISO(item.lastDate);
    const dueDate = addDays(lastDate, item.intervalDays);

    const today = new Date();
    const daysLeft = differenceInDays(dueDate, today);

    const mileageDue =
      item.intervalMileage &&
      (currentMileage - (item.lastMileage || 0)) >= item.intervalMileage;

    if (daysLeft < 0 || mileageDue)
      return { status: "Overdue", daysLeft };

    if (daysLeft < 14)
      return { status: "Due", daysLeft };

    return { status: "Good", daysLeft };
  };

  const selectedVehicle =
    vehicles.find((vehicle) => vehicle.id === selectedVehicleId) ?? vehicles[0];
  const activeVehicleId = selectedVehicle?.id ?? null;

  return {
    vehicles,
    selectedVehicle,
    selectedVehicleId: activeVehicleId,
    setSelectedVehicleId,
    addVehicle,
    removeVehicle,
    addLog,
    incrementMileage,
    logs: logs.filter((log) => log.vehicleId === activeVehicleId),
    calculateStatus,
  };
}
