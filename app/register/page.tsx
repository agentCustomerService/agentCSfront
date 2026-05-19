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

export default function RegisterPage() {
  const { register, user, isAuthenticated, isInitialized } = useAuth();
  const router = useRouter();

  // Form Fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [role, setRole] = useState<'Customer' | 'RestaurantOwner'>('Customer');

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
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters long';
    }

    if (!firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }

    if (!lastName.trim()) {
      newErrors.lastName = 'Last name is required';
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
      await register({
        email,
        password,
        firstName,
        lastName,
        role,
      });

      setFormSuccess('Registration successful! Redirecting to login...');
      
      // Redirect after 2 seconds to let them see the success message
      setTimeout(() => {
        router.push('/login');
      }, 2000);
    } catch (err: unknown) {
      const error = err as ApiResponseError;
      if (error instanceof ApiResponseError) {
        if (error.errors) {
          // Flatten field-level validation errors from ASP.NET Core
          const apiFieldErrors: Record<string, string> = {};
          Object.entries(error.errors).forEach(([key, messages]) => {
            // Map keys like "Email", "Password" to lowercase counterparts if needed
            const formattedKey = key.charAt(0).toLowerCase() + key.slice(1);
            apiFieldErrors[formattedKey] = messages[0];
          });
          setErrors(apiFieldErrors);
          setFormError('Please correct the highlighted errors.');
        } else {
          setFormError(error.message);
        }
      } else {
        setFormError('Failed to register. Please check your connection and try again.');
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
            title="Create an Account"
            description="Sign up for a talabat account to explore exquisite menus or host your restaurant."
            error={formError}
            success={formSuccess}
            footer={
              <p>
                Already have an account?{' '}
                <Link
                  href="/login"
                  className="font-semibold text-orange-600 hover:text-orange-500 dark:text-orange-400 dark:hover:text-orange-300 transition-colors"
                >
                  Sign In
                </Link>
              </p>
            }
          >
            <form onSubmit={handleSubmit} className="space-y-5 text-left">
              {/* Name Fields (Grid) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="First Name"
                  placeholder="John"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  error={errors.firstName}
                  disabled={isSubmitting || !!formSuccess}
                  required
                />
                <Input
                  label="Last Name"
                  placeholder="Doe"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  error={errors.lastName}
                  disabled={isSubmitting || !!formSuccess}
                  required
                />
              </div>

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
              <Input
                label="Password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={errors.password}
                helperText="Must be at least 6 characters"
                disabled={isSubmitting || !!formSuccess}
                required
              />

              {/* Role Selection */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-400">
                  Select Your Account Role
                </label>
                
                <div className="grid grid-cols-2 gap-3">
                  {/* Customer Option */}
                  <label
                    className={`
                      flex flex-col items-center justify-center p-3.5 rounded-2xl border-2 cursor-pointer text-center select-none transition-all duration-200
                      ${
                        role === 'Customer'
                          ? 'border-orange-600 bg-orange-50/50 dark:border-orange-500 dark:bg-orange-950/20 text-orange-700 dark:text-orange-300 font-bold'
                          : 'border-slate-100 hover:border-slate-200 dark:border-zinc-900 dark:hover:border-zinc-800 text-slate-500 dark:text-zinc-400'
                      }
                      ${isSubmitting || formSuccess ? 'pointer-events-none opacity-50' : ''}
                    `}
                  >
                    <input
                      type="radio"
                      name="role"
                      value="Customer"
                      checked={role === 'Customer'}
                      onChange={() => setRole('Customer')}
                      className="sr-only"
                    />
                    <svg
                      className="w-6 h-6 mb-1.5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                      />
                    </svg>
                    <span className="text-xs">Customer</span>
                  </label>

                  {/* Restaurant Owner Option */}
                  <label
                    className={`
                      flex flex-col items-center justify-center p-3.5 rounded-2xl border-2 cursor-pointer text-center select-none transition-all duration-200
                      ${
                        role === 'RestaurantOwner'
                          ? 'border-orange-600 bg-orange-50/50 dark:border-orange-500 dark:bg-orange-950/20 text-orange-700 dark:text-orange-300 font-bold'
                          : 'border-slate-100 hover:border-slate-200 dark:border-zinc-900 dark:hover:border-zinc-800 text-slate-500 dark:text-zinc-400'
                      }
                      ${isSubmitting || formSuccess ? 'pointer-events-none opacity-50' : ''}
                    `}
                  >
                    <input
                      type="radio"
                      name="role"
                      value="RestaurantOwner"
                      checked={role === 'RestaurantOwner'}
                      onChange={() => setRole('RestaurantOwner')}
                      className="sr-only"
                    />
                    <svg
                      className="w-6 h-6 mb-1.5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                      />
                    </svg>
                    <span className="text-xs">Owner</span>
                  </label>
                </div>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                fullWidth
                isLoading={isSubmitting}
                disabled={!!formSuccess}
                className="mt-2 text-sm shadow-md"
              >
                Sign Up
              </Button>
            </form>
          </FormWrapper>
        </div>
      </main>
    </div>
  );
}
