import { Link, usePage } from '@inertiajs/react';
import { Mic2, Radio, Signal, Users, Video } from 'lucide-react';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSplitLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    const { name } = usePage().props;
    const isLogin = name === 'auth/login';
    const isRegister = name === 'auth/register';

    return (
        <div className="relative h-dvh w-full flex-col items-center justify-center overflow-hidden px-8 sm:px-0 lg:max-w-none lg:px-0">
            {/* Left panel: dark navy branding (desktop only) */}
            <div className="relative hidden flex-col overflow-hidden bg-sidebar p-12 text-sidebar-foreground lg:flex lg:h-full lg:w-[45%] lg:p-16">
                {/* Ambient blue gradient glow */}
                <div className="pointer-events-none absolute top-0 right-0 -z-10 h-full w-full bg-gradient-to-br from-sidebar-primary/20 via-transparent to-transparent" />
                <div className="flex h-full flex-col items-start justify-between">
                    <div>
                        <Link
                            href={home()}
                            className="mb-10 flex items-center gap-3"
                        >
                            <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary-foreground text-primary shadow-xl shadow-primary-foreground/25">
                                <Radio className="size-6" />
                            </div>
                            <div className="grid min-w-0 flex-1 text-left">
                                <span className="truncate text-sm font-bold tracking-wide">
                                    CAPITAL360
                                </span>
                                <span className="truncate text-[10px] tracking-wider text-sidebar-foreground/60">
                                    MEDIA INTELLIGENCE
                                </span>
                            </div>
                        </Link>

                        <h1 className="mb-6 text-3xl leading-tight font-bold tracking-tight text-sidebar-foreground">
                            Everything happening behind the microphone.
                        </h1>

                        <p className="mb-10 max-w-[480px] text-lg leading-relaxed text-sidebar-foreground/80">
                            Capital360 connects content production, media
                            operations, and audience intelligence into one
                            connected workspace for modern broadcasting teams.
                        </p>

                        {/* Media-inspired visual elements */}
                        <div className="mb-10 grid grid-cols-2 gap-4">
                            {[Mic2, Signal, Video, Users].map((Icon) => (
                                <div
                                    key={Icon.displayName}
                                    className="flex size-11 items-center justify-center rounded-xl border border-sidebar-border/50 bg-sidebar-accent/50 text-sidebar-primary"
                                >
                                    <Icon className="size-5" />
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="border-t border-sidebar-border/50 pt-8">
                        <p className="text-xs font-medium tracking-[0.15em] text-sidebar-foreground/60 uppercase">
                            Capital360
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-sidebar-foreground/50">
                            One platform. Connected media operations.
                        </p>
                        <div className="mt-4 flex items-center gap-2">
                            <span className="size-2 rounded-full bg-emerald-400" />
                            <span className="text-[10px] text-sidebar-foreground/50">
                                Development environment
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right panel: authentication form */}
            <div
                className={`w-full flex-col items-center justify-center bg-background p-6 lg:w-[55%] lg:p-0 ${isLogin || isRegister ? 'lg:px-16' : 'lg:px-12'}`}
            >
                <div
                    className={`mx-auto w-full sm:w-[400px] ${
                        isLogin || isRegister
                            ? 'lg:w-full lg:max-w-none'
                            : 'sm:w-[380px]'
                    }`}
                >
                    <div className="mb-8 flex flex-col items-start gap-2 sm:items-center sm:text-center">
                        <h1 className="text-xl font-medium tracking-tight">
                            {title}
                        </h1>
                        <p className="text-sm text-balance text-muted-foreground">
                            {description}
                        </p>
                    </div>
                    {children}
                </div>
            </div>
        </div>
    );
}
