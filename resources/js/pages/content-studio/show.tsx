import { Head, Link, usePage, router } from '@inertiajs/react';
import { Calendar, FileText, Mail, Mic2, Trash2, User } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
    approve as approveContentStudio,
    destroy as destroyContentStudio,
    edit as editContentStudio,
    index as indexContentStudio,
    publish as publishContentStudio,
    requestRevisions as requestRevisionsContentStudio,
    submitForReview as submitForReviewContentStudio,
    submitToProduction as submitToProductionContentStudio,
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
    creator: {
        id: number;
        name: string;
        email: string;
    } | null;
    statusHistories: {
        id: number;
        from_status: string | null;
        to_status: string;
        comment: string | null;
        changed_by: number;
        created_at: string;
        changedBy: {
            name: string;
        };
    }[];
};

type PageProps = {
    content: ContentItem;
    contentTypes: Record<string, string>;
    priorities: Record<string, string>;
    statuses: Record<string, string>;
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

function contentTypeBadge(contentType: string) {
    const label =
        CONTENT_TYPE_LABELS[contentType as keyof typeof CONTENT_TYPE_LABELS] ??
        contentType;

    return (
        <Badge variant="outline" className="text-muted-foreground">
            {label}
        </Badge>
    );
}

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
        <Badge
            className={cn(
                'border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
                classes[status] ?? classes.draft,
            )}
        >
            {label}
        </Badge>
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
        <Badge
            className={cn(
                'border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
                classes[priority] ?? classes.normal,
            )}
        >
            {label}
        </Badge>
    );
}

