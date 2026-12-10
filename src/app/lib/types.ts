export interface RouteItem {
  id: number;
  routeId: string;
  name: string;
  stops: string[];
  duration: string;
  frequency: string;
  frequencyShort?: string;
  capacity: string;
  capacitySeats?: number;
  color: string;
  distance?: string;
  activeBuses?: number;
  totalBuses?: number;
  activeDays?: string[];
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
  /** Live route stop names in travel order (from GPS sim). */
  stops?: string[];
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
    id: string | number;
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
  analytics?: {
    keyMetrics: {
      onTimePerformance: string;
      monthlyPassengers: string;
      dailyTrips: string;
      averageWaitTime: string;
    };
    weeklyPassengerTrends: Array<{
      day: string;
      count: number;
      height: number;
    }>;
    routePerformance: Array<{
      route: string;
      percentage: number;
      trips: number;
    }>;
    secondaryStats: {
      tripsToday: string;
      tripsTodayNote: string;
      activeBuses: string;
      activeBusesNote: string;
      passengersToday: string;
      passengersTodayNote: string;
    };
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
  currentLocation?: string;
  nextStop?: string;
  eta?: string;
  phase?: 'approaching' | 'arrived';
}

export interface ArrivalSubscription {
  id: string;
  busId: string;
  stopName: string;
  notified: boolean;
  createdAt: string;
}

/** In-app navbar bell feed (arrival pings + fine status). */
export interface ArrivalNotificationItem {
  id: string;
  kind?: 'arrival' | 'fine' | 'fine_paid';
  busId: string;
  stopName: string;
  message: string;
  route?: string;
  currentLocation?: string;
  nextStop?: string;
  eta?: string;
  phase?: 'approaching' | 'arrived';
  createdAt: string;
  read: boolean;
}

export interface AssistantAskResponse {
  answer: string;
  intent: string;
  mode?: 'llm' | 'rules';
}

export type TripDirection = 'outbound' | 'return';

export type TripStatus = 'scheduled' | 'boarding' | 'running' | 'completed' | 'cancelled';

export type SeatState = 'free' | 'booked' | 'mine' | 'teacher_reserved';

export type BookingStatus = 'booked' | 'boarded' | 'cancelled' | 'no_show';

export type FineStatus = 'unpaid' | 'paid';

export interface TripSummary {
  id: string;
  busId: string;
  routeId: string;
  routeLabel: string;
  direction: TripDirection;
  departureAt: string;
  status: TripStatus;
  totalSeats: number;
  teacherSeatCount: number;
  teacherSeatsReleased: boolean;
  bookedCount?: number;
  availableCount?: number;
}

export interface SeatCell {
  seatNo: number;
  state: SeatState;
}

export interface TripSeatsResponse {
  tripId: string;
  teacherSeatsReleased: boolean;
  seats: SeatCell[];
}

export interface BookingTripSummary {
  id: string;
  busId: string;
  routeId: string;
  routeLabel: string;
  direction: TripDirection;
  departureAt: string;
  status: TripStatus;
}

export interface SeatBookingRecord {
  id: string;
  tripId: string;
  userId: string;
  userName: string;
  userEmail?: string;
  studentId?: string;
  userRole: string;
  seatNo: number;
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
  trip?: BookingTripSummary;
}

export interface FineRecord {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  tripId: string;
  bookingId: string;
  amount: number;
  status: FineStatus;
  reason: string;
  createdAt: string;
  updatedAt: string;
  seatNo?: number;
  bookingStatus?: BookingStatus;
  trip?: {
    id: string;
    busId: string;
    routeLabel: string;
    direction: TripDirection;
    departureAt: string;
  };
}

export interface MyFinesResponse {
  fines: FineRecord[];
  unpaidTotal: number;
}

export interface SeatsUpdatedEvent {
  tripId: string;
}

export interface FineAddedEvent {
  amount: number;
  unpaidTotal: number;
  fineId?: string;
  tripId?: string;
}

export interface FinePaidEvent {
  fineId: string;
  status: 'paid';
  unpaidTotal: number;
  bookingId?: string;
  bookingStatus?: BookingStatus;
  amount?: number;
}

export interface TripStatusChangedEvent {
  tripId: string;
  busId: string;
  direction: TripDirection;
  status: TripStatus;
  message: string;
}
