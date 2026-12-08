import { Link, usePage } from '@inertiajs/react';
import { Headphones, Mic2, Radio, Signal, Users, Video } from 'lucide-react';
import type { AuthLayoutProps } from '@/types';

const features = [
    { icon: Mic2, label: 'Content production' },
    { icon: Signal, label: 'Audience insights' },
    { icon: Video, label: 'Media management' },
    { icon: Users, label: 'Team collaboration' },
];

export default function AuthSplitLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    const { name } = usePage().props as { name?: string };

    const isLogin = name === 'auth/login';
    const isRegister = name === 'auth/register';

    return (
        <div className="min-h-svh w-full bg-background lg:flex lg:flex-row">
            {/* Left branding panel: hidden on mobile, ~45% on desktop */}
            <aside className="relative hidden min-h-svh overflow-hidden bg-sidebar text-sidebar-foreground lg:flex lg:w-[45%] lg:flex-col lg:justify-between lg:p-12 xl:p-16">
                <div className="pointer-events-none absolute -top-40 -right-40 size-[500px] rounded-full bg-sidebar-primary/20 blur-[100px]" />
                <div className="pointer-events-none absolute -bottom-40 -left-40 size-[400px] rounded-full bg-sidebar-accent/20 blur-[100px]" />

                <div className="relative z-10">
                    <Link href="/" className="inline-flex items-center gap-3">
                        <div className="flex size-12 items-center justify-center rounded-2xl bg-sidebar-primary text-sidebar-primary-foreground shadow-lg">
                            <Radio className="size-7" />
                        </div>

                        <div>
                            <p className="text-lg font-bold tracking-[0.12em]">
                                CAPITAL360
                            </p>
                            <p className="text-[10px] tracking-[0.24em] text-sidebar-foreground/70">
                                MEDIA INTELLIGENCE
                            </p>
                        </div>
                    </Link>
                </div>

                <div className="relative z-10 my-16 max-w-xl">
                    <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-sidebar-border/30 bg-sidebar-accent/50 px-4 py-2 text-xs font-medium text-sidebar-primary">
                        <span className="size-2 rounded-full bg-sidebar-primary" />
                        Connected media operations
                    </div>

                    <h1 className="text-4xl leading-[1.15] font-bold tracking-tight xl:text-5xl">
                        Everything happening
                        <span className="block text-sidebar-primary">
                            behind the microphone.
                        </span>
                    </h1>

                    <p className="mt-6 max-w-lg text-base leading-8 text-sidebar-foreground/80">
                        Connect content production, media operations and
                        audience intelligence in one powerful workspace.
                    </p>

                    <div className="mt-12 grid grid-cols-2 gap-4">
                        {features.map(({ icon: Icon, label }) => (
                            <div
                                key={label}
                                className="flex items-center gap-3 rounded-xl border border-sidebar-border/30 bg-sidebar-accent/30 p-4"
                            >
                                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary/20 text-sidebar-primary">
                                    <Icon className="size-5" />
                                </div>

                                <span className="text-sm font-medium text-sidebar-foreground/90">
                                    {label}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="relative z-10 border-t border-sidebar-border/30 pt-6">
                    <div className="flex items-center gap-2 text-sm text-sidebar-foreground/70">
                        <Headphones className="size-4 text-sidebar-primary" />
                        <span>One platform. Connected media operations.</span>
                    </div>

                    <p className="mt-3 text-xs text-sidebar-foreground/50">
                        Capital360 Development Environment
                    </p>
                </div>
            </aside>

            {/* Right authentication panel: full on mobile, ~55% on desktop */}
            <main className="flex min-h-svh flex-1 flex-col bg-background lg:w-[55%]">
                <div className="flex flex-1 flex-col items-center justify-center px-5 py-10 sm:px-8 lg:px-12 xl:px-20">
                    {/* Mobile branding */}
                    <Link
                        href="/"
                        className="mb-10 flex items-center gap-3 lg:hidden"
                    >
                        <div className="flex size-10 items-center justify-center rounded-2xl bg-sidebar text-sidebar-primary-foreground shadow-lg">
                            <Radio className="size-6" />
                        </div>

                        <div>
                            <p className="text-base font-bold tracking-wider text-sidebar-foreground">
                                CAPITAL360
                            </p>
                            <p className="text-[9px] tracking-[0.2em] text-sidebar-foreground/60">
                                MEDIA INTELLIGENCE
                            </p>
                        </div>
                    </Link>

                    <div className="w-full max-w-md">
                        <div className="mb-8">
                            <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-sidebar-primary uppercase">
                                {isLogin
                                    ? 'Welcome back'
                                    : isRegister
                                      ? 'Get started'
                                      : 'Account security'}
                            </p>

                            <h2 className="text-3xl font-bold tracking-tight text-foreground">
                                {title}
                            </h2>

                            <p className="mt-2 text-sm leading-6 text-muted-foreground">
                                {description}
                            </p>
                        </div>

                        {children}
                    </div>
                </div>

                <footer className="px-6 py-5 text-center text-xs text-muted-foreground">
                    © {new Date().getFullYear()} Capital360. All rights
                    reserved.
                </footer>
            </main>
        </div>
    );
}
