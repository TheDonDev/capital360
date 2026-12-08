import { Radio } from 'lucide-react';

export default function AppLogo() {
    return (
        <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground shadow-lg shadow-sidebar-primary/20">
                <Radio className="size-5" />
            </div>

            <div className="grid min-w-0 flex-1 text-left">
                <span className="truncate text-sm font-bold tracking-wide text-sidebar-foreground">
                    CAPITAL360
                </span>
                <span className="truncate text-[10px] tracking-wider text-sidebar-foreground/50">
                    MEDIA INTELLIGENCE
                </span>
            </div>
        </div>
    );
}
