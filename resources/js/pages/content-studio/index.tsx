import { Head, Link, usePage, useRemember, router } from '@inertiajs/react';
import {
    Calendar,
    FileText,
    LayoutList,
    Mic,
    Users,
    Video,
} from 'lucide-react';
import { useMemo } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { create as createContentStudio } from '@/routes/content-studio';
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
        published: number;
    };
    search: string;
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
    const classes = {
        draft: 'border-transparent bg-muted text-muted-foreground',
        in_production: 'border-transparent bg-primary/10 text-primary',
        in_review:
            'border-transparent bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
        published:
            'border-transparent bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400',
    };

    const label = STATUS_LABELS[status as keyof typeof STATUS_LABELS] ?? status;

    return (
        <span
            className={cn(
                'inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
                classes[status as keyof typeof classes] ?? classes.draft,
            )}
        >
            {label}
        </span>
    );
}

function priorityBadge(priority: string) {
    const classes = {
        low: 'border-transparent bg-muted text-muted-foreground',
        normal: 'border-transparent bg-primary/10 text-primary',
        high: 'border-transparent bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
        urgent: 'border-transparent bg-destructive text-destructive-foreground',
    };

    const label =
        PRIORITY_LABELS[priority as keyof typeof PRIORITY_LABELS] ?? priority;

    return (
        <span
            className={cn(
                'inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
                classes[priority as keyof typeof classes] ?? classes.normal,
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

    const [query, setQuery] = useRemember('', 'search');

    const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        router.get(
            createContentStudio.url(),
            { search: query },
            {
                replace: true,
                preserveScroll: true,
            },
        );
    };

    const clearSearch = () => {
        setQuery('');
        router.get(
            createContentStudio.url(),
            {},
            {
                replace: true,
                preserveScroll: true,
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
        createContentStudio.url({
            query: { search: query || undefined, page: pageNumber },
        });

    return (
        <>
            <Head title="Content Studio - Capital360" />

            <div className="min-h-screen bg-background">
                {/* Page header */}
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

                    {/* Search */}
                    <form
                        onSubmit={handleSearch}
                        className="mb-8 flex max-w-lg flex-col gap-2"
                    >
                        <Label htmlFor="content-search" className="sr-only">
                            Search content by title
                        </Label>

                        <div className="flex items-center gap-2">
                            <Input
                                id="content-search"
                                type="search"
                                name="search"
                                value={query}
                                onChange={(event) =>
                                    setQuery(event.currentTarget.value)
                                }
                                placeholder="Search content by title"
                                className="w-full"
                            />

                            {query ? (
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={clearSearch}
                                >
                                    Clear
                                </Button>
                            ) : (
                                <Button type="submit" size="sm">
                                    Search
                                </Button>
                            )}
                        </div>

                        {query && (
                            <p className="mt-1 text-[11px] text-muted-foreground">
                                Showing results for “{query}”
                            </p>
                        )}
                    </form>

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
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-border/60">
                                    {content.data.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={7}
                                                className="p-12 text-center text-muted-foreground"
                                            >
                                                <div className="flex flex-col items-center gap-3">
                                                    <FileText className="size-10 opacity-50" />
                                                    <p className="text-sm font-medium">
                                                        No content has been
                                                        created yet.
                                                    </p>
                                                    <Link
                                                        href={createContentStudio()}
                                                        className="inline-flex items-center gap-2 rounded-lg bg-red-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-900/90"
                                                    >
                                                        <Mic className="size-4" />
                                                        Create Your First
                                                        Content Item
                                                    </Link>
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
                                                    <div className="font-medium">
                                                        {item.title}
                                                    </div>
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
                                                            <p className="text-[11px] text-muted-foreground">
                                                                {
                                                                    item.creator
                                                                        .email
                                                                }
                                                            </p>
                                                        </div>
                                                    ) : (
                                                        <p className="text-sm text-muted-foreground italic">
                                                            Unknown creator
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
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>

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
            href: createContentStudio(),
        },
    ],
};
