import { Head, usePage, router } from '@inertiajs/react';
import { ShieldCheck, ShieldAlert, User as UserIcon } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { update as updateTeamRoute } from '@/routes/team';
import { cn } from '@/lib/utils';

type Role = {
    id: number;
    name: string;
    slug: string;
    description: string | null;
};

type UserItem = {
    id: number;
    name: string;
    email: string;
    email_verified_at: string | null;
    roles: Role[];
};

type PageProps = {
    users: UserItem[];
    roles: Role[];
};

const ROLE_BADGE_VARIANTS: Record<string, string> = {
    creator: 'bg-primary/10 text-primary border-transparent',
    editor: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 border-transparent',
    approver:
        'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400 border-transparent',
    administrator: 'bg-red-900 text-white border-transparent',
};

function roleBadge(slug: string) {
    return (
        <Badge
            className={cn(
                'border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
                ROLE_BADGE_VARIANTS[slug] ?? ROLE_BADGE_VARIANTS.creator,
            )}
        >
            {slug.charAt(0).toUpperCase() + slug.slice(1)}
        </Badge>
    );
}

function isLastAdmin(user: UserItem): boolean {
    const adminCount = usersPageProps.reduce((count, u) => {
        if (u.roles.some((r) => r.slug === 'administrator')) {
            return count + 1;
        }
        return count;
    }, 0);

    const userIsAdmin = user.roles.some((r) => r.slug === 'administrator');

    return userIsAdmin && adminCount <= 1;
}

let usersPageProps: UserItem[] = [];

