import { Suspense } from 'react';
import AuthPage from '../auth';

export default function SignInPage() {
  return (
    <Suspense>
      <AuthPage mode="signin" />
    </Suspense>
  );
}