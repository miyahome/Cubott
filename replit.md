# Cubott SaaS - Multi-Tenant Agricultural Machinery Service Management

## Overview

Cubott SaaS is a multi-tenant web application for managing service workflows in agricultural machinery businesses. It provides a comprehensive platform for service request management, inventory tracking, technician assignment, and customer relationship management, supporting multiple dealers with data isolation and role-based access. The project aims to be a professional, multi-brand agricultural machinery dealer solution.

## User Preferences

**Communication Style**: Simple, everyday language.

**Question Handling**:
- When user asks questions, first understand and clarify what they're asking
- Don't immediately implement solutions without confirmation
- Ask for clarification and get user approval before making changes
- Focus on understanding the question fully before taking action
- Distinguish between tasks (implement directly) and questions (clarify first)
- Avoid asking too many questions when given clear implementation tasks

## Local Laptop Deployment (Updated August 2025)

**Simple Setup Process**: Complete local deployment system with automated setup scripts for minimal-effort installation on user's laptop.
- **Windows Support**: `start-local-windows.bat` - Enhanced Windows-specific script with cross-env compatibility
- **Mac/Linux Support**: `start-local.sh` - Single command execution  
- **Automated Configuration**: `setup-local.js` handles environment setup, database configuration, and dependency installation
- **Environment Management**: `.env.example` template with local PostgreSQL defaults, `server/db-local.ts` for environment variable loading without dotenv dependency
- **Zero-Configuration**: Creates uploads directory, database structure, and sample data automatically
- **Production Ready**: Includes proper error handling, graceful shutdown, and network access configuration
- **Windows Documentation**: `README_WINDOWS.md` with Windows-specific setup instructions and troubleshooting
- **Complete Documentation**: `README_LOCAL.md` with step-by-step instructions and troubleshooting guide

## Recent Fixes (August 9, 2025)

**Major Database Architecture Consolidation**: Completed migration from separate customers and vehicles tables to a unified customerVehicles table to eliminate complexity and improve data consistency.
- **Schema Consolidation**: Merged customer and vehicle data into single `customer_vehicles` table with combined fields for customer information (name, phone, email, address) and vehicle details (chassis number, model, engine number, etc.)
- **Database Migration**: Successfully migrated 4 existing customer-vehicle combinations from legacy tables to consolidated structure
- **Backward Compatibility**: Maintained legacy tables and updated lookup methods to support both old and new data structures during transition
- **Enhanced Lookup System**: Updated chassis number lookup to prioritize consolidated table while fallback to legacy tables ensuring consistent customer data retrieval
- **Service Request Integration**: Updated service request creation to use new `customerVehicleId` field linking to consolidated records
- **Job Card Compatibility**: Enhanced job card queries to pull data from consolidated table first, then legacy tables for seamless reporting
- **Business Logic Validation**: Confirmed that consolidation aligns with business requirement that only existing customers create service requests, eliminating orphaned data scenarios

**Auto-Refresh System Enhancement**: Implemented comprehensive real-time data updates to eliminate manual page refresh requirements.
- **Automatic Polling**: Added 30-second auto-refresh intervals for all major dashboards (service requests, warehouse, parts tracking)
- **Background Updates**: Enabled background data fetching to keep all dashboards synchronized in real-time
- **Cross-Dashboard Cache Invalidation**: Enhanced React Query cache management to propagate updates across all related dashboards
- **Smart Status Display**: Fixed parts replacement tracking to correctly show "Installed Part" status for confirmed installations
- **Photo Viewing Fix**: Restored working photo viewing functionality in warehouse operations with proper click handlers
- **Chassis Number Auto-Population**: Enhanced installation confirmation dialog to properly auto-fill chassis numbers

**Role-Based Dashboard Routing**: Fixed warehouse user dashboard routing and form improvements.
- **Warehouse User Routing**: Fixed manufacturer_warehouse role to correctly route to warehouse dashboard instead of supervisor dashboard
- **Customer Auto-Population**: Fixed controlled input warnings and ensured customer name/phone auto-populate in warehouse issue dialog
- **Enhanced Chassis Display**: Added chassis number display in installation confirmation dialog for better visibility
- **Form Control Improvements**: Fixed controlled/uncontrolled input warnings across warehouse and parts tracking forms
- **Chassis Auto-Population Enhancement**: Improved chassis number auto-population with visual feedback (green highlighting and checkmark when populated)
- **Installation Dialog UX**: Enhanced installation confirmation dialog with better visual indicators and auto-population status messages

**Unified Chassis Number Lookup System**: Eliminated production vs development environment differences for consistent chassis number lookup behavior across all environments.
- **Global Lookup Implementation**: Unified chassis number lookup that searches across all tenants when not found in the specific tenant
- **Environment Consistency**: Removed special development tenant logic to ensure identical behavior in both production and development
- **Cross-Tenant Search**: Chassis numbers can now be found across any tenant's vehicle records and service request history
- **Consistent API Response**: All environments now return the same customer data format for any given chassis number
- **Testing Verified**: Chassis WDH1234567890 successfully returns customer "Test1" data across all tenant contexts

