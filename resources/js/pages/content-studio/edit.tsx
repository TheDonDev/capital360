import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Clock, Mic2 } from 'lucide-react';

import InputError from '@/components/input-error';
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
    index as indexContentStudio,
    update as updateContentStudio,
} from '@/routes/content-studio';
import { cn } from '@/lib/utils';

type PageProps = {
    content: {
        id: number;
        title: string;
        content_type: string;
        programme: string | null;
        summary: string | null;
        body: string | null;
        status: string;
        priority: string;
        scheduled_at: string | null;
    };
    contentTypes: Record<string, string>;
    priorities: Record<string, string>;
    scheduledAt: string | null;
};

type FormData = {
    title: string;
    content_type: string;
    programme: string;
    summary: string;
    body: string;
    priority: string;
    scheduled_at: string;
};

export default function ContentEdit() {
    const page = usePage<PageProps>();
    const { content, contentTypes, priorities, scheduledAt } = page.props;

    const form = useForm<FormData>({
        title: content.title,
        content_type: content.content_type,
        programme: content.programme ?? '',
        summary: content.summary ?? '',
        body: content.body ?? '',
        priority: content.priority,
        scheduled_at: scheduledAt ?? '',
    });

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        form.put(updateContentStudio.url({ contentItem: content.id }), {
            preserveScroll: true,
        });
    };

    const fieldError = (field: keyof FormData) =>
        form.errors[field] as string | undefined;

    return (
        <>
            <Head title={`Edit ${content.title} - Content Studio`} />

            <div className="min-h-screen bg-background">
                <section className="mx-auto max-w-2xl p-4 sm:p-6 lg:p-8">
                    <div className="mb-6 flex flex-col gap-2 gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <div className="flex items-center gap-2 text-xs font-medium tracking-[0.15em] text-sidebar-primary uppercase">
                                <Mic2 className="size-4" />
                                Edit Content
                            </div>

                            <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
                                {content.title}
                            </h1>

                            <p className="mt-2 text-sm text-muted-foreground">
                                Update the editorial details for this content
                                item.
                            </p>
                        </div>

                        <div className="flex items-center gap-2">
                            <Link
                                href={indexContentStudio()}
                                className="inline-flex items-center gap-2 rounded-lg border border-border bg-transparent px-4 py-2.5 text-sm font-semibold text-muted-foreground transition hover:bg-muted"
                            >
                                <Clock className="size-4" />
                                Cancel
                            </Link>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            <div className="col-span-full sm:col-span-2">
                                <Label htmlFor="title">Content Title</Label>
                                <Input
                                    id="title"
                                    type="text"
                                    name="title"
                                    value={form.data.title}
                                    onChange={(event) =>
                                        form.setData(
                                            'title',
                                            event.currentTarget.value,
                                        )
                                    }
                                    required
                                    autoFocus
                                    maxLength={255}
                                    placeholder="e.g. Morning Drive Interview"
                                    className={cn(
                                        'block w-full',
                                        fieldError('title') &&
                                            'aria-invalid=true',
                                    )}
                                />
                                <InputError
                                    message={fieldError('title')}
                                    className="mt-1"
                                />
                                <p className="mt-1 text-[11px] text-muted-foreground">
                                    Maximum 255 characters.
                                </p>
                            </div>

                            <div>
                                <Label htmlFor="content_type">
                                    Content Type
                                </Label>
                                <Select
                                    name="content_type"
                                    onValueChange={(value) =>
                                        form.setData('content_type', value)
                                    }
                                    defaultValue={form.data.content_type}
                                    required
                                >
                                    <SelectTrigger
                                        id="content_type"
                                        className={cn(
                                            'w-full',
                                            fieldError('content_type') &&
                                                'aria-invalid=true',
                                        )}
                                    >
                                        <SelectValue placeholder="Select a type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {Object.entries(contentTypes).map(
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
                                <InputError
                                    message={fieldError('content_type')}
                                    className="mt-1"
                                />
                            </div>

                            <div>
                                <Label htmlFor="priority">Priority</Label>
                                <Select
                                    name="priority"
                                    onValueChange={(value) =>
                                        form.setData('priority', value)
                                    }
                                    defaultValue={form.data.priority}
                                    required
                                >
                                    <SelectTrigger
                                        id="priority"
                                        className="w-full"
                                    >
                                        <SelectValue placeholder="Select a priority" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {Object.entries(priorities).map(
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
                                <InputError
                                    message={fieldError('priority')}
                                    className="mt-1"
                                />
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            <div className="col-span-full sm:col-span-2">
                                <Label htmlFor="programme">Programme</Label>
                                <Input
                                    id="programme"
                                    type="text"
                                    name="programme"
                                    value={form.data.programme}
                                    onChange={(event) =>
                                        form.setData(
                                            'programme',
                                            event.currentTarget.value,
                                        )
                                    }
                                    maxLength={255}
                                    placeholder="e.g. Morning Drive"
                                    className={cn(
                                        'block w-full',
                                        fieldError('programme') &&
                                            'aria-invalid=true',
                                    )}
                                />
                                <InputError
                                    message={fieldError('programme')}
                                    className="mt-1"
                                />
                                <p className="mt-1 text-[11px] text-muted-foreground">
                                    Temporary free-text programme association.
                                </p>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="summary">Summary</Label>
                            <textarea
                                id="summary"
                                name="summary"
                                value={form.data.summary}
                                onChange={(event) =>
                                    form.setData(
                                        'summary',
                                        event.currentTarget.value,
                                    )
                                }
                                rows={3}
                                placeholder="Short content description"
                                className="block w-full min-w-0 rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-xs transition focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40"
                            />
                            <InputError
                                message={fieldError('summary')}
                                className="mt-1"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="body">Content Body</Label>
                            <textarea
                                id="body"
                                name="body"
                                value={form.data.body}
                                onChange={(event) =>
                                    form.setData(
                                        'body',
                                        event.currentTarget.value,
                                    )
                                }
                                rows={8}
                                placeholder="Main editorial content or production notes"
                                className="block w-full min-w-0 rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-xs transition focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40"
                            />
                            <InputError
                                message={fieldError('body')}
                                className="mt-1"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="scheduled_at">
                                Scheduled Date and Time
                            </Label>
                            <Input
                                id="scheduled_at"
                                type="datetime-local"
                                name="scheduled_at"
                                value={form.data.scheduled_at}
                                onChange={(event) =>
                                    form.setData(
                                        'scheduled_at',
                                        event.currentTarget.value,
                                    )
                                }
                                className={cn(
                                    'block w-full',
                                    fieldError('scheduled_at') &&
                                        'aria-invalid=true',
                                )}
                            />
                            <InputError
                                message={fieldError('scheduled_at')}
                                className="mt-1"
                            />
                            <p className="mt-1 text-[11px] text-muted-foreground">
                                Optional. Stored using the server timezone.
                            </p>
                        </div>

                        <div className="mt-8 flex items-center justify-end gap-2">
                            <Button type="button" variant="outline" asChild>
                                <Link href={indexContentStudio()}>Cancel</Link>
                            </Button>
                            <Button
                                type="submit"
                                disabled={form.processing}
                                className="bg-red-900 text-white shadow-sm transition hover:bg-red-900/90"
                            >
                                {form.processing ? (
                                    <span className="flex items-center gap-2">
                                        Saving…
                                    </span>
                                ) : (
                                    <span className="flex items-center gap-2">
                                        Save Changes
                                    </span>
                                )}
                            </Button>
                        </div>
                    </form>
                </section>
            </div>
        </>
    );
}
