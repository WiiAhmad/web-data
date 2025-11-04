import { Suspense } from 'react';
import AuthPage from '../auth';

export default function SignUpPage() {
  return (
    <Suspense>
      <AuthPage mode="signup" />
    </Suspense>
  );
}