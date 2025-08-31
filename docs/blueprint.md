# **App Name**: TeamSync Lite

## Core Features:

- User Authentication: Secure user sign-up and login with Firebase authentication; sets new users to a 'pending' status.
- Admin Approval Queue: Admin dashboard to view and approve pending users; UI displays manager options based on role hierarchy.
- Manager Assignment: Allows admin to assign a manager to each new user, selected from a dropdown list of existing users with higher role ranks. Uses tool to recommend optimal manager candidate based on team structure
- User Dashboard: Displays immediate team members ('My Manager', 'My Team', 'My Co-workers') and assigned tasks.
- Task Management: Allows users to mark assigned tasks as complete and managers to assign tasks to their team members.
- Personal Tasks: Users can create and manage personal tasks for themselves, separate from assigned tasks.
- User Profiles: Global /profiles page displays profiles of all active employees to any logged-in user.

## Style Guidelines:

- Primary color: HSL(210, 70%, 50%) / RGB(25, 135, 255) - A vibrant blue to convey trust and stability.
- Background color: HSL(210, 20%, 95%) / RGB(245, 249, 255) - A light, desaturated blue for a clean, professional backdrop.
- Accent color: HSL(180, 60%, 40%) / RGB(25, 170, 170) - A contrasting teal to highlight key actions and elements.
- Body and headline font: 'Inter' (sans-serif) for a modern, neutral, and readable text.
- Use simple, line-based icons from a consistent set (e.g., Font Awesome or Remix Icon) to represent tasks, users, and actions.
- Utilize a clean, grid-based layout with ample white space to ensure readability and a professional appearance. The layout should be responsive and adapt to different screen sizes.
- Incorporate subtle animations and transitions to enhance user experience (e.g., task completion animations or loading spinners).