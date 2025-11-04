"use client";

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { useActionState } from 'react';
import { ActionState } from '@/lib/auth/middleware';
import { SignIn, SignUp } from '@/app/(auth)/action';


export default function AuthPage({ mode = 'signin' }: { mode: 'signin' | 'signup' }) {
  const isSignIn = mode === 'signin';
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    mode === 'signin' ? SignIn : SignUp,
    {error: ''}
  );

  return (
    <div className={cn("min-h-screen flex items-center justify-center p-4")}>
      <div className="w-full max-w-md">
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-xl">
            {isSignIn ? 'Welcome back' : 'Create your account'}
          </CardTitle>
          <CardDescription>
            {isSignIn
              ? 'Login with your account'
              : 'Enter your email below to create your account'
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={formAction}>
            <FieldGroup>
              {!isSignIn && (
                <>
                  <Field>
                    <FieldLabel htmlFor="username">Username</FieldLabel>
                    <Input id="username" name="username" type="text" placeholder="johndoe" required />
                    <FieldDescription>Choose a unique username (3-50 characters)</FieldDescription>
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="name">Full Name</FieldLabel>
                    <Input id="name" name="name" type="text" placeholder="John Doe" required />
                  </Field>
                </>
              )}
              
              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="m@example.com"
                  required
                />
              </Field>
              
              <Field>
                {isSignIn ? (
                  <>
                    <div className="flex items-center">
                      <FieldLabel htmlFor="password">Password</FieldLabel>
                      <a
                        href="#"
                        className="ml-auto text-sm underline-offset-4 hover:underline"
                      >
                        Forgot your password?
                      </a>
                    </div>
                    <Input id="password" name="password" type="password" required />
                  </>
                ) : (
                  <>
                    <Field className="grid grid-cols-2 gap-4">
                      <div>
                        <FieldLabel htmlFor="password">Password</FieldLabel>
                        <Input id="password" name="password" type="password" required />
                      </div>
                      <div>
                        <FieldLabel htmlFor="confirm-password">
                          Confirm Password
                        </FieldLabel>
                        <Input id="confirm-password" name="confirmPassword" type="password" required />
                      </div>
                    </Field>
                    <FieldDescription>
                      Must be at least 8 characters long.
                    </FieldDescription>
                  </>
                )}
              </Field>
              
              {state.error && (
                <Field>
                  <FieldDescription className="text-red-600">
                    {state.error}
                  </FieldDescription>
                </Field>
              )}
              
              <Field>
                <Button type="submit" disabled={pending}>
                  {pending ? 'Processing...' : (isSignIn ? 'Login' : 'Create Account')}
                </Button>
                <FieldDescription className="text-center">
                  {isSignIn ? (
                    <>
                      Don't have an account? <a href="/sign-up">Sign up</a>
                    </>
                  ) : (
                    <>
                      Already have an account? <a href="/sign-in">Sign in</a>
                    </>
                  )}
                </FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
      {/* <FieldDescription className="px-6 text-center">
        By clicking continue, you agree to our <a href="#">Terms of Service</a>{" "}
        and <a href="#">Privacy Policy</a>.
      </FieldDescription> */}
    </div>
  </div>
  )
}
