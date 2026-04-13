"use client";

import { FormEvent, useMemo, useState, useSyncExternalStore } from "react";
import { differenceInDays } from "date-fns";
import {
  Bell,
  Bike,
  CalendarDays,
  ClipboardList,
  Gauge,
  Plus,
  Volume2,
  Waves,
} from "lucide-react";
import { useMotoCare } from "@/hooks/use-moto-care";
import { MaintenanceItem, MaintenanceStatus, VehicleType } from "@/lib/types";

const maintenanceLabels: Record<MaintenanceItem["type"], string> = {
  oil: "Oil Change",
  tires: "Tire Rotation",
  brakes: "Brake Rotor",
  coolant: "Coolant Flush",
  brake_fluid: "Brake Fluid",
  battery: "Battery Check",
};

const statusClasses: Record<MaintenanceStatus, string> = {
  Good: "bg-emerald-100 text-emerald-700",
  Due: "bg-amber-100 text-amber-700",
  Overdue: "bg-rose-100 text-rose-700",
};

const emptySubscribe = () => () => {};

export default function MotoCareDashboard() {
  const {
    vehicles,
    selectedVehicle,
    selectedVehicleId,
    setSelectedVehicleId,
    addVehicle,
    addLog,
    logs,
    calculateStatus,
  } = useMotoCare();
  const [vehicleName, setVehicleName] = useState("");
  const [vehicleType, setVehicleType] = useState<VehicleType>("Motorcycle");
  const [vehicleMileage, setVehicleMileage] = useState("");
  const [activeTab, setActiveTab] = useState<"maintenance" | "history">("maintenance");
  const [isAddVehicleOpen, setIsAddVehicleOpen] = useState(false);
  const hasMounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  const itemsWithStatus = useMemo(() => {
    if (!selectedVehicle) {
      return [];
    }

    return selectedVehicle.items.map((item) => ({
      item,
      ...calculateStatus(item, selectedVehicle.mileage),
      daysSinceService: Math.max(0, differenceInDays(new Date(), new Date(item.lastDate))),
    }));
  }, [calculateStatus, selectedVehicle]);

  const overdueCount = itemsWithStatus.filter((item) => item.status === "Overdue").length;
  const dueCount = itemsWithStatus.filter((item) => item.status === "Due").length;
  const healthyCount = itemsWithStatus.filter((item) => item.status === "Good").length;

  const statusSummary =
    overdueCount > 0 ? "Needs Attention" : dueCount > 0 ? "Check Soon" : "All Good";

  const handleAddVehicle = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = vehicleName.trim();

    if (!trimmedName) {
      return;
    }

    const parsedMileage = Number(vehicleMileage);
    const mileage =
      vehicleMileage.trim() === "" || !Number.isFinite(parsedMileage) || parsedMileage < 0
        ? 0
        : parsedMileage;

    addVehicle({ name: trimmedName, type: vehicleType, mileage });
    setVehicleName("");
    setVehicleType("Motorcycle");
    setVehicleMileage("");
    setIsAddVehicleOpen(false);
  };

  if (!hasMounted) {
    return (
      <main className="min-h-screen bg-[linear-gradient(180deg,#fbfcfe_0%,#eef4fa_28%,#e8f0f7_100%)] text-slate-900">
        <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col pb-28">
          <header className="rounded-b-[34px] bg-white px-4 pb-6 pt-5 shadow-[0_8px_30px_rgba(15,23,42,0.06)] md:px-6 lg:rounded-b-[40px] lg:px-8">
            <div className="h-12 w-40 animate-pulse rounded-2xl bg-slate-100" />
          </header>
          <div className="flex flex-1 flex-col gap-5 px-4 pt-6 md:px-6 lg:px-8">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="h-48 animate-pulse rounded-[22px] bg-white shadow-[0_12px_30px_rgba(15,23,42,0.08)]" />
              <div className="h-48 animate-pulse rounded-[22px] bg-white shadow-[0_12px_30px_rgba(15,23,42,0.08)]" />
            </div>
            <div className="h-16 animate-pulse rounded-[22px] bg-white shadow-[0_12px_30px_rgba(15,23,42,0.08)]" />
            <div className="grid gap-4 xl:grid-cols-2">
              <div className="h-32 animate-pulse rounded-[24px] bg-white shadow-[0_12px_30px_rgba(15,23,42,0.08)]" />
              <div className="h-32 animate-pulse rounded-[24px] bg-white shadow-[0_12px_30px_rgba(15,23,42,0.08)]" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#fbfcfe_0%,#eef4fa_28%,#e8f0f7_100%)] text-slate-900">
      <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col pb-28">
        <header className="rounded-b-[34px] bg-white px-4 pb-6 pt-5 shadow-[0_8px_30px_rgba(15,23,42,0.06)] md:px-6 lg:rounded-b-[40px] lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#356ed8] text-white shadow-[0_10px_18px_rgba(53,110,216,0.28)]">
                <Bike className="h-5 w-5" />
              </div>
              <h1 className="text-[2rem] font-bold tracking-[-0.03em]">MotoCare</h1>
            </div>
            <button
              type="button"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-50 text-slate-500 shadow-inner"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-5 overflow-x-auto pb-1">
            <div className="flex min-w-max gap-3 lg:flex-wrap">
              {vehicles.map((vehicle) => (
                <button
                  key={vehicle.id}
                  type="button"
                  onClick={() => setSelectedVehicleId(vehicle.id)}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-3 text-sm font-semibold shadow-[0_10px_24px_rgba(53,110,216,0.22)] transition ${
                    selectedVehicleId === vehicle.id
                      ? "bg-[#356ed8] text-white"
                      : "bg-white text-slate-600 ring-1 ring-slate-200"
                  }`}
                >
                  {vehicle.type === "Motorcycle" ? (
                    <Bike className="h-4 w-4" />
                  ) : (
                    <Gauge className="h-4 w-4" />
                  )}
                  {vehicle.name}
                </button>
              ))}
            </div>
          </div>
        </header>

        <div className="flex flex-1 flex-col gap-5 px-4 pt-6 md:px-6 lg:px-8">
          {!selectedVehicle ? (
            <section className="mx-auto w-full max-w-xl rounded-[26px] bg-white p-5 shadow-[0_12px_36px_rgba(15,23,42,0.08)] md:p-6">
              <h2 className="text-lg font-semibold">Add your first vehicle</h2>
              <form className="mt-4 grid gap-3" onSubmit={handleAddVehicle}>
                <input
                  className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-[#356ed8]"
                  value={vehicleName}
                  onChange={(event) => setVehicleName(event.target.value)}
                  placeholder="Vehicle name"
                />
                <select
                  className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-[#356ed8]"
                  value={vehicleType}
                  onChange={(event) => setVehicleType(event.target.value as VehicleType)}
                >
                  <option value="Motorcycle">Motorcycle</option>
                  <option value="Car">Car</option>
                </select>
                <button
                  type="submit"
                  className="rounded-2xl bg-[#356ed8] px-5 py-3 font-semibold text-white"
                >
                  Create vehicle
                </button>
              </form>
            </section>
          ) : (
            <>
              <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-[1.2fr_1fr]">
                <article className="rounded-[22px] bg-white p-4 shadow-[0_12px_30px_rgba(15,23,42,0.08)] ring-1 ring-slate-100 md:p-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-50 text-[#356ed8]">
                    <Gauge className="h-5 w-5" />
                  </div>
                  <p className="mt-3 text-[0.72rem] font-bold uppercase tracking-[0.18em] text-slate-400">
                    Mileage
                  </p>
                  <p className="mt-1 text-[1.75rem] font-bold leading-none">
                    {selectedVehicle.mileage}
                    <span className="ml-1 text-base font-semibold">km</span>
                  </p>

                  <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50 px-3 py-2">
                    <p className="text-[0.72rem] font-bold uppercase tracking-[0.16em] text-slate-400">
                      Smart Tracking: Idle
                    </p>
                    <p className="mt-2 text-[0.72rem] leading-5 text-slate-500">
                      Motion-sensing enabled. Driving speeds automatically update your odometer.
                    </p>
                  </div>
                </article>

                <article className="rounded-[22px] bg-white p-4 shadow-[0_12px_30px_rgba(15,23,42,0.08)] ring-1 ring-slate-100 md:p-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cyan-50 text-[#356ed8]">
                    <CalendarDays className="h-5 w-5" />
                  </div>
                  <p className="mt-3 text-[0.72rem] font-bold uppercase tracking-[0.18em] text-slate-400">
                    Status
                  </p>
                  <p className="mt-1 text-[1.75rem] font-bold leading-none text-emerald-600">
                    {statusSummary}
                  </p>
                  <p className="mt-4 text-sm text-slate-500">
                    {healthyCount} healthy, {dueCount} due soon, {overdueCount} overdue.
                  </p>
                </article>
              </section>

              <section className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div className="inline-flex rounded-full bg-white p-1 shadow-[0_10px_24px_rgba(15,23,42,0.08)] ring-1 ring-slate-100">
                  <button
                    type="button"
                    onClick={() => setActiveTab("maintenance")}
                    className={`rounded-full px-4 py-2 text-base transition ${
                      activeTab === "maintenance"
                        ? "bg-slate-100 font-semibold text-slate-900"
                        : "text-slate-500"
                    }`}
                  >
                    Maintenance
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("history")}
                    className={`rounded-full px-4 py-2 text-base transition ${
                      activeTab === "history"
                        ? "bg-slate-100 font-semibold text-slate-900"
                        : "text-slate-500"
                    }`}
                  >
                    History
                  </button>
                </div>

                <button
                  type="button"
                  className="inline-flex items-center gap-2 rounded-full px-2 py-2 text-base font-medium text-[#356ed8]"
                >
                  <Volume2 className="h-4 w-4" />
                  Voice Status
                </button>
              </section>

              {activeTab === "maintenance" ? (
                <section className="grid gap-4">
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <p className="text-sm font-bold uppercase tracking-[0.18em] text-slate-500">
                      Recent Status
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        addLog({
                          vehicleId: selectedVehicle.id,
                          type: "oil",
                          date: new Date().toISOString().slice(0, 10),
                          mileage: selectedVehicle.mileage,
                        })
                      }
                      className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-3 text-base text-slate-700 shadow-[0_10px_24px_rgba(15,23,42,0.08)] ring-1 ring-slate-100"
                    >
                      <ClipboardList className="h-4 w-4" />
                      Log Service
                    </button>
                  </div>

                  <div className="grid gap-4 xl:grid-cols-2">
                    {itemsWithStatus.map(({ item, status, daysLeft, daysSinceService }) => (
                      <article
                        key={item.id}
                        className="relative overflow-hidden rounded-[24px] bg-white p-4 pl-5 shadow-[0_12px_30px_rgba(15,23,42,0.08)] ring-1 ring-slate-100 md:p-5 md:pl-6"
                      >
                        <div className="absolute inset-y-0 left-0 w-1.5 rounded-full bg-emerald-500" />
                        <div className="flex items-start gap-4">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                            {item.type === "coolant" ? (
                              <Waves className="h-5 w-5" />
                            ) : (
                              <Gauge className="h-5 w-5" />
                            )}
                          </div>
 
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                              <div>
                                <h3 className="text-[1.15rem] font-semibold text-slate-800">
                                  {maintenanceLabels[item.type]}
                                </h3>
                                <p className="mt-1 text-sm text-slate-500">
                                  {daysSinceService} days since last service
                                </p>
                              </div>
                              <div className="text-left md:text-right">
                                <span
                                  className={`inline-flex rounded-full px-3 py-1 text-xs font-bold uppercase tracking-[0.12em] ${statusClasses[status]}`}
                                >
                                  {status}
                                </span>
                                <p className="mt-2 text-sm text-slate-500">
                                  {daysLeft >= 0 ? `${daysLeft} days left` : `${Math.abs(daysLeft)} days late`}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              ) : (
                <section className="grid gap-4">
                  <div className="grid gap-4 xl:grid-cols-2">
                    {logs.length === 0 ? (
                      <article className="rounded-[24px] bg-white p-5 text-sm text-slate-500 shadow-[0_12px_30px_rgba(15,23,42,0.08)] ring-1 ring-slate-100">
                        No service logs yet for this vehicle.
                      </article>
                    ) : (
                      logs.map((log) => (
                        <article
                          key={log.id}
                          className="rounded-[24px] bg-white p-4 shadow-[0_12px_30px_rgba(15,23,42,0.08)] ring-1 ring-slate-100 md:p-5"
                        >
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                              <h3 className="text-lg font-semibold text-slate-800">
                                {maintenanceLabels[log.type]}
                              </h3>
                              <p className="mt-1 text-sm text-slate-500">{log.date}</p>
                            </div>
                            <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-600">
                              {typeof log.mileage === "number" ? `${log.mileage} km` : "Manual"}
                            </span>
                          </div>
                        </article>
                      ))
                    )}
                  </div>
                </section>
              )}

              <button
                type="button"
                onClick={() => setIsAddVehicleOpen(true)}
                className="fixed bottom-6 right-6 flex h-16 w-16 items-center justify-center rounded-full bg-[#356ed8] text-white shadow-[0_20px_36px_rgba(53,110,216,0.35)] md:bottom-8 md:right-8"
                aria-label="Add new vehicle"
              >
                <Plus className="h-7 w-7" />
              </button>
            </>
          )}
        </div>

        {isAddVehicleOpen ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 px-4 backdrop-blur-sm">
            <section className="w-full max-w-md rounded-[24px] bg-[#eef3f8] p-5 shadow-[0_24px_80px_rgba(15,23,42,0.28)] ring-1 ring-white/60 md:p-6">
              <div className="flex items-start justify-between gap-4">
                <h2 className="text-[1.65rem] font-semibold tracking-[-0.03em] text-slate-800">
                  Add New Vehicle
                </h2>
                <button
                  type="button"
                  onClick={() => setIsAddVehicleOpen(false)}
                  className="text-xl leading-none text-slate-500 transition hover:text-slate-700"
                  aria-label="Close add vehicle dialog"
                >
                  ×
                </button>
              </div>

              <form className="mt-6 grid gap-5" onSubmit={handleAddVehicle}>
                <label className="grid gap-2">
                  <span className="text-sm font-medium text-slate-700">Vehicle Name</span>
                  <input
                    className="rounded-[18px] border border-[#2f6ddd] bg-white px-4 py-3 text-slate-800 outline-none transition placeholder:text-slate-400 focus:shadow-[0_0_0_3px_rgba(53,110,216,0.12)]"
                    value={vehicleName}
                    onChange={(event) => setVehicleName(event.target.value)}
                    placeholder="e.g. My Daily Driver"
                  />
                </label>

                <div className="grid gap-2">
                  <span className="text-sm font-medium text-slate-700">Vehicle Type</span>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setVehicleType("Car")}
                      className={`flex items-center gap-3 rounded-[16px] border px-4 py-3 text-left transition ${
                        vehicleType === "Car"
                          ? "border-[#2f6ddd] bg-white text-slate-900 shadow-[0_0_0_3px_rgba(53,110,216,0.08)]"
                          : "border-slate-200 bg-white/70 text-slate-700"
                      }`}
                    >
                      <span
                        className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                          vehicleType === "Car" ? "border-[#2f6ddd]" : "border-[#2f6ddd]"
                        }`}
                      >
                        <span
                          className={`h-2 w-2 rounded-full bg-[#2f6ddd] ${
                            vehicleType === "Car" ? "opacity-100" : "opacity-0"
                          }`}
                        />
                      </span>
                      <Gauge className="h-4 w-4" />
                      <span className="font-medium">Car</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setVehicleType("Motorcycle")}
                      className={`flex items-center gap-3 rounded-[16px] border px-4 py-3 text-left transition ${
                        vehicleType === "Motorcycle"
                          ? "border-[#2f6ddd] bg-white text-slate-900 shadow-[0_0_0_3px_rgba(53,110,216,0.08)]"
                          : "border-slate-200 bg-white/70 text-slate-700"
                      }`}
                    >
                      <span className="flex h-4 w-4 items-center justify-center rounded-full border border-[#2f6ddd]">
                        <span
                          className={`h-2 w-2 rounded-full bg-[#2f6ddd] ${
                            vehicleType === "Motorcycle" ? "opacity-100" : "opacity-0"
                          }`}
                        />
                      </span>
                      <Bike className="h-4 w-4" />
                      <span className="font-medium">Motorcycle</span>
                    </button>
                  </div>
                </div>

                <label className="grid gap-2">
                  <span className="text-sm font-medium text-slate-700">
                    Current Mileage (km/mi)
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={vehicleMileage}
                    onChange={(event) => setVehicleMileage(event.target.value)}
                    className="rounded-[16px] border border-slate-200 bg-white px-4 py-3 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#2f6ddd] focus:shadow-[0_0_0_3px_rgba(53,110,216,0.12)]"
                    placeholder="Optional"
                  />
                </label>

                <button
                  type="submit"
                  className="rounded-[16px] bg-[#356ed8] px-5 py-3 text-base font-semibold text-white shadow-[0_14px_30px_rgba(53,110,216,0.24)] transition hover:bg-[#2f63c3]"
                >
                  Save Vehicle
                </button>
              </form>
            </section>
          </div>
        ) : null}
      </div>
    </main>
  );
}
