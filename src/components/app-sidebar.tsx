
'use client';

import {
  Sidebar,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
} from '@/components/ui/sidebar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuth } from '@/components/auth-provider';
import { Button } from '@/components/ui/button';
import { auth } from '@/lib/firebase';
import {
  LayoutDashboard,
  Users,
  LogOut,
  ShieldCheck,
  User,
  GitMerge,
  LineChart,
  BarChart,
  UserX,
  Network,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function AppSidebar() {
  const { appUser, isAdmin, isManager } = useAuth();
  const pathname = usePathname();

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('');
  };

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6 text-primary"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            <span className="font-semibold text-lg">TeamSync Lite</span>
        </div>
      </SidebarHeader>
      <SidebarMenu className="flex-1 p-4">
        <SidebarMenuItem>
            <Link href="/dashboard" passHref>
            <SidebarMenuButton isActive={pathname.startsWith('/dashboard')} tooltip="Dashboard">
                <LayoutDashboard />
                <span>Dashboard</span>
            </SidebarMenuButton>
            </Link>
        </SidebarMenuItem>
        {isAdmin && (
            <>
            <SidebarMenuItem>
                <Link href="/admin" passHref>
                    <SidebarMenuButton isActive={pathname === '/admin'} tooltip="Admin Dashboard">
                    <ShieldCheck />
                    <span>Admin</span>
                    </SidebarMenuButton>
                </Link>
            </SidebarMenuItem>
            <SidebarMenuItem>
                <Link href="/admin/rejected" passHref>
                    <SidebarMenuButton isActive={pathname.startsWith('/admin/rejected')} tooltip="Rejected Candidates">
                    <UserX />
                    <span>Rejected</span>
                    </SidebarMenuButton>
                </Link>
            </SidebarMenuItem>
             <SidebarMenuItem>
                <Link href="/admin/analytics" passHref>
                    <SidebarMenuButton isActive={pathname.startsWith('/admin/analytics')} tooltip="Company Analytics">
                    <BarChart />
                    <span>Company Analytics</span>
                    </SidebarMenuButton>
                </Link>
            </SidebarMenuItem>
             <SidebarMenuItem>
                <Link href="/admin/role-hierarchy" passHref>
                    <SidebarMenuButton isActive={pathname.startsWith('/admin/role-hierarchy')} tooltip="Role Hierarchy">
                    <Network />
                    <span>Role Hierarchy</span>
                    </SidebarMenuButton>
                </Link>
            </SidebarMenuItem>
            </>
        )}
        <SidebarMenuItem>
            <Link href="/profiles" passHref>
            <SidebarMenuButton isActive={pathname.startsWith('/profiles')} tooltip="Profiles">
                <Users />
                <span>Profiles</span>
            </SidebarMenuButton>
            </Link>
        </SidebarMenuItem>
         <SidebarMenuItem>
            <Link href={`/profile/${appUser?.uid}`} passHref>
            <SidebarMenuButton isActive={pathname === `/profile/${appUser?.uid}`} tooltip="My Profile">
                <User />
                <span>My Profile</span>
            </SidebarMenuButton>
            </Link>
        </SidebarMenuItem>
        <SidebarMenuItem>
            <Link href={`/analytics/${appUser?.uid}`} passHref>
                <SidebarMenuButton isActive={pathname === `/analytics/${appUser?.uid}`} tooltip="My Analytics">
                <LineChart />
                <span>My Analytics</span>
                </SidebarMenuButton>
            </Link>
        </SidebarMenuItem>
         {!isAdmin && (
            <SidebarMenuItem>
                <Link href="/organization" passHref>
                    <SidebarMenuButton isActive={pathname.startsWith('/organization')} tooltip="My Organization">
                    <GitMerge />
                    <span>My Organization</span>
                    </SidebarMenuButton>
                </Link>
            </SidebarMenuItem>
        )}
        {isAdmin && (
            <SidebarMenuItem>
                <Link href="/admin/organization" passHref>
                    <SidebarMenuButton isActive={pathname.startsWith('/admin/organization')} tooltip="Company Chart">
                    <GitMerge />
                    <span>Company Chart</span>
                    </SidebarMenuButton>
                </Link>
            </SidebarMenuItem>
        )}
      </SidebarMenu>
      <SidebarFooter className="p-4 border-t">
        <div className="flex items-center gap-3 mb-4">
          <Avatar>
            <AvatarImage src={appUser?.photoURL ?? ''} />
            <AvatarFallback>{appUser ? getInitials(appUser.name) : '?'}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col overflow-hidden">
            <span className="font-medium truncate">{appUser?.name}</span>
            <span className="text-xs text-muted-foreground truncate">{appUser?.email}</span>
          </div>
        </div>
        <Button variant="destructive" className="w-full justify-start gap-2" onClick={() => auth.signOut()}>
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
