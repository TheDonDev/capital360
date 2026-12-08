import { Head } from '@inertiajs/react';
import {
    Activity,
    ArrowRight,
    ArrowUpRight,
    AudioLines,
    BarChart3,
    CalendarDays,
    CheckCircle2,
    Clock3,
    FileAudio,
    Headphones,
    MessageSquare,
    Mic2,
    Plus,
    Radio,
    Sparkles,
    Users,
    Video,
    WandSparkles,
} from 'lucide-react';
import { useState } from 'react';
import { dashboard } from '@/routes';

const stats = [
    {
        title: 'Content Assets',
        value: '128',
        change: '+12.8%',
        description: 'vs previous period',
        icon: FileAudio,
        positive: true,
    },
    {
        title: 'Audience Interactions',
        value: '2,846',
        change: '+18.4%',
        description: 'vs previous period',
        icon: Users,
        positive: true,
    },
    {
        title: 'Published Content',
        value: '64',
        change: '+8.2%',
        description: 'vs previous period',
        icon: Radio,
        positive: true,
    },
    {
        title: 'Pending Reviews',
        value: '12',
        change: '-5.3%',
        description: 'vs previous period',
        icon: Clock3,
        positive: false,
    },
];

const activities = [
    {
        title: 'Morning Drive Show',
        description: 'Audio recording uploaded',
        time: '09:42 AM',
        icon: AudioLines,
        color: 'text-sidebar-primary bg-sidebar-primary/10',
        status: 'Uploaded',
    },
    {
        title: 'Audience Poll',
        description: 'New poll created for listeners',
        time: '09:15 AM',
        icon: MessageSquare,
        color: 'text-sidebar-primary bg-sidebar-primary/10',
        status: 'Active',
    },
    {
        title: 'Weekend Highlights',
        description: 'Content submitted for review',
        time: '08:50 AM',
        icon: Video,
        color: 'text-sidebar-primary bg-sidebar-primary/10',
        status: 'In review',
    },
    {
        title: 'Editorial Summary',
        description: 'AI-assisted summary generated',
        time: '08:20 AM',
        icon: Sparkles,
        color: 'text-sidebar-primary bg-sidebar-primary/10',
        status: 'Completed',
    },
];

const workflow = [
    { name: 'Draft', count: 18, color: 'bg-sidebar-accent', width: '60%' },
    {
        name: 'In Production',
        count: 9,
        color: 'bg-sidebar-primary',
        width: '30%',
    },
    {
        name: 'Under Review',
        count: 12,
        color: 'bg-sidebar-accent',
        width: '40%',
    },
    {
        name: 'Published',
        count: 64,
        color: 'bg-sidebar-primary',
        width: '100%',
    },
];

const engagement = [
    { day: 'Mon', value: 38 },
    { day: 'Tue', value: 55 },
    { day: 'Wed', value: 43 },
    { day: 'Thu', value: 72 },
    { day: 'Fri', value: 62 },
    { day: 'Sat', value: 88 },
    { day: 'Sun', value: 68 },
];

function SectionHeading({
    title,
    description,
    action,
}: {
    title: string;
    description: string;
    action?: React.ReactNode;
}) {
    return (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
                <h2 className="text-base font-semibold tracking-tight">
                    {title}
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                    {description}
                </p>
            </div>
            {action}
        </div>
    );
}

function StatCard({ stat }: { stat: (typeof stats)[number] }) {
    const Icon = stat.icon;

    return (
        <div className="rounded-xl border border-border/70 bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-center justify-between">
                <div className="flex size-10 items-center justify-center rounded-xl bg-sidebar-primary/10 text-sidebar-primary">
                    <Icon className="size-5" />
                </div>
                <span className="flex items-center gap-1 text-xs font-medium text-sidebar-primary">
                    <ArrowUpRight className="size-3.5" />
                    {stat.change}
                </span>
            </div>

            <div className="mt-5">
                <p className="text-sm text-muted-foreground">{stat.title}</p>
                <h3 className="mt-1 text-3xl font-bold tracking-tight tabular-nums">
                    {stat.value}
                </h3>
                <p className="mt-2 text-[11px] text-muted-foreground">
                    {stat.description}
                </p>
            </div>
        </div>
    );
}

