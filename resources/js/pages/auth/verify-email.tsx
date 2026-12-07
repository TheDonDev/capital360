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

            <div className="space-y-6 text-center">
                <div className="flex items-center justify-center gap-2">
                    <div className="flex size-12 items-center justify-center rounded-xl bg-[#0B1220]/10 text-[#2563EB]">
                        <Mail className="size-6" />
                    </div>
                    <div>
                        <h2 className="text-lg font-semibold tracking-tight">
                            Verify your email
                        </h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Please verify your email address by clicking on the
                            link we just emailed to you.
                        </p>
                    </div>
                </div>

                {status === 'verification-link-sent' && (
                    <div className="mb-4 text-center text-sm font-medium text-green-600">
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
                                className="w-full bg-[#0B1220] text-white hover:bg-[#111C31] sm:w-auto"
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
        </>
    );
}

VerifyEmail.layout = {
    title: 'Email verification',
    description:
        'Please verify your email address by clicking on the link we just emailed to you.',
};
