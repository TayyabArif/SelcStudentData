# Overview

This is a full-stack web application for querying student correspondence data. The system allows users to search for student records by student number and displays associated correspondence information including documents and files. Built with React frontend, Express backend, and PostgreSQL database using modern web technologies.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: Shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design system and CSS variables
- **State Management**: TanStack Query (React Query) for server state management
- **Form Handling**: React Hook Form with Zod validation
- **Routing**: Wouter for lightweight client-side routing
- **Design**: Responsive design with mobile-first approach using breakpoints

## Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Pattern**: RESTful API with JSON responses
- **Validation**: Zod schemas for request/response validation
- **Error Handling**: Centralized error middleware with proper HTTP status codes
- **Development**: Hot reload with tsx for development workflow
- **Build**: ESBuild for production bundling

## Data Layer
- **Database**: MySQL hosted on remote server (67.211.220.106)
- **Connection**: Direct MySQL connection using mysql2 driver
- **Database Name**: mysis
- **Data Storage**: Live connection to production MySQL database
- **Schema Design**: Normalized tables for student applications, correspondence, and file attachments
- **Query Implementation**: Exact SQL query as specified by user with JOIN operations

## Key Features
- **Student Query Interface**: Form-based search by 7-digit student number
- **Correspondence Display**: Tabular view of student correspondence with file attachments
- **File Management**: Support for various document types (PDF, DOCX, XLSX)
- **Error Handling**: Comprehensive error states and user feedback
- **Responsive Design**: Mobile and desktop optimized interface

## Development Workflow
- **Type Safety**: Full TypeScript coverage across frontend, backend, and shared schemas
- **Code Sharing**: Shared schema definitions between client and server
- **Development Server**: Integrated Vite development server with Express backend
- **Asset Management**: Static file serving and asset optimization

## External Dependencies

### Database
- **MySQL Database**: Remote MySQL server hosting student correspondence data
- **MySQL2**: Direct MySQL connection driver
- **Connection**: Configured to connect to 67.211.220.106:3306/mysis

### UI Components
- **Radix UI**: Headless component primitives for accessibility
- **Shadcn/ui**: Pre-built component library with consistent design
- **Lucide React**: Icon library for UI elements
- **Tailwind CSS**: Utility-first CSS framework

### Development Tools
- **Vite**: Frontend build tool and development server
- **TypeScript**: Static type checking
- **ESBuild**: Fast JavaScript bundler for production
- **PostCSS**: CSS processing with Tailwind integration

### Frontend Libraries
- **TanStack Query**: Server state management and caching
- **React Hook Form**: Form state management and validation
- **Zod**: Runtime type validation and schema definition
- **Wouter**: Lightweight routing solution
- **Date-fns**: Date manipulation and formatting

### Backend Libraries
- **Express.js**: Web application framework
- **CORS**: Cross-origin resource sharing middleware
- **Body Parser**: Request body parsing middleware