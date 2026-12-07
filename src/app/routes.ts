import type { ComponentType } from 'react';
import { createBrowserRouter } from 'react-router';

type ComponentModule = Record<string, ComponentType>;

const lazyComponent = (
  importer: () => Promise<ComponentModule>,
  exportName: string,
) => async () => {
  const module = await importer();
  return { Component: module[exportName] };
};

export const router = createBrowserRouter([
  {
    path: '/',
    lazy: lazyComponent(() => import('./pages/Root'), 'Root'),
    children: [
      { index: true, lazy: lazyComponent(() => import('./pages/Home'), 'Home') },
      { path: 'routes', lazy: lazyComponent(() => import('./pages/Routes'), 'Routes') },
      {
        path: 'tracking',
        lazy: lazyComponent(() => import('./pages/LiveTracking'), 'LiveTracking'),
      },
      { path: 'schedule', lazy: lazyComponent(() => import('./pages/Schedule'), 'Schedule') },
      { path: 'booking', lazy: lazyComponent(() => import('./pages/Booking'), 'Booking') },
      {
        path: 'my-bookings',
        lazy: lazyComponent(() => import('./pages/MyBookings'), 'MyBookings'),
      },
      { path: 'contact', lazy: lazyComponent(() => import('./pages/Contact'), 'Contact') },
      { path: 'policy', lazy: lazyComponent(() => import('./pages/Policy'), 'Policy') },
      { path: 'drivers', lazy: lazyComponent(() => import('./pages/Drivers'), 'Drivers') },
    ],
  },
  {
    path: '/login',
    lazy: lazyComponent(() => import('./pages/StudentLogin'), 'StudentLogin'),
  },
  {
    path: '/register',
    lazy: lazyComponent(() => import('./pages/StudentRegister'), 'StudentRegister'),
  },
  {
    path: '/verify-email',
    lazy: lazyComponent(() => import('./pages/VerifyEmail'), 'VerifyEmail'),
  },
  {
    path: '/auth/google/callback',
    lazy: lazyComponent(() => import('./pages/GoogleCallback'), 'GoogleCallback'),
  },
  {
    path: '/complete-profile',
    lazy: lazyComponent(() => import('./pages/CompleteProfile'), 'CompleteProfile'),
  },
  {
    path: '/admin/login',
    lazy: lazyComponent(() => import('./admin/pages/AdminLogin'), 'AdminLogin'),
  },
  {
    path: '/admin',
    lazy: lazyComponent(() => import('./admin/AdminLayout'), 'AdminLayout'),
    children: [
      {
        index: true,
        lazy: lazyComponent(() => import('./admin/pages/Dashboard'), 'Dashboard'),
      },
      { path: 'buses', lazy: lazyComponent(() => import('./admin/pages/Buses'), 'Buses') },
      {
        path: 'routes',
        lazy: lazyComponent(() => import('./admin/pages/RouteManagement'), 'RouteManagement'),
      },
      {
        path: 'schedules',
        lazy: lazyComponent(() => import('./admin/pages/Schedules'), 'Schedules'),
      },
      {
        path: 'trips',
        lazy: lazyComponent(() => import('./admin/pages/Trips'), 'Trips'),
      },
      {
        path: 'boarding',
        lazy: lazyComponent(() => import('./admin/pages/Boarding'), 'Boarding'),
      },
      {
        path: 'bookings',
        lazy: lazyComponent(() => import('./admin/pages/BookingsMonitor'), 'BookingsMonitor'),
      },
      {
        path: 'fines',
        lazy: lazyComponent(() => import('./admin/pages/Fines'), 'Fines'),
      },
      {
        path: 'tracking',
        lazy: lazyComponent(() => import('./pages/LiveTracking'), 'LiveTracking'),
      },
      { path: 'users', lazy: lazyComponent(() => import('./admin/pages/Users'), 'Users') },
      {
        path: 'analytics',
        lazy: lazyComponent(() => import('./admin/pages/Analytics'), 'Analytics'),
      },
      {
        path: 'settings',
        lazy: lazyComponent(() => import('./admin/pages/Settings'), 'Settings'),
      },
    ],
  },
]);
