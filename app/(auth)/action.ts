"use server";

import * as z from "zod";
import { validatedAction } from "@/lib/auth/middleware";
import { verifyPassword } from "@/lib/auth/session";
import { getUserByEmail, createUser } from "@/lib/db/queries/user";
import { setSession } from "@/lib/auth/session";
import { redirect } from 'next/navigation';
import { hashPassword } from "@/lib/auth/session";

const SignInSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6).max(100),
});

const SignUpSchema = z.object({
    username: z.string().min(3).max(50),
    name: z.string().min(1).max(100),
    email: z.string().email(),
    password: z.string().min(6).max(100),
    confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
});

export const SignIn = validatedAction(SignInSchema, async (data, formData) => {
    const { email, password } = data;

    // Get user by email
    console.log(data);
    const users = await getUserByEmail(email);
    if (users.length === 0) {
        throw new Error("Invalid email or password");
    }
    
    const user = users[0];

    const isPasswordValid = await verifyPassword(password, user.passwordHash);
    if (!isPasswordValid) {
        throw new Error("Invalid email or password");
    }
    
    await setSession(user);
    redirect('/dashboard');
});

export const SignUp = validatedAction(SignUpSchema, async (data, formData) => {
    const { username, name, email, password, confirmPassword } = data;

    // Check if user already exists by email
    const existingUsers = await getUserByEmail(email);
    if (existingUsers.length > 0) {
        throw new Error("User with this email already exists");
    }

    // Hash the password
    const passwordHash = await hashPassword(password);

    // Create new user
    const newUser = await createUser({
        username,
        name,
        email,
        passwordHash,
        role: 'user',
        isVerified: 0
    });

    // Check if user creation was successful
    if (!newUser || newUser.length === 0) {
        throw new Error("Failed to create user");
    }

    const user = newUser[0];
    
    // Set up session
    await setSession(user);
    
    // Redirect to dashboard
    redirect('/dashboard');
});