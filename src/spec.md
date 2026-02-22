# Redeem Code Website

## Current State

This is a new Caffeine project with:
- Basic React + TypeScript frontend structure
- Internet Identity authentication hooks already available
- Shadcn UI components pre-installed
- No backend implementation yet
- No App.tsx or main application logic

## Requested Changes (Diff)

### Add

**Backend (Motoko):**
- User management system with Internet Identity integration
- Role-based access control (Admin vs Regular User)
- Redeem code CRUD operations (Create, Read, Update, Delete)
- Redeem code redemption logic (one-time use validation)
- User redemption history tracking
- Admin privilege checking

**Frontend:**
- App.tsx with routing and authentication flow
- Login page with Internet Identity "Sign In" button
- User dashboard with:
  - Redeem code input interface
  - Redemption status messages (success/error)
  - User profile display (name/principal)
  - Redemption history
- Admin panel with:
  - Code management table (add, edit, delete codes)
  - Code status tracking (used/unused)
  - User activity overview
- Role-based route protection
- Modern gaming-style theme with light blue accents
- Mobile-responsive layouts

### Modify

- None (new project)

### Remove

- None

## Implementation Plan

1. **Select Caffeine Components:**
   - Authorization component for role-based access control

2. **Backend Generation:**
   - User profile storage and retrieval
   - Admin role assignment (first registered user becomes admin, or specific principals)
   - Redeem code entity with fields: code (text), isUsed (boolean), usedBy (optional principal), usedAt (optional timestamp)
   - Functions:
     - getUserProfile: Get current user info
     - isAdmin: Check if current caller is admin
     - addRedeemCode: Admin-only function to create codes
     - getAllCodes: Admin-only function to list all codes with status
     - updateRedeemCode: Admin-only function to edit codes
     - deleteRedeemCode: Admin-only function to remove codes
     - redeemCode: User function to redeem a code (validates uniqueness)
     - getMyRedemptions: User function to see their redemption history

3. **Frontend Implementation:**
   - Create App.tsx with React Router for navigation
   - Login page: Internet Identity button, redirect after auth
   - User dashboard:
     - Header with user name/principal and logout
     - Centered card with redeem input and button
     - Toast notifications for success (green) / error (red)
     - History section showing past redemptions
   - Admin panel:
     - Protected route (check isAdmin on mount)
     - Data table with columns: Code, Status (Used/Unused), Used By, Actions
     - Add code dialog/form
     - Edit/Delete actions per row
     - Navigation between admin and user views
   - Styling: Gaming-themed with light blue primary color, dark backgrounds, glowing effects, responsive design

4. **Validation & Testing:**
   - TypeScript typecheck
   - Build validation
   - Lint check

## UX Notes

- Users land on login page if not authenticated
- After login, regular users see redeem dashboard; admins see admin panel (or a toggle to switch)
- Redemption feedback is immediate with clear success/error messages
- Admin panel is intuitive with inline editing and confirmation dialogs for destructive actions
- The design should feel modern and gaming-inspired with smooth animations and high contrast
- Mobile users get a simplified, touch-friendly interface
