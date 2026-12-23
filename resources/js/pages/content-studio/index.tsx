import { Head, Link, usePage, router } from '@inertiajs/react';
import {
    Calendar,
    FileText,
    LayoutList,
    Mic,
    MoreHorizontal,
    ShieldCheck,
    Users,
    Video,
} from 'lucide-react';
import { useMemo, useState } from 'react';

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    create as createContentStudio,
    destroy as destroyContentStudio,
    edit as editContentStudio,
    index as indexContentStudio,
    show as showContentStudio,
    update as updateContentStudio,
} from '@/routes/content-studio';
import { cn } from '@/lib/utils';

type ContentItem = {
    id: number;
    title: string;
    content_type: string;
    programme: string | null;
    summary: string | null;
    body: string | null;
    status: string;
    priority: string;
    scheduled_at: string | null;
    created_by: number | null;
    created_at: string;
    updated_at: string;
    creator: { id: number; name: string; email: string } | null;
};

type PageProps = {
    content: {
        data: ContentItem[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        from: number | null;
        to: number | null;
    };
    statistics: {
        total: number;
        drafts: number;
        inProduction: number;
        underReview: number;
        approved: number;
        published: number;
    };
    search: string;
    content_type: string;
    status: string;
    priority: string;
    programme: string;
    date_from: string;
    date_to: string;
};

const CONTENT_TYPE_LABELS: Record<string, string> = {
    radio_segment: 'Radio Segment',
    interview: 'Interview',
    news_article: 'News Article',
    podcast: 'Podcast',
    social_media: 'Social Media',
    campaign: 'Campaign',
    event_coverage: 'Event Coverage',
};

const STATUS_LABELS: Record<string, string> = {
    draft: 'Draft',
    in_production: 'In Production',
    in_review: 'Under Review',
    published: 'Published',
};

const PRIORITY_LABELS: Record<string, string> = {
    low: 'Low',
    normal: 'Normal',
    high: 'High',
    urgent: 'Urgent',
};

function statusBadge(status: string) {
    const classes: Record<string, string> = {
        draft: 'bg-muted text-muted-foreground border-transparent',
        in_production: 'bg-primary/10 text-primary border-transparent',
        in_review:
            'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 border-transparent',
        published:
            'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400 border-transparent',
    };

    const label = STATUS_LABELS[status as keyof typeof STATUS_LABELS] ?? status;

    return (
        <span
            className={cn(
                'inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
                classes[status] ?? classes.draft,
            )}
        >
            {label}
        </span>
    );
}

function priorityBadge(priority: string) {
    const classes: Record<string, string> = {
        low: 'bg-muted text-muted-foreground border-transparent',
        normal: 'bg-primary/10 text-primary border-transparent',
        high: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 border-transparent',
        urgent: 'bg-destructive text-destructive-foreground border-transparent',
    };

    const label =
        PRIORITY_LABELS[priority as keyof typeof PRIORITY_LABELS] ?? priority;

    return (
        <span
            className={cn(
                'inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
                classes[priority] ?? classes.normal,
            )}
        >
            {label}
        </span>
    );
}

function formatDate(value: string | null): string {
    if (!value) {
        return '-';
    }

    return new Date(value).toLocaleDateString(undefined, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
}

export default function ContentStudioIndex() {
    const page = usePage<PageProps>();
    const { content, statistics } = page.props;

    const filters = {
        search: page.props.search ?? '',
        contentType: page.props.content_type ?? '',
        status: page.props.status ?? '',
        priority: page.props.priority ?? '',
        programme: page.props.programme ?? '',
        dateFrom: page.props.date_from ?? '',
        dateTo: page.props.date_to ?? '',
    };

    const [localFilters, setLocalFilters] = useState(filters);
    const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);
    const [deletingId, setDeletingId] = useState<number | null>(null);

    const authUser = usePage().props.auth?.user as
        | {
              id: number;
              name: string;
              email: string;
              roles?: { slug: string }[];
          }
        | undefined;

    const userRoles = authUser?.roles?.map((r) => r.slug) ?? [];
    const isCreator = (itemCreatorId: number | null) =>
        authUser !== undefined && itemCreatorId === authUser.id;

    const canSubmitToProduction = (item: ContentItem) =>
        (isCreator(item.created_by) &&
            userRoles.includes('creator') &&
            item.status === 'draft') ||
        (userRoles.includes('editor') && item.status === 'draft');

    const canSubmitForReview = (item: ContentItem) =>
        userRoles.includes('editor') && item.status === 'in_production';

    const canApprove = (item: ContentItem) =>
        userRoles.includes('approver') && item.status === 'in_review';

    const canRequestRevisions = (item: ContentItem) =>
        userRoles.some((r) => ['editor', 'approver'].includes(r)) &&
        item.status === 'in_review';

    const canPublish = (item: ContentItem) =>
        userRoles.includes('approver') && item.status === 'approved';

    const handleWorkflow = (action: string, itemId: number) => {
        if (action === 'request_revisions') {
            const comment = window.prompt(
                'Please explain what needs to change:',
            );
            if (!comment) {
                return;
            }
            router.patch(
                updateContentStudio.url({
                    contentItem: itemId,
                }),
                { action, comment },
                { preserveScroll: true },
            );
            return;
        }

        router.patch(
            updateContentStudio.url({
                contentItem: itemId,
            }),
            { action },
            { preserveScroll: true },
        );
    };

    const activeFilterCount = Object.values(localFilters).filter(
        (value) => value !== '' && value !== null,
    ).length;

    const applyFilters = () => {
        router.get(
            indexContentStudio.url(),
            {
                search: localFilters.search || undefined,
                content_type: localFilters.contentType || undefined,
                status: localFilters.status || undefined,
                priority: localFilters.priority || undefined,
                programme: localFilters.programme || undefined,
                date_from: localFilters.dateFrom || undefined,
                date_to: localFilters.dateTo || undefined,
            },
            {
                replace: true,
                preserveScroll: true,
            },
        );
    };

    const clearFilters = () => {
        setLocalFilters({
            search: '',
            contentType: '',
            status: '',
            priority: '',
            programme: '',
            dateFrom: '',
            dateTo: '',
        });
        router.get(
            indexContentStudio.url(),
            {},
            {
                replace: true,
                preserveScroll: true,
            },
        );
    };

    const handleDelete = () => {
        if (!pendingDeleteId) {
            return;
        }

        setDeletingId(pendingDeleteId);
        router.delete(
            destroyContentStudio.url({
                contentItem: pendingDeleteId,
            }),
            {
                preserveScroll: true,
                onSuccess: () => {
                    setPendingDeleteId(null);
                    setDeletingId(null);
                },
                onError: () => {
                    setDeletingId(null);
                },
            },
        );
    };

    const totalPages = useMemo(
        () => Array.from({ length: content.last_page }, (_, i) => i + 1),
        [content.last_page],
    );

    const isActivePage = (pageNumber: number) =>
        pageNumber === content.current_page;

    const pageUrl = (pageNumber: number) =>
        indexContentStudio.url({
            query: {
                search: localFilters.search || undefined,
                content_type: localFilters.contentType || undefined,
                status: localFilters.status || undefined,
                priority: localFilters.priority || undefined,
                programme: localFilters.programme || undefined,
                date_from: localFilters.dateFrom || undefined,
                date_to: localFilters.dateTo || undefined,
                page: pageNumber,
            },
        });

    const hasNoContentEver = content.total === 0 && !activeFilterCount;
    const hasNoMatches = content.total === 0 && activeFilterCount;

    return (
        <>
            <Head title="Content Studio - Capital360" />

            <div className="min-h-screen bg-background">
                <section className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
                    <div className="mb-8 flex flex-col gap-2 gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <div className="flex items-center gap-2 text-xs font-medium tracking-[0.15em] text-sidebar-primary uppercase">
                                <LayoutList className="size-4" />
                                Editorial Workspace
                            </div>

                            <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
                                Content Studio
                            </h1>

                            <p className="mt-2 text-sm text-muted-foreground">
                                Create, manage and track content across
                                Capital360.
                            </p>
                        </div>

                        <Link
                            href={createContentStudio()}
                            className="inline-flex items-center gap-2 rounded-lg bg-red-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-900/90"
                        >
                            <Mic className="size-4" />+ Create Content
                        </Link>
                    </div>

                    {/* Statistics */}
                    <section className="mb-8 grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
                        {[
                            {
                                title: 'Total Content',
                                value: statistics.total,
                                icon: FileText,
                                label: 'All records',
                            },
                            {
                                title: 'Drafts',
                                value: statistics.drafts,
                                icon: Mic,
                                label: 'Not yet in production',
                            },
                            {
                                title: 'In Production',
                                value: statistics.inProduction,
                                icon: Video,
                                label: 'Being produced',
                            },
                            {
                                title: 'Under Review',
                                value: statistics.underReview,
                                icon: Users,
                                label: 'Awaiting review',
                            },
                            {
                                title: 'Approved',
                                value: statistics.approved,
                                icon: ShieldCheck,
                                label: 'Awaiting publication',
                            },
                            {
                                title: 'Published',
                                value: statistics.published,
                                icon: Calendar,
                                label: 'Released',
                            },
                        ].map((stat) => {
                            const Icon = stat.icon;

                            return (
                                <div
                                    key={stat.title}
                                    className="rounded-xl border border-border/70 bg-card p-5 shadow-sm"
                                >
                                    <div className="flex size-10 items-center justify-center rounded-lg bg-sidebar-primary/10 text-sidebar-primary">
                                        <Icon className="size-5" />
                                    </div>

                                    <div className="mt-4">
                                        <p className="text-xs font-semibold tracking-[0.12em] text-sidebar-primary uppercase">
                                            {stat.title}
                                        </p>
                                        <p className="mt-1 text-3xl font-bold tracking-tight tabular-nums">
                                            {stat.value}
                                        </p>
                                        <p className="mt-2 text-[11px] text-muted-foreground">
                                            {stat.label}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </section>

                    {/* Filters */}
                    <section className="mb-8 rounded-xl border border-border bg-card p-6 shadow-sm">
                        <div className="flex items-end gap-4 sm:gap-6 lg:gap-8">
                            <div className="min-w-0 flex-1">
                                <Label
                                    htmlFor="filter-search"
                                    className="sr-only"
                                >
                                    Search by title
                                </Label>
                                <Input
                                    id="filter-search"
                                    type="search"
                                    value={localFilters.search}
                                    onChange={(event) =>
                                        setLocalFilters({
                                            ...localFilters,
                                            search: event.currentTarget.value,
                                        })
                                    }
                                    placeholder="Search by title"
                                    className="w-full"
                                />
                            </div>

                            <div className="min-w-0 flex-1">
                                <Label
                                    htmlFor="filter-content-type"
                                    className="sr-only"
                                >
                                    Content type
                                </Label>
                                <Select
                                    value={localFilters.contentType}
                                    onValueChange={(value) =>
                                        setLocalFilters({
                                            ...localFilters,
                                            contentType: value,
                                        })
                                    }
                                >
                                    <SelectTrigger
                                        id="filter-content-type"
                                        className="w-full"
                                    >
                                        <SelectValue placeholder="All types" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="">
                                            All types
                                        </SelectItem>
                                        {Object.entries(
                                            CONTENT_TYPE_LABELS,
                                        ).map(([value, label]) => (
                                            <SelectItem
                                                key={value}
                                                value={value}
                                            >
                                                {label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="min-w-0 flex-1">
                                <Label
                                    htmlFor="filter-status"
                                    className="sr-only"
                                >
                                    Status
                                </Label>
                                <Select
                                    value={localFilters.status}
                                    onValueChange={(value) =>
                                        setLocalFilters({
                                            ...localFilters,
                                            status: value,
                                        })
                                    }
                                >
                                    <SelectTrigger
                                        id="filter-status"
                                        className="w-full"
                                    >
                                        <SelectValue placeholder="All statuses" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="">
                                            All statuses
                                        </SelectItem>
                                        {Object.entries(STATUS_LABELS).map(
                                            ([value, label]) => (
                                                <SelectItem
                                                    key={value}
                                                    value={value}
                                                >
                                                    {label}
                                                </SelectItem>
                                            ),
                                        )}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="min-w-0 flex-1">
                                <Label
                                    htmlFor="filter-priority"
                                    className="sr-only"
                                >
                                    Priority
                                </Label>
                                <Select
                                    value={localFilters.priority}
                                    onValueChange={(value) =>
                                        setLocalFilters({
                                            ...localFilters,
                                            priority: value,
                                        })
                                    }
                                >
                                    <SelectTrigger
                                        id="filter-priority"
                                        className="w-full"
                                    >
                                        <SelectValue placeholder="All priorities" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="">
                                            All priorities
                                        </SelectItem>
                                        {Object.entries(PRIORITY_LABELS).map(
                                            ([value, label]) => (
                                                <SelectItem
                                                    key={value}
                                                    value={value}
                                                >
                                                    {label}
                                                </SelectItem>
                                            ),
                                        )}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="min-w-0 flex-1">
                                <Label
                                    htmlFor="filter-programme"
                                    className="sr-only"
                                >
                                    Programme
                                </Label>
                                <Input
                                    id="filter-programme"
                                    type="text"
                                    value={localFilters.programme}
                                    onChange={(event) =>
                                        setLocalFilters({
                                            ...localFilters,
                                            programme:
                                                event.currentTarget.value,
                                        })
                                    }
                                    placeholder="Programme"
                                    className="w-full"
                                />
                            </div>

                            <div className="min-w-0 flex-1">
                                <Label
                                    htmlFor="filter-date-from"
                                    className="sr-only"
                                >
                                    From date
                                </Label>
                                <Input
                                    id="filter-date-from"
                                    type="date"
                                    value={localFilters.dateFrom}
                                    onChange={(event) =>
                                        setLocalFilters({
                                            ...localFilters,
                                            dateFrom: event.currentTarget.value,
                                        })
                                    }
                                    className="w-full"
                                />
                            </div>

                            <div className="min-w-0 flex-1">
                                <Label
                                    htmlFor="filter-date-to"
                                    className="sr-only"
                                >
                                    To date
                                </Label>
                                <Input
                                    id="filter-date-to"
                                    type="date"
                                    value={localFilters.dateTo}
                                    onChange={(event) =>
                                        setLocalFilters({
                                            ...localFilters,
                                            dateTo: event.currentTarget.value,
                                        })
                                    }
                                    className="w-full"
                                />
                            </div>

                            <div className="flex min-w-0 flex-1 items-end gap-2">
                                <Button
                                    type="button"
                                    onClick={applyFilters}
                                    disabled={
                                        localFilters.search !==
                                            filters.search ||
                                        localFilters.contentType !==
                                            filters.contentType ||
                                        localFilters.status !==
                                            filters.status ||
                                        localFilters.priority !==
                                            filters.priority ||
                                        localFilters.programme !==
                                            filters.programme ||
                                        localFilters.dateFrom !==
                                            filters.dateFrom ||
                                        localFilters.dateTo !== filters.dateTo
                                    }
                                    className="w-full bg-red-900 text-white transition hover:bg-red-900/90"
                                >
                                    Apply Filters
                                </Button>
                                {activeFilterCount > 0 && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={clearFilters}
                                        className="w-full"
                                    >
                                        Clear Filters
                                    </Button>
                                )}
                            </div>
                        </div>

                        {activeFilterCount > 0 && (
                            <p className="mt-3 text-xs text-muted-foreground">
                                {activeFilterCount} active filter
                                {activeFilterCount !== 1 ? 's' : ''}.
                            </p>
                        )}
                    </section>

                    {/* Content table */}
                    <section className="rounded-xl border border-border/70 bg-card shadow-sm">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-border/60 bg-muted/50 text-left text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                                        <th className="p-4">Content Title</th>
                                        <th className="p-4">Content Type</th>
                                        <th className="p-4">Programme</th>
                                        <th className="p-4">Priority</th>
                                        <th className="p-4">Status</th>
                                        <th className="p-4">Created By</th>
                                        <th className="p-4 text-right">
                                            Created Date
                                        </th>
                                        <th className="p-4 text-right">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-border/60">
                                    {hasNoContentEver ? (
                                        <tr>
                                            <td
                                                colSpan={8}
                                                className="p-12 text-center text-muted-foreground"
                                            >
                                                <div className="flex flex-col items-center gap-3">
                                                    <FileText className="size-10 opacity-50" />
                                                    <p className="text-sm font-medium">
                                                        No content has been
                                                        created yet.
                                                    </p>
                                                    <Link
                                                        href={indexContentStudio.url(
                                                            {
                                                                query: {
                                                                    search:
                                                                        localFilters.search ||
                                                                        undefined,
                                                                    content_type:
                                                                        localFilters.contentType ||
                                                                        undefined,
                                                                    status:
                                                                        localFilters.status ||
                                                                        undefined,
                                                                    priority:
                                                                        localFilters.priority ||
                                                                        undefined,
                                                                    programme:
                                                                        localFilters.programme ||
                                                                        undefined,
                                                                    date_from:
                                                                        localFilters.dateFrom ||
                                                                        undefined,
                                                                    date_to:
                                                                        localFilters.dateTo ||
                                                                        undefined,
                                                                },
                                                            },
                                                        )}
                                                        className="inline-flex items-center gap-2 rounded-lg bg-red-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-900/90"
                                                    >
                                                        <Mic className="size-4" />
                                                        Create Your First
                                                        Content Item
                                                    </Link>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : hasNoMatches ? (
                                        <tr>
                                            <td
                                                colSpan={8}
                                                className="p-12 text-center text-muted-foreground"
                                            >
                                                <div className="flex flex-col items-center gap-3">
                                                    <FileText className="size-10 opacity-50" />
                                                    <p className="text-sm font-medium">
                                                        No content matches your
                                                        filters.
                                                    </p>
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        onClick={clearFilters}
                                                    >
                                                        Clear Filters
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : (
                                        content.data.map((item) => (
                                            <tr
                                                key={item.id}
                                                className="transition hover:bg-muted/30"
                                            >
                                                <td className="p-4">
                                                    <Link
                                                        href={showContentStudio.url(
                                                            {
                                                                contentItem:
                                                                    item.id,
                                                            },
                                                        )}
                                                        className="font-medium text-foreground hover:underline"
                                                    >
                                                        {item.title}
                                                    </Link>
                                                </td>
                                                <td className="p-4">
                                                    <span className="text-muted-foreground">
                                                        {CONTENT_TYPE_LABELS[
                                                            item.content_type
                                                        ] ?? item.content_type}
                                                    </span>
                                                </td>
                                                <td className="p-4">
                                                    {item.programme ? (
                                                        <span className="text-sm">
                                                            {item.programme}
                                                        </span>
                                                    ) : (
                                                        <span className="text-xs text-muted-foreground italic">
                                                            No programme
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="p-4">
                                                    {priorityBadge(
                                                        item.priority,
                                                    )}
                                                </td>
                                                <td className="p-4">
                                                    {statusBadge(item.status)}
                                                </td>
                                                <td className="p-4">
                                                    {item.creator ? (
                                                        <div>
                                                            <p className="text-sm font-medium">
                                                                {
                                                                    item.creator
                                                                        .name
                                                                }
                                                            </p>
                                                            <p className="overflow-wrap-anywhere max-w-full overflow-hidden text-[11px] break-words text-muted-foreground">
                                                                {
                                                                    item.creator
                                                                        .email
                                                                }
                                                            </p>
                                                        </div>
                                                    ) : (
                                                        <p className="text-sm text-muted-foreground italic">
                                                            Former user
                                                        </p>
                                                    )}
                                                </td>
                                                <td className="p-4 text-right">
                                                    <p className="text-sm font-medium">
                                                        {formatDate(
                                                            item.created_at,
                                                        )}
                                                    </p>
                                                </td>
                                                <td className="p-4 text-right">
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger
                                                            asChild
                                                        >
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                className="w-fit"
                                                            >
                                                                <MoreHorizontal className="size-4" />
                                                                <span className="sr-only">
                                                                    Actions for{' '}
                                                                    {item.title}
                                                                </span>
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end">
                                                            <DropdownMenuItem
                                                                asChild
                                                            >
                                                                <Link
                                                                    onClick={(
                                                                        e,
                                                                    ) =>
                                                                        e.stopPropagation()
                                                                    }
                                                                    href={showContentStudio.url(
                                                                        {
                                                                            contentItem:
                                                                                item.id,
                                                                        },
                                                                    )}
                                                                >
                                                                    View
                                                                </Link>
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem
                                                                asChild
                                                            >
                                                                <Link
                                                                    onClick={(
                                                                        e,
                                                                    ) =>
                                                                        e.stopPropagation()
                                                                    }
                                                                    href={editContentStudio.url(
                                                                        {
                                                                            contentItem:
                                                                                item.id,
                                                                        },
                                                                    )}
                                                                >
                                                                    Edit
                                                                </Link>
                                                            </DropdownMenuItem>
                                                            {item.created_by !==
                                                                null && (
                                                                <>
                                                                    {canSubmitToProduction(
                                                                        item,
                                                                    ) && (
                                                                        <DropdownMenuItem
                                                                            onClick={() =>
                                                                                handleWorkflow(
                                                                                    'submit_to_production',
                                                                                    item.id,
                                                                                )
                                                                            }
                                                                            className="text-primary"
                                                                        >
                                                                            Submit
                                                                            to
                                                                            Production
                                                                        </DropdownMenuItem>
                                                                    )}
                                                                    {canSubmitForReview(
                                                                        item,
                                                                    ) && (
                                                                        <DropdownMenuItem
                                                                            onClick={() =>
                                                                                handleWorkflow(
                                                                                    'submit_for_review',
                                                                                    item.id,
                                                                                )
                                                                            }
                                                                            className="text-primary"
                                                                        >
                                                                            Submit
                                                                            for
                                                                            Review
                                                                        </DropdownMenuItem>
                                                                    )}
                                                                    {canApprove(
                                                                        item,
                                                                    ) && (
                                                                        <DropdownMenuItem
                                                                            onClick={() =>
                                                                                handleWorkflow(
                                                                                    'approve',
                                                                                    item.id,
                                                                                )
                                                                            }
                                                                            className="text-emerald-600 dark:text-emerald-400"
                                                                        >
                                                                            Approve
                                                                        </DropdownMenuItem>
                                                                    )}
                                                                    {canRequestRevisions(
                                                                        item,
                                                                    ) && (
                                                                        <DropdownMenuItem
                                                                            onClick={() =>
                                                                                handleWorkflow(
                                                                                    'request_revisions',
                                                                                    item.id,
                                                                                )
                                                                            }
                                                                            className="text-amber-600 dark:text-amber-400"
                                                                        >
                                                                            Request
                                                                            Revisions
                                                                        </DropdownMenuItem>
                                                                    )}
                                                                    {canPublish(
                                                                        item,
                                                                    ) && (
                                                                        <DropdownMenuItem
                                                                            onClick={() =>
                                                                                handleWorkflow(
                                                                                    'publish',
                                                                                    item.id,
                                                                                )
                                                                            }
                                                                            className="text-emerald-600 dark:text-emerald-400"
                                                                        >
                                                                            Mark
                                                                            as
                                                                            Published
                                                                        </DropdownMenuItem>
                                                                    )}
                                                                </>
                                                            )}
                                                            <DropdownMenuItem
                                                                onClick={() =>
                                                                    setPendingDeleteId(
                                                                        item.id,
                                                                    )
                                                                }
                                                                className="text-destructive"
                                                                disabled={
                                                                    deletingId ===
                                                                    item.id
                                                                }
                                                            >
                                                                {deletingId ===
                                                                item.id
                                                                    ? 'Deleting…'
                                                                    : 'Delete'}
                                                            </DropdownMenuItem>
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Delete confirmation dialog */}
                        {pendingDeleteId !== null && (
                            <div className="fixed inset-0 z-50 flex items-center justify-center">
                                <div
                                    className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                                    onClick={() => setPendingDeleteId(null)}
                                />
                                <div className="relative z-10 mx-4 w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-lg">
                                    <div className="mb-4">
                                        <h3 className="text-lg leading-none font-semibold">
                                            Delete this content item?
                                        </h3>
                                        <p className="mt-1 text-sm text-muted-foreground">
                                            You are about to permanently delete
                                            this content. This action cannot be
                                            undone.
                                        </p>
                                    </div>
                                    <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() =>
                                                setPendingDeleteId(null)
                                            }
                                            disabled={deletingId !== null}
                                        >
                                            Cancel
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="destructive"
                                            onClick={handleDelete}
                                            disabled={deletingId !== null}
                                        >
                                            {deletingId !== null
                                                ? 'Deleting…'
                                                : 'Delete Content'}
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Pagination */}
                        {content.last_page > 1 && (
                            <div className="flex items-center justify-between gap-4 border-t border-border/60 p-4 sm:gap-6">
                                <p className="text-xs text-muted-foreground">
                                    Showing{' '}
                                    <span className="font-medium">
                                        {content.from} to {content.to}
                                    </span>{' '}
                                    of{' '}
                                    <span className="font-medium">
                                        {content.total}
                                    </span>{' '}
                                    results
                                </p>

                                <div className="flex items-center gap-1">
                                    <Link
                                        href={pageUrl(content.current_page - 1)}
                                        className={cn(
                                            'rounded-md border px-3 py-1.5 text-xs font-medium transition',
                                            content.current_page <= 1
                                                ? 'pointer-events-none border-transparent text-muted-foreground opacity-50'
                                                : 'border-border hover:bg-muted',
                                        )}
                                        aria-label="Previous page"
                                    >
                                        Previous
                                    </Link>

                                    {totalPages.map((pageNumber) => (
                                        <Link
                                            key={pageNumber}
                                            href={pageUrl(pageNumber)}
                                            className={cn(
                                                'rounded-md px-3 py-1.5 text-xs font-medium transition',
                                                isActivePage(pageNumber)
                                                    ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                                                    : 'border-border hover:bg-muted',
                                            )}
                                        >
                                            {pageNumber}
                                        </Link>
                                    ))}

                                    <Link
                                        href={pageUrl(content.current_page + 1)}
                                        className={cn(
                                            'rounded-md border px-3 py-1.5 text-xs font-medium transition',
                                            content.current_page >=
                                                content.last_page
                                                ? 'pointer-events-none border-transparent text-muted-foreground opacity-50'
                                                : 'border-border hover:bg-muted',
                                        )}
                                        aria-label="Next page"
                                    >
                                        Next
                                    </Link>
                                </div>
                            </div>
                        )}
                    </section>
                </section>
            </div>
        </>
    );
}

ContentStudioIndex.layout = {
    breadcrumbs: [
        {
            title: 'Content Studio',
            href: indexContentStudio(),
        },
    ],
};
