# Garment ERP System - PRD

## Original Problem Statement
Build a production-grade Garment ERP system managing the lifecycle of garment production from design creation to order dispatch. Core modules: Design Creation, Raw Material Management, Averages (Consumption per piece), Process Flow Management, Order Management, Production Tracking, Inventory Issue/Receive, Dashboard, Dispatch & Sales.

## Architecture
- **Frontend**: React + Tailwind CSS (JavaScript)
- **Backend**: FastAPI (Python)
- **Database**: MongoDB
- **Auth**: JWT with httpOnly cookies + Role-Based Access Control
- **Design System**: Industrial Textile Control Room aesthetic - Cabinet Grotesk + IBM Plex Sans

## User Personas
1. **Admin** - Full system access
2. **Merchandiser** - Create designs, orders, view dashboard
3. **Production** - Update process entries, production batches
4. **Inventory** - Issue/Receive materials

## Core Requirements
- JWT auth with RBAC (4 roles)
- Design CRUD with components and averages
- Raw Material management with stock tracking
- Order management with auto-calculated material requirements
- Production Kanban board (Dye → Hand → Stitching → Merge)
- Inventory Issue/Receive with stock updates
- Dispatch tracking with progress
- Dashboard with stats and WIP summary

## What's Been Implemented (Apr 2, 2026)
- [x] JWT Auth with cookies + RBAC (admin, merchandiser, production, inventory)
- [x] Admin seeding on startup
- [x] Brute force protection
- [x] 9 pages: Dashboard, Designs, Materials, Process Setup, Orders, Production, Inventory, Dispatch, Login
- [x] Full CRUD for designs, materials, orders, dispatches
- [x] Design components and averages management
- [x] Production Kanban board with 4 process lanes
- [x] Inventory issue/receive with automatic stock updates
- [x] Material requirement auto-calculation (avg_per_piece × order_qty)
- [x] WIP tracking per process
- [x] Industrial design system with sharp corners, dense tables

## Prioritized Backlog
### P0 (Critical)
- All core flows implemented ✅

### P1 (High)
- Image upload for designs (Object Storage integration ready)
- User management page (admin can create/edit users)
- Bulk operations (batch import of materials/designs)

### P2 (Medium)
- Export reports to CSV/PDF
- Advanced filters & date range queries
- Audit log viewer
- Mobile-responsive sidebar refinements
- Real-time notifications for low stock

### Next Tasks
- Add user management page for admin
- Integrate Object Storage for design image uploads
- Add CSV export for orders and materials
- Add date range filters on dashboard
- Production analytics/charts
