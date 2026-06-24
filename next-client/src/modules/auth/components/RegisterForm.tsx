'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/authStore';
import { Button, Input } from '@/design-system';

export function RegisterForm() {
  const router = useRouter();
  const { register } = useAuthStore();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'buyer' as 'buyer' | 'creator',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const passwordChecks = [
    { label: 'At least 12 characters', met: formData.password.length >= 12 },
    { label: 'Uppercase letter (A-Z)', met: /[A-Z]/.test(formData.password) },
    { label: 'Lowercase letter (a-z)', met: /[a-z]/.test(formData.password) },
    { label: 'Number (0-9)', met: /[0-9]/.test(formData.password) },
    { label: 'Special character (!@#$...)', met: /[^A-Za-z0-9]/.test(formData.password) },
  ];
  const passedChecks = passwordChecks.filter((c) => c.met).length;
  const allChecksPassed = passedChecks === passwordChecks.length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!allChecksPassed) {
      setError('Please meet all password requirements.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await register(formData.email, formData.password, formData.name, formData.role);
      if (formData.role === 'creator') {
        router.push('/dashboard/creator/onboarding');
      } else {
        router.push('/');
      }
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'response' in err
          ? (err as { response?: { data?: { error?: string } } }).response?.data?.error
          : undefined;
      setError(msg || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-display font-bold text-neutral-900 mb-2">Create Account</h1>
        <p className="text-neutral-600">Join Flowbites Marketplace</p>
      </div>

      <div className="bg-white rounded-lg shadow-md p-8">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Full Name"
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="John Doe"
            required
          />

          <Input
            label="Email"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="you@example.com"
            required
          />

          <div>
            <Input
              label="Password"
              type={showPassword ? 'text' : 'password'}
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder="••••••••"
              minLength={12}
              required
              rightIcon={
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-neutral-400 hover:text-neutral-600 transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              }
            />
            {formData.password.length > 0 && (
              <div className="mt-2 space-y-1.5">
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1.5 bg-neutral-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        allChecksPassed
                          ? 'bg-green-500'
                          : passedChecks >= 3
                            ? 'bg-yellow-500'
                            : 'bg-red-500'
                      }`}
                      style={{ width: `${(passedChecks / passwordChecks.length) * 100}%` }}
                    />
                  </div>
                  <span className={`text-xs font-medium whitespace-nowrap ${
                    allChecksPassed ? 'text-green-600' : passedChecks >= 3 ? 'text-yellow-600' : 'text-red-500'
                  }`}>
                    {allChecksPassed ? 'Strong' : passedChecks >= 3 ? 'Medium' : 'Weak'}
                  </span>
                </div>
                <ul className="space-y-0.5">
                  {passwordChecks.map((check) => (
                    <li key={check.label} className="flex items-center gap-1.5 text-xs">
                      {check.met ? (
                        <svg className="h-3.5 w-3.5 text-green-500 shrink-0" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      ) : (
                        <svg className="h-3.5 w-3.5 text-neutral-300 shrink-0" viewBox="0 0 20 20" fill="currentColor">
                          <circle cx="10" cy="10" r="4" />
                        </svg>
                      )}
                      <span className={check.met ? 'text-green-600' : 'text-neutral-500'}>{check.label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">I want to</label>
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant="ghost"
                type="button"
                onClick={() => setFormData({ ...formData, role: 'buyer' })}
                className={`!flex-col !p-3 sm:!p-4 !border-2 !rounded-lg !text-center !transition-colors !h-auto ${
                  formData.role === 'buyer'
                    ? '!border-primary-500 !bg-primary-50'
                    : '!border-neutral-200 hover:!border-neutral-300'
                }`}
              >
                <div className="font-semibold text-sm sm:text-base">Buy Templates</div>
                <div className="text-xs sm:text-sm text-neutral-600">Browse & purchase</div>
              </Button>
              <Button
                variant="ghost"
                type="button"
                onClick={() => setFormData({ ...formData, role: 'creator' })}
                className={`!flex-col !p-3 sm:!p-4 !border-2 !rounded-lg !text-center !transition-colors !h-auto ${
                  formData.role === 'creator'
                    ? '!border-primary-500 !bg-primary-50'
                    : '!border-neutral-200 hover:!border-neutral-300'
                }`}
              >
                <div className="font-semibold text-sm sm:text-base">Sell Templates</div>
                <div className="text-xs sm:text-sm text-neutral-600">Earn from your work</div>
              </Button>
            </div>
          </div>

          {error && (
            <div className="text-sm text-error bg-error-light p-3 rounded-lg">{error}</div>
          )}

          <Button type="submit" className="w-full" size="lg" isLoading={loading}>
            Create Account
          </Button>
        </form>

        <div className="mt-6 text-center text-sm">
          <span className="text-neutral-600">Already have an account? </span>
          <Link href="/login" className="text-primary-600 hover:text-primary-700 font-medium">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