export default function TeamIndex() {
    const page = usePage<PageProps>();
    const { users, roles } = page.props;

    usersPageProps = users;

    const authUser = page.props.auth?.user as
        | {
              id: number;
              name: string;
              email: string;
              roles?: { slug: string }[];
          }
        | undefined;

    const isAdmin =
        authUser !== undefined &&
        authUser.roles?.some((r) => r.slug === 'administrator');

    const [savingUserId, setSavingUserId] = useState<number | null>(null);
    const [selectedRoles, setSelectedRoles] = useState<
        Record<string, string[]>
    >({});

    const toggleRole = (userId: number, slug: string) => {
        setSelectedRoles((prev) => {
            const current = prev[userId] ?? [];
            const next = current.includes(slug)
                ? current.filter((s) => s !== slug)
                : [...current, slug];
            return { ...prev, [userId]: next };
        });
    };

    const isRoleSelected = (userId: number, slug: string) =>
        (selectedRoles[userId] ?? []).includes(slug);

    const isRoleAssigned = (userId: number, slug: string) =>
        users
            .find((u) => u.id === userId)
            ?.roles.some((r) => r.slug === slug) ?? false;

    const handleSave = async (userId: number) => {
        setSavingUserId(userId);

        try {
            router.patch(
                updateTeamRoute.url({ user: userId }),
                {
                    roles: selectedRoles[userId] ?? [],
                },
                {
                    preserveScroll: true,
                    onSuccess: () => {
                        setSelectedRoles((prev) => {
                            const next = { ...prev };
                            delete next[userId];
                            return next;
                        });
                    },
                    onError: () => {
                        setSavingUserId(null);
                    },
                },
            );
        } catch {
            setSavingUserId(null);
        }
    };

    const isCurrentUser = (userId: number) =>
        authUser !== undefined && authUser.id === userId;

    return (
        <>
            <Head title="Team & Permissions - Capital360" />

            <div className="min-h-screen bg-background">
                <section className="mx-auto max-w-5xl p-4 sm:p-6 lg:p-8">
                    <div className="mb-6 flex flex-col gap-2 gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <div className="flex items-center gap-2 text-xs font-medium tracking-[0.15em] text-sidebar-primary uppercase">
                                <ShieldCheck className="size-4" />
                                Team Management
                            </div>

                            <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
                                Team & Permissions
                            </h1>

                            <p className="mt-2 text-sm text-muted-foreground">
                                Manage user access and role assignments across
                                Capital360.
                            </p>
                        </div>

                        {!isAdmin && (
                            <div className="flex items-center gap-2 rounded-lg border border-border bg-transparent px-4 py-2.5 text-sm font-semibold text-muted-foreground transition hover:bg-muted">
                                <ShieldAlert className="size-4" />
                                Administrator access required
                            </div>
                        )}
                    </div>

                    {!isAdmin && (
                        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
                            <p className="text-sm text-muted-foreground">
                                You do not have permission to manage team roles.
                                Only Administrators can assign or revoke roles.
                            </p>
                        </div>
                    )}

                    {isAdmin && (
                        <>
                            <div className="rounded-xl border border-border bg-card shadow-sm">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b border-border/60 bg-muted/50 text-left text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                                            <th className="p-4">Name</th>
                                            <th className="p-4">Email</th>
                                            <th className="p-4">Roles</th>
                                            <th className="p-4">Verified</th>
                                            <th className="p-4 text-right">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-border/60">
                                        {users.map((user) => {
                                            const userIsAdmin = user.roles.some(
                                                (r) =>
                                                    r.slug === 'administrator',
                                            );
                                            const isLastAdminUser =
                                                isLastAdmin(user);
                                            const canEdit =
                                                !isCurrentUser(user.id) ||
                                                user.roles.length > 1 ||
                                                !userIsAdmin;

                                            return (
                                                <tr
                                                    key={user.id}
                                                    className="transition hover:bg-muted/30"
                                                >
                                                    <td className="p-4">
                                                        <div className="flex items-center gap-3">
                                                            <UserIcon className="size-5 text-muted-foreground" />
                                                            <div>
                                                                <p className="text-sm font-medium">
                                                                    {user.name}
                                                                </p>
                                                                <p className="text-[11px] text-muted-foreground">
                                                                    ID:{' '}
                                                                    {user.id}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="p-4">
                                                        <p className="text-sm break-all text-muted-foreground">
                                                            {user.email}
                                                        </p>
                                                    </td>
                                                    <td className="p-4">
                                                        <div className="flex flex-wrap gap-1.5">
                                                            {user.roles.map(
                                                                (role) =>
                                                                    roleBadge(
                                                                        role.slug,
                                                                    ),
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="p-4">
                                                        <span
                                                            className={cn(
                                                                'text-xs font-medium',
                                                                user.email_verified_at
                                                                    ? 'text-emerald-600 dark:text-emerald-400'
                                                                    : 'text-muted-foreground',
                                                            )}
                                                        >
                                                            {user.email_verified_at
                                                                ? 'Verified'
                                                                : 'Unverified'}
                                                        </span>
                                                    </td>
                                                    <td className="p-4 text-right">
                                                        {isAdmin && canEdit ? (
                                                            <div className="flex items-center gap-2">
                                                                {roles.map(
                                                                    (role) => {
                                                                        const isAssigned =
                                                                            isRoleAssigned(
                                                                                user.id,
                                                                                role.slug,
                                                                            );
                                                                        const isSel =
                                                                            isRoleSelected(
                                                                                user.id,
                                                                                role.slug,
                                                                            );
                                                                        const isLastAdminRemoval =
                                                                            isLastAdminUser &&
                                                                            role.slug ===
                                                                                'administrator' &&
                                                                            !isSel;

                                                                        return (
                                                                            <button
                                                                                key={
                                                                                    role.slug
                                                                                }
                                                                                type="button"
                                                                                onClick={() =>
                                                                                    toggleRole(
                                                                                        user.id,
                                                                                        role.slug,
                                                                                    )
                                                                                }
                                                                                disabled={
                                                                                    savingUserId ===
                                                                                        user.id ||
                                                                                    isLastAdminRemoval
                                                                                }
                                                                                className={cn(
                                                                                    'flex size-8 items-center justify-center rounded-md border text-xs transition',
                                                                                    isSel ||
                                                                                        isAssigned
                                                                                        ? 'border-transparent bg-sidebar-primary text-sidebar-primary-foreground'
                                                                                        : 'border-border bg-transparent text-muted-foreground hover:bg-muted',
                                                                                )}
                                                                            >
                                                                                {role.slug.charAt(
                                                                                    0,
                                                                                )}
                                                                            </button>
                                                                        );
                                                                    },
                                                                )}
                                                            </div>
                                                        ) : (
                                                            <span className="text-xs text-muted-foreground italic">
                                                                No changes
                                                            </span>
                                                        )}
                                                        {isAdmin && canEdit && (
                                                            <Button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleSave(
                                                                        user.id,
                                                                    )
                                                                }
                                                                disabled={
                                                                    savingUserId ===
                                                                    user.id
                                                                }
                                                                size="sm"
                                                                className="mt-2 w-full"
                                                            >
                                                                {savingUserId ===
                                                                user.id
                                                                    ? 'Saving…'
                                                                    : 'Save Roles'}
                                                            </Button>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>

                            <div className="mt-6 rounded-xl border border-border bg-card p-6 shadow-sm">
                                <p className="mb-4 text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                                    Available Roles
                                </p>
                                <div className="grid gap-2 sm:grid-cols-4">
                                    {roles.map((role) => (
                                        <div
                                            key={role.slug}
                                            className="rounded-lg border border-border p-3 text-left"
                                        >
                                            <p className="text-sm font-medium">
                                                {role.name}
                                            </p>
                                            <p className="mt-1 text-[11px] text-muted-foreground">
                                                {role.slug}
                                            </p>
                                            {role.description && (
                                                <p className="mt-1 text-[11px] text-muted-foreground italic">
                                                    {role.description}
                                                </p>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </>
                    )}
                </section>
            </div>
        </>
    );
}