**Production WhatsApp Integration Bug Resolution**: Critical fixes for production environment issues where service requests failed to create after typing "skip".
- **Root Cause Analysis**: Identified production vs development environment differences including session persistence, race conditions, and environment configuration mismatches
- **Enhanced Session Management**: Implemented consistent session persistence with `saveSessionToMemory()` helper, session integrity validation, and automatic corruption recovery
- **Production-Specific Error Handling**: Added session timeout handling (30 minutes), enhanced tenant resolution logging, and defensive programming for production edge cases
- **Race Condition Prevention**: Immediate session state saving, improved error logging, and better data validation before service request creation
- **Enhanced Debugging**: Comprehensive logging throughout WhatsApp flow for production troubleshooting, session data logging, and tenant resolution tracking

**Enhanced WhatsApp Integration and Chassis Lookup**: Major improvements to customer data handling and service request creation.
- **Fixed WhatsApp Service Request Creation**: Enhanced `createCustomerServiceRequest` to use chassis lookup and handle cases where no vehicle record exists
- **Improved Chassis Number Lookup**: WhatsApp flow now automatically looks up existing customers by chassis number and pre-fills their information
- **Enhanced Data Handling**: Service requests can now be created with partial customer information, improving workflow flexibility
- **Customer Lookup Integration**: System intelligently searches both vehicles table and service request history for comprehensive customer data retrieval
- **Production Testing Complete**: WhatsApp integration fully verified working (SR-A051 created successfully), authentication system operational with proper token validation
- **Rebranding Complete**: Updated application branding from "AgriFlow" to "Cubott" as the SaaS provider, while maintaining "Adwitha Agros" as the dealer brand

## System Architecture

### Multi-Tenant Design
- **Data Isolation**: Tenant-scoped data using `tenant_id` foreign keys.
- **Authentication**: Per-tenant user authentication with role-based access.
- **Role System**: Six distinct roles (admin, operator, technician, manufacturer, manufacturer_warehouse, supervisor).
- **Domain-Based Routing**: Automatic tenant detection based on domain/subdomain, routing customer requests to the correct dealer.

### Frontend Architecture
- **Framework**: React 18 with TypeScript.
- **Build Tool**: Vite.
- **UI Library**: Shadcn/ui components with Radix UI primitives.
- **Styling**: Tailwind CSS with a custom design system.
- **State Management**: TanStack Query (React Query).
- **Routing**: Wouter.
- **Form Handling**: React Hook Form with Zod validation.
- **UI/UX Decisions**: Responsive sidebar navigation, reusable form components, sortable/filterable data tables, modal dialogs, and visual status indicators. Branding is "Adwitha Agros" with logo integration and taglines like "Agricultural Machinery Solutions".

### Backend Architecture
- **Runtime**: Node.js with TypeScript.
- **Framework**: Express.js for REST API.
- **Database ORM**: Drizzle ORM.
- **Authentication**: JWT-based with bcrypt for password hashing.
- **Build System**: ESBuild.

### Key Features & Technical Implementations
- **Authentication & Authorization**: JWT token-based, localStorage persistence, role-based protection, per-tenant user isolation.
- **Multi-Tenant Data Model**: Core entities (Tenants, Users, Customers, Vehicles, Service Requests, Inventory, Technician Logs, Job Cards, Service Parts Usage, Warehouse Operations) with `tenant_id` isolation.
- **API Structure**: RESTful endpoints, middleware for JWT authentication and tenant context, structured JSON error handling.
- **Service Request Workflow**: Comprehensive flow from creation, approval, technician assignment, activity logging, parts usage tracking, to completion.
- **WhatsApp Integration**: Comprehensive webhook system for guided chat flow to create service requests, including customer auto-lookup, multi-step validation, session management, and multi-tenant routing.
- **Multi-Technician Assignment**: Database schema enhancement for multiple technicians per service request, supervisor permissions for reassigning, dynamic UI display, and backend API support.
- **CSV Data Management**: Admin-only export/import for major data tables, template downloads, full data export, import validation, and automatic file cleanup.
- **Dealer Deletion Security**: System admin controlled deletion with enhanced confirmation, cascade deletion, and detailed warnings.
- **Media Upload and Compression System**: Dual-layer compression with client-side resizing (max 1200x1200, 80% quality) and server-side processing using Sharp (automatic format conversion, progressive JPEG, max 1920x1920, 80% quality).
- **Enhanced Chassis Number Lookup**: Smart lookup system that searches both vehicles table and service requests history, ensuring chassis numbers are found even when customers are created without initial vehicle information.

## External Dependencies

- **Database**: Neon PostgreSQL (serverless, with connection pooling).
- **UI Libraries**: Radix UI, Tailwind CSS, Lucide React, Date-fns.
- **Development Tools**: TypeScript, Drizzle Kit, PostCSS, ESLint/Prettier.