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

export default function AuthPage({ mode = 'signin' }: { mode: 'signin' | 'signup' }) {
  const isSignIn = mode === 'signin'
  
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
          <form>
            <FieldGroup>
              {!isSignIn && (
                <Field>
                  <FieldLabel htmlFor="name">Full Name</FieldLabel>
                  <Input id="name" type="text" placeholder="John Doe" required />
                </Field>
              )}
              
              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  placeholder="m@example.com"
                  required
                />
              </Field>
              
              <Field>
                {isSignIn ? (
                  <div className="flex items-center">
                    <FieldLabel htmlFor="password">Password</FieldLabel>
                    <a
                      href="#"
                      className="ml-auto text-sm underline-offset-4 hover:underline"
                    >
                      Forgot your password?
                    </a>
                  </div>
                ) : (
                  <Field className="grid grid-cols-2 gap-4">
                    <div>
                      <FieldLabel htmlFor="password">Password</FieldLabel>
                      <Input id="password" type="password" required />
                    </div>
                    <div>
                      <FieldLabel htmlFor="confirm-password">
                        Confirm Password
                      </FieldLabel>
                      <Input id="confirm-password" type="password" required />
                    </div>
                  </Field>
                )}
                {isSignIn ? (
                  <Input id="password" type="password" required />
                ) : (
                  <FieldDescription>
                    Must be at least 8 characters long.
                  </FieldDescription>
                )}
              </Field>
              
              <Field>
                <Button type="submit">
                  {isSignIn ? 'Login' : 'Create Account'}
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
