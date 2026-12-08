import { Form, Head } from '@inertiajs/react';
import { ArrowRight, UserPlus } from 'lucide-react';

import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';

import { login } from '@/routes';
import { store } from '@/routes/register';

type Props = {
    passwordRules: string;
};

export default function Register({ passwordRules }: Props) {
    return (
        <>
            <Head title="Create your account" />

            <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
                <div className="mb-6 flex items-center gap-3 rounded-lg border border-border bg-muted/40 p-4">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <UserPlus className="size-5" />
                    </div>

                    <div>
                        <p className="text-sm font-semibold text-foreground">
                            Join the Capital360 workspace
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                            Create your account to get started.
                        </p>
                    </div>
                </div>

                <Form
                    {...store.form()}
                    resetOnSuccess={['password', 'password_confirmation']}
                    disableWhileProcessing
                    className="flex flex-col gap-5"
                >
                    {({ processing, errors }) => (
                        <>
                            <div className="grid gap-2">
                                <Label htmlFor="name">Full name</Label>

                                <Input
                                    id="name"
                                    type="text"
                                    name="name"
                                    required
                                    autoFocus
                                    autoComplete="name"
                                    placeholder="Enter your full name"
                                />

                                <InputError
                                    message={errors.name}
                                    className="mt-2"
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="email">Email address</Label>

                                <Input
                                    id="email"
                                    type="email"
                                    name="email"
                                    required
                                    autoComplete="email"
                                    placeholder="you@example.com"
                                />

                                <InputError message={errors.email} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="password">Password</Label>

                                <PasswordInput
                                    id="password"
                                    name="password"
                                    required
                                    autoComplete="new-password"
                                    placeholder="Create a password"
                                    passwordrules={passwordRules}
                                />

                                <InputError message={errors.password} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="password_confirmation">
                                    Confirm password
                                </Label>

                                <PasswordInput
                                    id="password_confirmation"
                                    name="password_confirmation"
                                    required
                                    autoComplete="new-password"
                                    placeholder="Enter your password again"
                                    passwordrules={passwordRules}
                                />

                                <InputError
                                    message={errors.password_confirmation}
                                />
                            </div>

                            <Button
                                type="submit"
                                className="mt-2 h-11 w-full"
                                disabled={processing}
                                data-test="register-user-button"
                            >
                                {processing ? (
                                    <>
                                        <Spinner className="size-4" />
                                        Creating account...
                                    </>
                                ) : (
                                    <>
                                        Create your account
                                        <ArrowRight className="ml-2 size-4" />
                                    </>
                                )}
                            </Button>

                            <p className="text-center text-sm text-muted-foreground">
                                Already have an account?{' '}
                                <TextLink
                                    href={login()}
                                    className="font-semibold text-sidebar-primary"
                                >
                                    Sign in
                                </TextLink>
                            </p>
                        </>
                    )}
                </Form>
            </div>

            <p className="mt-7 text-center text-xs leading-5 text-muted-foreground">
                Your account information will be handled securely.
            </p>
        </>
    );
}

Register.layout = {
    title: 'Create your account',
    description:
        'Set up your Capital360 account using your name, email and password.',
};
