# Voice Journal Analytics

## Overview

This is a voice-enabled journal application that allows users to record journal entries through speech recognition and analyze their mood patterns over time. The application combines modern web technologies to create an intuitive journaling experience with analytics features, including calendar views, mood charts, statistics, and data export capabilities.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Components**: Shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens and CSS variables for theming
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Speech Recognition**: Browser-native Web Speech API with custom TypeScript interfaces

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Design**: RESTful API with organized route handlers
- **Data Storage**: In-memory storage with interface for future database integration
- **Development Setup**: Hot reloading with Vite integration in development mode
- **Build Process**: ESBuild for server bundling, Vite for client bundling

### Database Schema
- **ORM**: Drizzle ORM configured for PostgreSQL
- **Schema**: Single `journal_entries` table with:
  - UUID primary key
  - Text content for journal entries
  - Integer mood rating (1-10)
  - Timestamp for entry creation
  - Optional keywords array for categorization

### Core Features
- **Voice Recording**: Speech-to-text functionality with interim and final results
- **Mood Tracking**: 10-point mood scale with emoji representations
- **Calendar View**: Monthly calendar with entry indicators and mood visualization
- **Analytics**: Mood charts, statistics, and trend analysis
- **Filtering**: Search by mood, keywords, and date ranges
- **Export Functionality**: Data export capabilities for journal entries

### Component Architecture
- **Modular Design**: Reusable UI components following single responsibility principle
- **Custom Components**: Calendar view, mood charts, voice recorder, and filtering systems
- **Responsive Design**: Mobile-first approach with Tailwind responsive utilities

## External Dependencies

### Core Libraries
- **@tanstack/react-query**: Server state management and caching
- **drizzle-orm**: Type-safe database ORM for PostgreSQL
- **@neondatabase/serverless**: Serverless PostgreSQL driver
- **wouter**: Lightweight routing library
- **zod**: Runtime type validation and schema definition

### UI and Styling
- **@radix-ui/react-***: Accessible UI component primitives
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Component variant management
- **clsx**: Conditional className utility

### Development Tools
- **vite**: Fast build tool and development server
- **typescript**: Type safety and developer experience
- **esbuild**: Fast JavaScript bundler for server code
- **drizzle-kit**: Database migration and schema management

### Speech Recognition
- **Browser APIs**: Web Speech API for voice-to-text functionality
- **Custom Interfaces**: TypeScript definitions for speech recognition events

### Additional Features
- **date-fns**: Date manipulation and formatting
- **lucide-react**: Icon library for UI elements
- **react-hook-form**: Form state management
- **@hookform/resolvers**: Form validation resolvers