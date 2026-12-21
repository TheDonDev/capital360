import { Link } from '@inertiajs/react';
import {
    Activity,
    BarChart3,
    LayoutDashboard,
    Radio,
    Settings2,
    Users,
    Video,
    WandSparkles,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import { useCurrentUrl } from '@/hooks/use-current-url';
import type { NavItem } from '@/types';

const mainNavItems: NavItem[] = [
    {
        title: 'Overview',
        href: dashboard(),
        icon: LayoutDashboard,
    },
    {
        title: 'Content Studio',
        href: '/content-studio',
        icon: WandSparkles,
    },
    {
        title: 'Media Library',
        href: '/media-library',
        icon: Video,
    },
    {
        title: 'Capital Pulse',
        href: '/capital-pulse',
        icon: Radio,
    },
    {
        title: 'Audience Intelligence',
        href: '/intelligence',
        icon: Activity,
    },
    {
        title: 'Analytics',
        href: '/analytics',
        icon: BarChart3,
    },
    {
        title: 'Team & Permissions',
        href: '/team',
        icon: Users,
    },
];

export function AppSidebar() {
    const { isCurrentUrl, isCurrentOrParentUrl } = useCurrentUrl();

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader className="border-b border-sidebar-border px-3 py-4">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent className="px-2 py-4">
                <div className="px-3 pb-3 text-[10px] font-semibold tracking-[0.18em] text-sidebar-foreground/45 uppercase">
                    Workspace
                </div>

                <div className="space-y-1">
                    {mainNavItems.map((item) => {
                        const Icon = item.icon!;

                        return (
                            <SidebarMenu key={item.title}>
                                <SidebarMenuItem>
                                    <SidebarMenuButton
                                        asChild
                                        isActive={
                                            item.href === '/content-studio'
                                                ? isCurrentOrParentUrl(
                                                      item.href,
                                                  )
                                                : isCurrentUrl(item.href)
                                        }
                                        tooltip={item.title}
                                        className="h-10 rounded-lg px-3"
                                    >
                                        <Link href={item.href}>
                                            <Icon className="size-4" />
                                            <span>{item.title}</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            </SidebarMenu>
                        );
                    })}
                </div>

                <div className="mt-auto rounded-xl border border-sidebar-border bg-sidebar-accent/50 p-3">
                    <div className="flex items-center gap-2">
                        <Radio className="size-4 text-sidebar-primary" />
                        <span className="text-xs font-semibold">
                            Capital360
                        </span>
                    </div>
                    <p className="mt-2 text-[11px] leading-relaxed text-sidebar-foreground/60">
                        One platform. Connected media operations.
                    </p>
                    <div className="mt-3 flex items-center gap-2">
                        <span className="size-2 rounded-full bg-sidebar-primary" />
                        <span className="text-[10px] text-sidebar-foreground/60">
                            Development environment
                        </span>
                    </div>
                </div>
            </SidebarContent>

            <SidebarFooter className="border-t border-sidebar-border p-3">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton asChild tooltip="Settings">
                            <Link href="/settings/profile">
                                <Settings2 className="size-4" />
                                <span>Settings</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
