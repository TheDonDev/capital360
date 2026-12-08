// Components
import { Form, Head } from '@inertiajs/react';
import { Mail } from 'lucide-react';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { logout } from '@/routes';
import { send } from '@/routes/verification';

export default function VerifyEmail({ status }: { status?: string }) {
    return (
        <>
            <Head title="Email verification" />

            <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
                <div className="space-y-6 text-center">
                    <div className="flex items-center justify-center gap-2">
                        <div className="flex size-12 items-center justify-center rounded-xl bg-sidebar-primary/10 text-sidebar-primary">
                            <Mail className="size-6" />
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold tracking-tight text-foreground">
                                Verify your email
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Please verify your email address by clicking on
                                the link we just emailed to you.
                            </p>
                        </div>
                    </div>

                    {status === 'verification-link-sent' && (
                        <div className="mb-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700 dark:border-green-900 dark:bg-green-950/30 dark:text-green-400">
                            A new verification link has been sent to the email
                            address you provided during registration.
                        </div>
                    )}

                    <Form {...send.form()} className="space-y-6">
                        {({ processing }) => (
                            <>
                                <Button
                                    disabled={processing}
                                    variant="secondary"
                                    className="w-full sm:w-auto"
                                >
                                    {processing && <Spinner />}
                                    Resend verification email
                                </Button>

                                <TextLink
                                    href={logout()}
                                    className="mx-auto block text-sm text-muted-foreground"
                                >
                                    Log out
                                </TextLink>
                            </>
                        )}
                    </Form>
                </div>
            </div>
        </>
    );
}

VerifyEmail.layout = {
    title: 'Email verification',
    description:
        'Please verify your email address by clicking on the link we just emailed to you.',
};
