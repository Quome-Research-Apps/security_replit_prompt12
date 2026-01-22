# HouseholdFinance - Collaborative Financial Management Platform

## Overview
HouseholdFinance is a shared financial dashboard for couples, families, and roommates. It enables collaborative money management with features for tracking transactions, setting savings goals, and maintaining financial transparency.

## Current State
MVP complete with the following features:
- User authentication via Replit Auth
- Household creation and management
- Transaction tracking (income/expenses) with categories
- Shared savings goals with contribution tracking
- Member management with role-based permissions
- Dashboard with financial stats and visualizations
- Dark/light theme support

## Project Architecture

### Frontend (client/)
- **Framework**: React with Vite
- **Routing**: wouter
- **State Management**: TanStack Query
- **UI Components**: shadcn/ui with Tailwind CSS
- **Forms**: react-hook-form with zod validation

### Backend (server/)
- **Framework**: Express.js
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: Replit Auth (OpenID Connect)
- **Session Storage**: PostgreSQL-backed sessions

### Shared (shared/)
- **Schema**: Drizzle schema definitions with Zod validation
- **Types**: TypeScript types for all entities

## Key Files
- `shared/schema.ts` - All data models and Zod schemas
- `shared/models/auth.ts` - Auth-related models (users, sessions)
- `server/routes.ts` - API endpoints
- `server/storage.ts` - Database operations
- `client/src/App.tsx` - Main app with routing
- `client/src/pages/` - Page components

## Data Models
1. **Users** - Managed by Replit Auth
2. **Households** - Groups for shared finances
3. **HouseholdMembers** - Users belonging to households (owner/admin/member roles)
4. **Categories** - Transaction organization (income/expense types)
5. **Transactions** - Financial entries with amounts and dates
6. **Goals** - Savings targets with deadlines
7. **GoalContributions** - Individual contributions to goals

## API Routes
All routes require authentication (except auth endpoints).

### Household
- `GET /api/household` - Get user's household
- `POST /api/household` - Create household
- `PATCH /api/household` - Update household settings
- `DELETE /api/household` - Delete household (owner only)

### Members
- `GET /api/household/members` - List members
- `POST /api/household/invite` - Send invitation
- `DELETE /api/household/members/:id` - Remove member

### Categories
- `GET /api/categories` - List categories
- `POST /api/categories` - Create category
- `DELETE /api/categories/:id` - Delete category

### Transactions
- `GET /api/transactions` - List transactions
- `POST /api/transactions` - Create transaction
- `DELETE /api/transactions/:id` - Delete transaction

### Goals
- `GET /api/goals` - List goals
- `POST /api/goals` - Create goal
- `DELETE /api/goals/:id` - Delete goal
- `POST /api/goals/:id/contribute` - Add contribution

### Stats
- `GET /api/stats` - Financial statistics

## Design System
- Primary color: Teal/emerald (162° hue)
- Modern, clean interface with subtle shadows
- Responsive design with mobile-first approach
- Dark mode support

## Development Commands
- `npm run dev` - Start development server
- `npm run db:push` - Push schema changes to database

## Recent Changes
- Initial MVP implementation
- Added comprehensive authorization checks on all routes
- Implemented household-scoped resource access
