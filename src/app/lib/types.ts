export interface RouteItem {
  id: number;
  routeId: string;
  name: string;
  stops: string[];
  duration: string;
  frequency: string;
  capacity: string;
  color: string;
}

export interface ScheduleItem {
  route: string;
  routeId?: string;
  departure: string;
  from: string;
  to: string;
  frequency: string;
}

export interface TrackingBus {
  id: string;
  busId?: string;
  route: string;
  currentLocation: string;
  nextStop: string;
  eta: string;
  passengers: number;
  capacity: number;
  status: 'active' | 'maintenance' | 'offline' | 'delayed';
  coordinates: { lat: number; lng: number } | null;
}

export interface DashboardStats {
  totalBuses: number;
  activeRoutes: number;
  dailyPassengers: number;
  busesOnline: number;
  changes: {
    totalBuses: string;
    activeRoutes: string;
    dailyPassengers: string;
    busesOnline: string;
  };
  recentActivities: Array<{
    id: number;
    type: 'info' | 'warning' | 'success';
    message: string;
    time: string;
  }>;
  activeBuses: Array<{
    id: string;
    route: string;
    status: string;
    passengers: number;
    capacity: number;
  }>;
  quickStats: {
    onTimePerformance: string;
    totalTrips: string;
    averageWaitTime: string;
  };
}

export interface BusStatusChangeEvent {
  busId: string;
  status: string;
  message: string;
}

export interface ArrivalAlertEvent {
  busId: string;
  stopName: string;
  route?: string;
  message: string;
}

export interface ArrivalSubscription {
  id: string;
  busId: string;
  stopName: string;
  notified: boolean;
  createdAt: string;
}

export interface AssistantAskResponse {
  answer: string;
  intent: string;
  mode?: 'llm' | 'rules';
}