function formatDateTime(value: string | null): string {
    if (!value) {
        return 'Not provided';
    }

    return new Date(value).toLocaleString(undefined, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

export default function ContentShow() {
    const page = usePage<PageProps>();
    const { content, contentTypes, priorities, statuses } = page.props;

    const authUser = usePage().props.auth?.user as
        | {
              id: number;
              name: string;
              email: string;
              roles?: { slug: string }[];
          }
        | undefined;

    const isCreator =
        authUser !== undefined && content.created_by === authUser.id;

    const [deleting, setDeleting] = useState(false);
    const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);
    const [deleted, setDeleted] = useState(false);

    const openDeleteDialog = () => {
        setPendingDeleteId(content.id);
    };

    const handleDelete = () => {
        setDeleting(true);
        router.delete(
            destroyContentStudio.url({
                contentItem: content.id,
            }),
            {
                preserveScroll: true,
                onSuccess: () => {
                    setPendingDeleteId(null);
                    setDeleted(true);
                    setDeleting(false);
                },
                onError: () => {
                    setDeleting(false);
                },
            },
        );
    };

    const userRoles = authUser?.roles?.map((r) => r.slug) ?? [];
    const isContentCreator =
        authUser !== undefined && content.created_by === authUser.id;

    const canSubmitToProduction =
        ((isContentCreator &&
            userRoles.includes('creator') &&
            content.status === 'draft') ||
            (userRoles.includes('editor') && content.status === 'draft')) &&
        content.created_by !== null;

    const canSubmitForReview =
        userRoles.includes('editor') && content.status === 'in_production';

    const canApproveContent =
        userRoles.includes('approver') && content.status === 'in_review';

    const canRequestRevisionsContent =
        userRoles.some((r) => ['editor', 'approver'].includes(r)) &&
        content.status === 'in_review';

    const canPublishContent =
        userRoles.includes('approver') && content.status === 'approved';

    const handleWorkflow = (action: string) => {
        if (action === 'request_revisions') {
            const comment = window.prompt(
                'Please explain what needs to change:',
            );
            if (!comment) {
                return;
            }
            router.patch(
                requestRevisionsContentStudio.url({
                    contentItem: content.id,
                }),
                { action, comment },
                { preserveScroll: true },
            );
            return;
        }

        const routeMap: Record<string, any> = {
            submit_to_production: submitToProductionContentStudio,
            submit_for_review: submitForReviewContentStudio,
            approve: approveContentStudio,
            publish: publishContentStudio,
        };

        router.patch(
            routeMap[action].url({
                contentItem: content.id,
            }),
            { action },
            { preserveScroll: true },
        );
    };

    return (
        <>
            <Head title={`${content.title} - Content Studio`} />

            <div className="min-h-screen bg-background">
                <section className="mx-auto max-w-3xl p-4 sm:p-6 lg:p-8">
                    <div className="mb-6 flex flex-col gap-2 gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <div className="flex items-center gap-2 text-xs font-medium tracking-[0.15em] text-sidebar-primary uppercase">
                                <FileText className="size-4" />
                                Content Details
                            </div>

                            <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
                                {content.title}
                            </h1>

                            <div className="mt-3 flex flex-wrap gap-2">
                                {contentTypeBadge(content.content_type)}
                                {statusBadge(content.status)}
                                {priorityBadge(content.priority)}
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <Link
                                href={indexContentStudio()}
                                className="inline-flex items-center gap-2 rounded-lg border border-border bg-transparent px-4 py-2.5 text-sm font-semibold text-muted-foreground transition hover:bg-muted"
                            >
                                <Mic2 className="size-4" />
                                Back to Content Studio
                            </Link>
                            {isCreator && (
                                <Button
                                    type="button"
                                    variant="destructive"
                                    onClick={openDeleteDialog}
                                    disabled={deleting}
                                    className="w-full md:w-auto"
                                >
                                    {deleting ? (
                                        <span className="flex items-center gap-2">
                                            Deleting…
                                        </span>
                                    ) : (
                                        <span className="flex items-center gap-2">
                                            <Trash2 className="size-4" />
                                            Delete Content
                                        </span>
                                    )}
                                </Button>
                            )}
                            {canSubmitToProduction && (
                                <Button
                                    type="button"
                                    variant="default"
                                    onClick={() =>
                                        handleWorkflow('submit_to_production')
                                    }
                                    className="w-full md:w-auto"
                                >
                                    Submit to Production
                                </Button>
                            )}
                            {canSubmitForReview && (
                                <Button
                                    type="button"
                                    variant="default"
                                    onClick={() =>
                                        handleWorkflow('submit_for_review')
                                    }
                                    className="w-full md:w-auto"
                                >
                                    Submit for Review
                                </Button>
                            )}
                            {canApproveContent && (
                                <Button
                                    type="button"
                                    variant="default"
                                    onClick={() => handleWorkflow('approve')}
                                    className="w-full md:w-auto"
                                >
                                    Approve
                                </Button>
                            )}
                            {canRequestRevisionsContent && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() =>
                                        handleWorkflow('request_revisions')
                                    }
                                    className="w-full md:w-auto"
                                >
                                    Request Revisions
                                </Button>
                            )}
                            {canPublishContent && (
                                <Button
                                    type="button"
                                    variant="default"
                                    onClick={() => handleWorkflow('publish')}
                                    className="w-full md:w-auto"
                                >
                                    Mark as Published
                                </Button>
                            )}
                        </div>
                    </div>

                    {/* Delete confirmation dialog */}
                    {pendingDeleteId && (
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
                                        You are about to permanently delete “
                                        {content.title}”. This action cannot be
                                        undone.
                                    </p>
                                </div>
                                <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => setPendingDeleteId(null)}
                                        disabled={deleting}
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="destructive"
                                        onClick={handleDelete}
                                        disabled={deleting}
                                    >
                                        {deleting
                                            ? 'Deleting…'
                                            : 'Delete Content'}
                                    </Button>
                                </div>
                            </div>
                        </div>
                    )}

                    {deleted && (
                        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
                            <div className="flex items-center gap-3">
                                <Trash2 className="size-5 text-destructive" />
                                <div>
                                    <p className="text-sm font-medium">
                                        Content deleted.
                                    </p>
                                    <p className="mt-1 text-[11px] text-muted-foreground">
                                        The content item has been permanently
                                        removed.
                                    </p>
                                </div>
                            </div>
                            <Link
                                href={indexContentStudio()}
                                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-red-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-900/90"
                            >
                                <Mic2 className="size-4" />
                                Return to Content Studio
                            </Link>
                        </div>
                    )}

                    {!deleted && (
                        <>
                            <div className="grid gap-6 lg:grid-cols-3">
                                <div className="space-y-6 lg:col-span-2">
                                    <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
                                        <div className="mb-4">
                                            <p className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                                                Title
                                            </p>
                                            <p className="mt-1 text-lg font-semibold">
                                                {content.title}
                                            </p>
                                        </div>

                                        {content.programme && (
                                            <div className="mb-4">
                                                <p className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                                                    Programme
                                                </p>
                                                <p className="mt-1 text-sm">
                                                    {content.programme}
                                                </p>
                                            </div>
                                        )}

                                        <div className="mb-4">
                                            <p className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                                                Summary
                                            </p>
                                            <p className="mt-1 text-sm text-foreground">
                                                {content.summary ??
                                                    'Not provided'}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                                                Content Body
                                            </p>
                                            <div className="mt-1 rounded-md border border-border bg-muted/30 p-4 text-sm leading-relaxed">
                                                {content.body ?? 'Not provided'}
                                            </div>
                                        </div>
                                    </div>

                                    {content.scheduled_at && (
                                        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
                                            <p className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                                                Scheduled Publication
                                            </p>
                                            <div className="mt-1 flex items-center gap-3">
                                                <Calendar className="size-4 text-muted-foreground" />
                                                <p className="text-sm">
                                                    {formatDateTime(
                                                        content.scheduled_at,
                                                    )}
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="space-y-6 lg:col-span-1">
                                    <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
                                        <p className="mb-4 text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                                            Metadata
                                        </p>

                                        <div className="space-y-4">
                                            <div>
                                                <p className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                                                    Content Type
                                                </p>
                                                <p className="mt-1 text-sm">
                                                    {contentTypes[
                                                        content.content_type as keyof typeof contentTypes
                                                    ] ?? content.content_type}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                                                    Priority
                                                </p>
                                                <p className="mt-1 text-sm">
                                                    {priorities[
                                                        content.priority as keyof typeof priorities
                                                    ] ?? content.priority}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                                                    Status
                                                </p>
                                                <p className="mt-1 text-sm">
                                                    {statuses[
                                                        content.status as keyof typeof statuses
                                                    ] ?? content.status}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                                                    Created
                                                </p>
                                                <p className="mt-1 text-sm">
                                                    {formatDateTime(
                                                        content.created_at,
                                                    )}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                                                    Last Updated
                                                </p>
                                                <p className="mt-1 text-sm">
                                                    {formatDateTime(
                                                        content.updated_at,
                                                    )}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
                                        <p className="mb-4 text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                                            Creator
                                        </p>

                                        <div className="flex items-start gap-3">
                                            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary/10 text-sidebar-primary">
                                                <User className="size-5" />
                                            </div>

                                            <div className="min-w-0">
                                                <p className="text-sm font-medium">
                                                    {content.creator
                                                        ? content.creator.name
                                                        : 'Former user'}
                                                </p>
                                                {content.creator ? (
                                                    <p className="overflow-wrap-anywhere mt-1 flex max-w-full items-center gap-1.5 overflow-hidden text-[11px] text-muted-foreground">
                                                        <Mail className="size-3" />
                                                        {content.creator.email}
                                                    </p>
                                                ) : (
                                                    <p className="mt-1 text-[11px] text-muted-foreground italic">
                                                        Creator account no
                                                        longer exists.
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {content.statusHistories?.length > 0 && (
                                        <div className="mt-6 rounded-xl border border-border bg-card p-6 shadow-sm">
                                            <p className="mb-4 text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                                                Editorial History
                                            </p>
                                            <div className="space-y-3">
                                                {content.statusHistories
                                                    .slice()
                                                    .reverse()
                                                    .map((history) => (
                                                        <div
                                                            key={history.id}
                                                            className="flex items-start gap-3"
                                                        >
                                                            <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted/50 text-muted-foreground">
                                                                <span className="text-[10px] font-medium">
                                                                    {history.changedBy?.name?.charAt(
                                                                        0,
                                                                    ) ?? '?'}
                                                                </span>
                                                            </div>
                                                            <div className="min-w-0">
                                                                <p className="text-sm font-medium">
                                                                    {history
                                                                        .changedBy
                                                                        ?.name ??
                                                                        'Unknown'}
                                                                </p>
                                                                <p className="mt-0.5 text-[11px] text-muted-foreground">
                                                                    {history.from_status
                                                                        ? history.from_status
                                                                              .charAt(
                                                                                  0,
                                                                              )
                                                                              .toUpperCase() +
                                                                          history.from_status.slice(
                                                                              1,
                                                                          )
                                                                        : '—'}{' '}
                                                                    →{' '}
                                                                    {history.to_status
                                                                        .charAt(
                                                                            0,
                                                                        )
                                                                        .toUpperCase() +
                                                                        history.to_status.slice(
                                                                            1,
                                                                        )}
                                                                    {history.comment ? (
                                                                        <>
                                                                            <br />
                                                                            <span className="text-[10px] text-sidebar-primary">
                                                                                “
                                                                                {
                                                                                    history.comment
                                                                                }
                                                                                ”
                                                                            </span>
                                                                        </>
                                                                    ) : null}
                                                                </p>
                                                                <p className="mt-0.5 text-[10px] text-muted-foreground">
                                                                    {new Date(
                                                                        history.created_at,
                                                                    ).toLocaleString()}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    ))}
                                            </div>
                                        </div>
                                    )}

                                    <div className="space-y-2">
                                        {isCreator ? (
                                            <Button asChild className="w-full">
                                                <Link
                                                    href={editContentStudio.url(
                                                        {
                                                            contentItem:
                                                                content.id,
                                                        },
                                                    )}
                                                >
                                                    Edit Content
                                                </Link>
                                            </Button>
                                        ) : (
                                            <p className="text-sm text-muted-foreground italic">
                                                You do not have permission to
                                                edit or delete this content.
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </section>
            </div>
        </>
    );
}

ContentShow.layout = {
    breadcrumbs: [
        {
            title: 'Content Studio',
            href: indexContentStudio(),
        },
    ],
};