export default function Dashboard() {
    const [period, setPeriod] = useState('7 days');

    return (
        <>
            <Head title="Overview - Capital360" />

            <main className="min-h-screen bg-background">
                <div className="mx-auto max-w-[1600px] space-y-8 p-4 sm:p-6 lg:p-8">
                    {/* Page heading */}
                    <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                        <div>
                            <div className="flex items-center gap-2 text-xs font-medium tracking-[0.15em] text-sidebar-primary uppercase">
                                <Radio className="size-4" />
                                Media Operations
                            </div>

                            <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                                Executive Overview
                            </h1>

                            <p className="mt-2 text-sm text-muted-foreground">
                                Your central workspace for connected media
                                operations and audience intelligence.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs text-muted-foreground">
                                <CalendarDays className="size-4" />
                                Development preview
                            </div>

                            <a
                                href="#quick-actions"
                                className="inline-flex items-center gap-2 rounded-lg bg-sidebar-primary px-4 py-2.5 text-sm font-semibold text-sidebar-primary-foreground shadow-sm transition hover:bg-sidebar-primary/90"
                            >
                                <Plus className="size-4" />
                                Quick actions
                            </a>
                        </div>
                    </section>

                    {/* Demo data notice */}
                    <div className="flex items-start gap-3 rounded-xl border border-sidebar-primary/20 bg-sidebar-primary/5 px-4 py-3">
                        <Activity className="mt-0.5 size-4 shrink-0 text-sidebar-primary" />
                        <div>
                            <p className="text-xs font-semibold text-sidebar-primary">
                                Demonstration environment
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                The figures and activities displayed below are
                                sample data for interface development. They are
                                not actual Capital FM operational statistics.
                            </p>
                        </div>
                    </div>

                    {/* Statistics */}
                    <section>
                        <SectionHeading
                            title="Platform Overview"
                            description="A snapshot of activity across the Capital360 platform."
                        />

                        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                            {stats.map((stat) => (
                                <StatCard key={stat.title} stat={stat} />
                            ))}
                        </div>
                    </section>

                    {/* Quick actions */}
                    <section id="quick-actions">
                        <SectionHeading
                            title="Quick Actions"
                            description="Shortcuts to frequently used workflows."
                        />

                        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                            {[
                                {
                                    name: 'Upload Media',
                                    detail: 'Add audio and video assets',
                                    icon: FileAudio,
                                    color: 'text-sidebar-primary bg-sidebar-primary/10',
                                },
                                {
                                    name: 'Create Content',
                                    detail: 'Start a content workflow',
                                    icon: WandSparkles,
                                    color: 'text-sidebar-primary bg-sidebar-primary/10',
                                },
                                {
                                    name: 'Create Poll',
                                    detail: 'Engage your audience',
                                    icon: MessageSquare,
                                    color: 'text-sidebar-primary bg-sidebar-primary/10',
                                },
                                {
                                    name: 'View Reports',
                                    detail: 'Explore platform analytics',
                                    icon: BarChart3,
                                    color: 'text-sidebar-primary bg-sidebar-primary/10',
                                },
                            ].map((action) => {
                                const Icon = action.icon;

                                return (
                                    <a
                                        key={action.name}
                                        href="#module-overview"
                                        className="group flex items-center gap-4 rounded-xl border border-border/70 bg-card p-4 transition hover:border-sidebar-primary/40 hover:shadow-sm"
                                    >
                                        <div
                                            className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${action.color}`}
                                        >
                                            <Icon className="size-5" />
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <p className="text-sm font-semibold">
                                                {action.name}
                                            </p>
                                            <p className="mt-1 text-xs text-muted-foreground">
                                                {action.detail}
                                            </p>
                                        </div>

                                        <ArrowRight className="size-4 text-muted-foreground transition group-hover:translate-x-1 group-hover:text-sidebar-primary" />
                                    </a>
                                );
                            })}
                        </div>
                    </section>

                    {/* Main analytics */}
                    <section className="grid gap-5 xl:grid-cols-3">
                        {/* Audience chart */}
                        <div className="rounded-xl border border-border/70 bg-card p-5 shadow-sm xl:col-span-2">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <h2 className="text-base font-semibold">
                                        Audience Engagement
                                    </h2>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        Illustrative weekly engagement trend
                                    </p>
                                </div>

                                <select
                                    value={period}
                                    onChange={(event) =>
                                        setPeriod(event.target.value)
                                    }
                                    className="rounded-lg border border-border bg-background px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-sidebar-primary"
                                >
                                    <option>7 days</option>
                                    <option>30 days</option>
                                    <option>90 days</option>
                                </select>
                            </div>

                            <div className="mt-7 flex items-end justify-between gap-2">
                                {engagement.map((item) => (
                                    <div
                                        key={item.day}
                                        className="flex flex-1 flex-col items-center gap-3"
                                    >
                                        <div className="flex h-40 w-full items-end justify-center">
                                            <div
                                                className="w-full max-w-12 rounded-t-md bg-sidebar-primary/80 transition-all duration-300 hover:bg-sidebar-primary"
                                                style={{
                                                    height: `${item.value}%`,
                                                }}
                                                title={`${item.value}% illustrative engagement`}
                                            />
                                        </div>
                                        <span className="text-[11px] text-muted-foreground">
                                            {item.day}
                                        </span>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-6 flex items-center gap-2 border-t border-border pt-4 text-xs text-muted-foreground">
                                <span className="size-2 rounded-full bg-sidebar-primary" />
                                Illustrative engagement index
                            </div>
                        </div>

                        {/* Workflow */}
                        <div
                            id="module-overview"
                            className="rounded-xl border border-border/70 bg-card p-5 shadow-sm"
                        >
                            <SectionHeading
                                title="Content Workflow"
                                description="Sample production pipeline"
                            />

                            <div className="space-y-6">
                                {workflow.map((item) => (
                                    <div key={item.name}>
                                        <div className="mb-2 flex items-center justify-between">
                                            <span className="text-sm font-medium">
                                                {item.name}
                                            </span>
                                            <span className="text-xs font-semibold text-muted-foreground tabular-nums">
                                                {item.count}
                                            </span>
                                        </div>

                                        <div className="h-2 overflow-hidden rounded-full bg-muted">
                                            <div
                                                className={`h-full rounded-full ${item.color}`}
                                                style={{
                                                    width: item.width,
                                                }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-7 rounded-lg bg-muted/60 p-3">
                                <div className="flex items-center gap-2 text-xs font-semibold">
                                    <CheckCircle2 className="size-4 text-sidebar-primary" />
                                    Production overview
                                </div>
                                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                    Workflow figures are illustrative. Actual
                                    production records will be connected in a
                                    later stage.
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Activity and modules */}
                    <section className="grid gap-5 xl:grid-cols-3">
                        {/* Activity feed */}
                        <div className="rounded-xl border border-border/70 bg-card p-5 shadow-sm xl:col-span-2">
                            <SectionHeading
                                title="Recent Activity"
                                description="Illustrative activity across media operations."
                                action={
                                    <span className="text-xs font-medium text-sidebar-primary">
                                        Sample feed
                                    </span>
                                }
                            />

                            <div className="divide-y divide-border">
                                {activities.map((activity) => {
                                    const Icon = activity.icon;

                                    return (
                                        <div
                                            key={activity.title}
                                            className="flex items-center gap-3 py-4 first:pt-0 last:pb-0"
                                        >
                                            <div
                                                className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${activity.color}`}
                                            >
                                                <Icon className="size-4" />
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-sm font-semibold">
                                                    {activity.title}
                                                </p>
                                                <p className="mt-1 text-xs text-muted-foreground">
                                                    {activity.description}
                                                </p>
                                            </div>

                                            <div className="shrink-0 text-right">
                                                <span className="text-[11px] text-muted-foreground">
                                                    {activity.time}
                                                </span>
                                                <p className="mt-1 text-[10px] font-medium">
                                                    {activity.status}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Module cards */}
                        <div className="rounded-xl border border-border/70 bg-card p-5 shadow-sm">
                            <SectionHeading
                                title="Platform Modules"
                                description="Our connected operational pillars"
                            />

                            <div className="space-y-3">
                                {[
                                    {
                                        name: 'Content Engine',
                                        description:
                                            'Production and publishing',
                                        icon: Mic2,
                                        color: 'text-sidebar-primary',
                                    },
                                    {
                                        name: 'Capital Pulse',
                                        description: 'Listener participation',
                                        icon: Headphones,
                                        color: 'text-sidebar-primary',
                                    },
                                    {
                                        name: 'Audience Intelligence',
                                        description: 'Insights and trends',
                                        icon: Activity,
                                        color: 'text-sidebar-primary',
                                    },
                                    {
                                        name: 'Analytics',
                                        description: 'Performance measurement',
                                        icon: BarChart3,
                                        color: 'text-sidebar-primary',
                                    },
                                ].map((module) => {
                                    const Icon = module.icon;

                                    return (
                                        <div
                                            key={module.name}
                                            className="flex items-center gap-3 rounded-lg border border-border/60 p-3"
                                        >
                                            <Icon
                                                className={`size-5 shrink-0 ${module.color}`}
                                            />
                                            <div>
                                                <p className="text-xs font-semibold">
                                                    {module.name}
                                                </p>
                                                <p className="mt-1 text-[11px] text-muted-foreground">
                                                    {module.description}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </section>

                    {/* Footer */}
                    <footer className="flex flex-col justify-between gap-2 border-t border-border py-5 text-xs text-muted-foreground sm:flex-row">
                        <span>
                            © {new Date().getFullYear()} Capital360. Media
                            operations and intelligence.
                        </span>
                        <span className="flex items-center gap-2">
                            <span className="size-2 rounded-full bg-sidebar-primary" />
                            Development environment
                        </span>
                    </footer>
                </div>
            </main>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Overview',
            href: dashboard(),
        },
    ],
};
