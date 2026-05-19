'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { FormWrapper } from '@/components/ui/FormWrapper';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Navbar } from '@/components/Navbar';
import { ApiResponseError } from '@/lib/api';

export default function LoginPage() {
  const { login, user, isAuthenticated, isInitialized } = useAuth();
  const router = useRouter();

  // Form Fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Form State
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // If already logged in, redirect to Dashboard or Customer Home
  useEffect(() => {
    if (isInitialized && isAuthenticated) {
      if (user?.role === 'RestaurantOwner') {
        router.push('/owner');
      } else {
        router.push('/');
      }
    }
  }, [isAuthenticated, isInitialized, user, router]);

  // Client-side Validation
  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    // Validate inputs
    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      const loggedUser = await login({
        email,
        password,
      });

      setFormSuccess('Login successful! Redirecting...');
      
      // Redirect to correct dashboard based on role
      setTimeout(() => {
        if (loggedUser?.user?.role === 'RestaurantOwner') {
          router.push('/owner');
        } else {
          router.push('/');
        }
      }, 1000);
    } catch (err: unknown) {
      const error = err as ApiResponseError;
      if (error instanceof ApiResponseError) {
        if (error.errors) {
          // General validation dictionary
          const apiFieldErrors: Record<string, string> = {};
          Object.entries(error.errors).forEach(([key, messages]) => {
            const formattedKey = key.charAt(0).toLowerCase() + key.slice(1);
            apiFieldErrors[formattedKey] = messages[0];
          });
          setErrors(apiFieldErrors);
          setFormError('Please correct the highlighted errors.');
        } else {
          setFormError(error.message);
        }
      } else {
        setFormError('Failed to sign in. Please verify your credentials and connection.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      <main className="flex-1 flex items-center justify-center py-16 px-4 bg-gradient-to-tr from-slate-50 via-slate-100 to-orange-50/20 dark:from-zinc-950 dark:via-zinc-900 dark:to-orange-950/10">
        <div className="w-full max-w-md">
          <FormWrapper
            title="Welcome Back"
            description="Sign in to your talabat account to manage your reservations or orders."
            error={formError}
            success={formSuccess}
            footer={
              <p>
                {"Don't have an account?"}{' '}
                <Link
                  href="/register"
                  className="font-semibold text-orange-600 hover:text-orange-500 dark:text-orange-400 dark:hover:text-orange-300 transition-colors"
                >
                  Sign Up
                </Link>
              </p>
            }
          >
            <form onSubmit={handleSubmit} className="space-y-5 text-left">
              {/* Email Input */}
              <Input
                label="Email Address"
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={errors.email}
                disabled={isSubmitting || !!formSuccess}
                required
              />

              {/* Password Input */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-400">
                    Password
                  </label>
                  <a
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      setFormError('Password recovery is under construction in this phase.');
                    }}
                    className="text-xs font-semibold text-orange-600 hover:text-orange-500 dark:text-orange-400 dark:hover:text-orange-300 transition-colors"
                  >
                    Forgot Password?
                  </a>
                </div>
                <Input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  error={errors.password}
                  disabled={isSubmitting || !!formSuccess}
                  required
                />
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                fullWidth
                isLoading={isSubmitting}
                disabled={!!formSuccess}
                className="mt-2 text-sm shadow-md"
              >
                Sign In
              </Button>
            </form>
          </FormWrapper>
        </div>
      </main>
    </div>
  );
}
