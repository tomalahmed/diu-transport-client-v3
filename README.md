# DIU Campus Transport System

A comprehensive web-based transportation management system for DIU (Daffodil International University) campus transport operations. This platform provides students with real-time bus tracking, schedule information, and route management, while offering administrators a complete dashboard for fleet and operations management.

> **Final Defense Project**

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Development](#development)
  - [Build](#build)
- [Features in Detail](#features-in-detail)
  - [Public Features](#public-features)
  - [Admin Dashboard](#admin-dashboard)
- [Components](#components)
- [Configuration](#configuration)
- [Contributing](#contributing)
- [License](#license)

---

## 🎯 Overview

DIU Campus Transport is a full-featured transportation management platform designed to streamline bus operations and improve the student experience. The system consists of:

- **Public Portal**: For students and staff to access transport information
- **Admin Dashboard**: For transportation staff and administrators to manage operations

The application is built with modern web technologies and provides a responsive, user-friendly interface across all devices.

---

## ✨ Features

### General Features
- 🎨 **Dark/Light Theme Support** - Toggle between themes for user preference
- 📱 **Responsive Design** - Works seamlessly on desktop, tablet, and mobile devices
- ⚡ **Fast Performance** - Built with Vite for optimal load times
- 🎭 **Smooth Animations** - Page transitions and interactive elements with Motion library
- 🔒 **Modern Security** - Built-in form validation and error handling

### Public Portal Features
- 🏠 **Home Page** - Landing page with key information and features
- 🛣️ **Route Management** - Browse available bus routes
- ⏰ **Schedule Viewer** - Check bus schedules and timings
- 📍 **Live Tracking** - Real-time bus location tracking
- 👥 **Drivers Information** - View driver profiles and information
- 💬 **Contact Form** - Get in touch with transportation team
- 📄 **Privacy Policy** - Legal and policy information

### Admin Dashboard Features
- 📊 **Dashboard** - Overview of all operations with key metrics
- 🚌 **Bus Management** - Add, edit, and manage buses
- 🛣️ **Route Management** - Create and manage transportation routes
- ⏰ **Schedule Management** - Create and maintain schedules
- 📈 **Analytics** - View transportation analytics and reports
- 👥 **User Management** - Manage admin users and permissions
- ⚙️ **Settings** - Configure system settings
- 📍 **Real-time Tracking** - Monitor bus locations

---

## 🛠️ Tech Stack

### Frontend Framework
- **React 19** - UI library
- **TypeScript** - Type-safe JavaScript
- **Vite** - Build tool and dev server
- **React Router** - Client-side routing with lazy loading

### UI & Styling
- **Tailwind CSS** - Utility-first CSS framework
- **Shadcn/UI** - High-quality React components
- **Material-UI (MUI)** - Additional component library
- **Radix UI** - Primitive components for building design systems
- **Lucide React** - Icon library
- **Embla Carousel** - Carousel component
- **Motion** - Animation library

### Development Tools
- **PostCSS** - CSS processing
- **ESLint** - Code linting (configured)
- **TypeScript** - Type checking

### Additional Libraries
- **React Hook Form** - Form handling
- **Zod** - TypeScript-first schema validation
- **Date-fns** - Date utilities
- **Sonner** - Toast notifications
- **Canvas Confetti** - Confetti animations

---

## 📁 Project Structure

```
diu-transport/
├── src/
│   ├── app/
│   │   ├── pages/                 # Public pages
│   │   │   ├── Home.tsx          # Landing page
│   │   │   ├── Routes.tsx        # Route information
│   │   │   ├── Schedule.tsx      # Schedule viewer
│   │   │   ├── LiveTracking.tsx  # Real-time tracking
│   │   │   ├── Contact.tsx       # Contact form
│   │   │   ├── Policy.tsx        # Privacy policy
│   │   │   ├── Drivers.tsx       # Driver information
│   │   │   └── Root.tsx          # Root layout
│   │   ├── admin/                # Admin section
│   │   │   ├── AdminLayout.tsx   # Admin layout wrapper
│   │   │   ├── components/
│   │   │   │   └── AdminSidebar.tsx  # Navigation sidebar
│   │   │   └── pages/
│   │   │       ├── Dashboard.tsx
│   │   │       ├── Buses.tsx
│   │   │       ├── RouteManagement.tsx
│   │   │       ├── Schedules.tsx
│   │   │       ├── Analytics.tsx
│   │   │       ├── Users.tsx
│   │   │       └── Settings.tsx
│   │   ├── components/           # Shared components
│   │   │   ├── Navbar.tsx
│   │   │   ├── Hero.tsx
│   │   │   ├── Features.tsx
│   │   │   ├── HowItWorks.tsx
│   │   │   ├── Stats.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── FloatingParticles.tsx
│   │   │   ├── PageTransition.tsx
│   │   │   ├── ScrollToTop.tsx
│   │   │   └── ui/              # UI component library
│   │   ├── context/             # React Context
│   │   │   └── ThemeContext.tsx
│   │   ├── routes.ts            # Route configuration
│   │   └── App.tsx              # Main App component
│   ├── assets/                  # Static assets
│   ├── styles/                  # Global styles
│   │   ├── index.css
│   │   ├── tailwind.css
│   │   ├── theme.css
│   │   └── fonts.css
│   ├── main.tsx                 # Entry point
│   └── vite-env.d.ts           # Vite environment types
├── index.html                   # HTML template
├── package.json                 # Dependencies
├── vite.config.ts              # Vite configuration
├── tsconfig.json               # TypeScript configuration
├── postcss.config.mjs          # PostCSS configuration
└── README.md                    # This file
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18.x or higher
- **npm** or **yarn** package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd diu-transport
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```
   Or with yarn:
   ```bash
   yarn install
   ```

### Development

Start the development server with hot module replacement:

```bash
npm run dev
```

The application will be available at `http://localhost:5173` (default Vite port).

**Features during development:**
- Hot Module Replacement (HMR) for instant updates
- TypeScript type checking
- Component auto-refresh

### Build

Create a production-ready build:

```bash
npm run build
```

The optimized production files will be generated in the `dist/` directory.

---

## 📚 Features in Detail

### Public Features

#### 🏠 Home Page
- Hero section with key messaging
- Features showcase
- Statistics display
- How it works section
- Call-to-action buttons

#### 🛣️ Route Management
- Browse all available routes
- Route details and stops
- Route mapping integration

#### ⏰ Schedule Viewer
- View bus schedules
- Filter by routes
- Time-based information

#### 📍 Live Tracking
- Real-time bus location tracking
- Map integration
- ETA calculation
- Route visualization

#### 👥 Drivers
- Driver profile information
- Contact details
- Experience and qualifications

#### 💬 Contact
- Contact form for inquiries
- Form validation
- Message submission

### Admin Dashboard

#### 📊 Dashboard
- Key metrics overview
- Real-time statistics
- Quick access to all features
- Performance indicators

#### 🚌 Bus Management
- Add new buses to fleet
- Edit bus information
- Track bus specifications
- Maintenance scheduling

#### 🛣️ Route Management
- Create new routes
- Edit existing routes
- Define route stops
- Manage route assignments

#### ⏰ Schedule Management
- Create schedules
- Manage timings
- Assign buses to schedules
- View schedule conflicts

#### 📈 Analytics
- Transportation analytics
- Usage statistics
- Performance metrics
- Report generation

#### 👥 User Management
- Manage admin users
- Role-based access control
- User permissions

#### ⚙️ Settings
- System configuration
- Admin preferences
- General settings

---

## 🧩 Components

### UI Components Library
The project includes a comprehensive set of reusable UI components built with Radix UI and Tailwind CSS:

- **Layout**: Card, Separator, Breadcrumb
- **Forms**: Input, Select, Checkbox, Radio Group, Switch, Textarea, Form
- **Navigation**: Navigation Menu, Menubar, Dropdown Menu
- **Feedback**: Alert, Alert Dialog, Popover, Tooltip
- **Data Display**: Table, Pagination, Tabs
- **Overlay**: Dialog, Drawer, Sheet
- **Other**: Avatar, Badge, Progress, Slider, Carousel

### Page Components
All page components use the included UI component library for consistency and maintainability.

---

## ⚙️ Configuration

### Vite Configuration
[vite.config.ts](vite.config.ts) contains build and dev server configurations.

### TypeScript Configuration
[tsconfig.json](tsconfig.json) defines TypeScript compiler options.

### Tailwind CSS
[tailwind.css](src/styles/tailwind.css) with Tailwind configuration.

### Theme Context
The application supports theme switching via [ThemeContext.tsx](src/app/context/ThemeContext.tsx). Components can subscribe to theme changes.

---

## 🤝 Contributing

To contribute to this project:

1. Create a feature branch (`git checkout -b feature/AmazingFeature`)
2. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
3. Push to the branch (`git push origin feature/AmazingFeature`)
4. Open a Pull Request

### Code Style
- Follow TypeScript best practices
- Use functional components with hooks
- Keep components modular and reusable
- Add proper TypeScript types

---

## 📝 License

This project is part of the final defense project for DIU Campus Transport System.

---

## 📞 Support

For issues, questions, or suggestions, please contact the development team or open an issue in the repository.

---

## 🔗 Quick Links

- **Vite Documentation**: https://vitejs.dev/
- **React Documentation**: https://react.dev/
- **Tailwind CSS**: https://tailwindcss.com/
- **TypeScript**: https://www.typescriptlang.org/
- **Shadcn/UI**: https://ui.shadcn.com/

---

**Last Updated**: 2026-07-06