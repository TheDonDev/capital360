import { usePage } from '@inertiajs/react';
import AuthSimpleLayout from '@/layouts/auth/auth-simple-layout';
import AuthSplitLayout from '@/layouts/auth/auth-split-layout';
import type { AuthLayoutProps } from '@/types';

export default function AuthLayout({
    title = '',
    description = '',
    children,
}: AuthLayoutProps) {
    const { name } = usePage().props as { name?: string };
    const isSplit = name === 'auth/login' || name === 'auth/register';
    const AuthLayoutTemplate = isSplit ? AuthSplitLayout : AuthSimpleLayout;

    return (
        <AuthLayoutTemplate title={title} description={description}>
            {children}
        </AuthLayoutTemplate>
    );
}
