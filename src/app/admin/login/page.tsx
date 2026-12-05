'use client';

import { Suspense } from 'react';
import LoginForm from './LoginForm';

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12" />}>
      <LoginForm />
    </Suspense>
  );
}