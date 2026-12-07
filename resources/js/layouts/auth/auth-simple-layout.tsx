import { Link } from '@inertiajs/react';
import { Radio } from 'lucide-react';

import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden bg-background px-5 py-12">
            <div className="pointer-events-none absolute -top-40 left-1/2 size-[400px] -translate-x-1/2 rounded-full bg-primary/5 blur-[100px]" />

            <div className="relative z-10 w-full max-w-md">
                <div className="mb-9 flex flex-col items-center">
                    <Link href="/" className="mb-7 flex items-center gap-3">
                        <div className="flex size-12 items-center justify-center rounded-2xl bg-[#101B35] text-white shadow-lg">
                            <Radio className="size-7" />
                        </div>

                        <div>
                            <p className="text-lg font-bold tracking-[0.12em]">
                                CAPITAL360
                            </p>

                            <p className="text-[10px] tracking-[0.2em] text-muted-foreground">
                                MEDIA INTELLIGENCE
                            </p>
                        </div>
                    </Link>

                    <div className="space-y-2 text-center">
                        <h1 className="text-2xl font-bold tracking-tight">
                            {title}
                        </h1>

                        <p className="text-sm leading-6 text-muted-foreground">
                            {description}
                        </p>
                    </div>
                </div>

                <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
                    {children}
                </div>

                <p className="mt-8 text-center text-xs text-muted-foreground">
                    © {new Date().getFullYear()} Capital360. All rights
                    reserved.
                </p>
            </div>
        </div>
    );
}
