import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { PlaneTakeoff } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const { login, isLoading, error } = useAuthStore();

  const handleLogin = async (e) => {
    e.preventDefault();
    const success = await login(email, password);
    if (success) {
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-8 bg-background relative overflow-hidden">
      {/* Background Glow Accents */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-secondary/5 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md space-y-6 relative z-10 py-6">
        <div className="text-center flex flex-col items-center">
          <div className="w-14 h-14 rounded-3xl bg-primary flex items-center justify-center shadow-soft mb-4">
            <PlaneTakeoff className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-3xl font-extrabold text-primary-text tracking-tight mb-1.5">Welcome to GlobeTrotter</h1>
          <p className="text-secondary-text text-sm">Plan your next adventure with ease.</p>
        </div>

        <Card className="shadow-lg border border-border/80 rounded-3xl p-6 sm:p-8">
          <form className="space-y-5" onSubmit={handleLogin}>
            
            {error && (
              <div className="p-3.5 bg-red-50 text-red-600 rounded-2xl text-xs font-semibold border border-red-200">
                {error}
              </div>
            )}

            <Input 
              label="Email Address" 
              type="email" 
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            
            <div className="space-y-1.5">
              <Input 
                label="Password" 
                type="password" 
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <div className="flex justify-end pt-1">
                <a href="#" className="text-xs font-semibold text-primary hover:underline">
                  Forgot password?
                </a>
              </div>
            </div>

            <Button type="submit" className="w-full h-12 rounded-2xl text-sm font-semibold shadow-soft mt-2" disabled={isLoading}>
              {isLoading ? 'Signing In...' : 'Sign In'}
            </Button>
          </form>
        </Card>

        <p className="text-center text-xs text-secondary-text font-medium">
          Don't have an account?{' '}
          <Link to="/register" className="font-bold text-primary hover:underline">
            Create an Account
          </Link>
        </p>
      </div>
    </div>
  );
}
