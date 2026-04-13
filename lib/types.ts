export type VehicleType = 'Car' | 'Motorcycle';

export interface MaintenanceItem {
  id: string;
  type: 'oil' | 'tires' | 'brakes' | 'coolant' | 'brake_fluid' | 'battery';
  lastDate: string;
  lastMileage?: number;
  intervalDays: number;
  intervalMileage?: number;
}

export interface Vehicle {
  id: string;
  name: string;
  type: VehicleType;
  mileage: number;
  items: MaintenanceItem[];
}

export interface ServiceLog {
  id: string;
  vehicleId: string;
  type: MaintenanceItem['type'];
  date: string;
  mileage?: number;
}

export type MaintenanceStatus = 'Good' | 'Due' | 'Overdue';