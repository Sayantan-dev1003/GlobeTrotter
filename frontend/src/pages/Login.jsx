import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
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
    <div className="min-h-screen flex">
      {/* Left side - Image */}
      <div className="hidden lg:block lg:w-1/2 bg-gray-200 relative">
        <div className="absolute inset-0 bg-primary/20 mix-blend-multiply" />
        {/* Placeholder for Destination Image */}
        <div className="absolute inset-0 flex items-center justify-center text-white/50 text-2xl font-semibold">
          Destination Image
        </div>
      </div>

      {/* Right side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-primary-text mb-2">Welcome to GlobeTrotter</h1>
            <p className="text-secondary-text">Plan your next adventure with ease.</p>
          </div>

          <Card className="mt-8">
            <form className="space-y-6" onSubmit={handleLogin}>
              
              {error && (
                <div className="p-3 bg-red-50 text-red-600 rounded-xl text-sm">
                  {error}
                </div>
              )}

              <Input 
                label="Username (email)" 
                type="email" 
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              
              <div className="space-y-2">
                <Input 
                  label="Password" 
                  type="password" 
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <div className="flex justify-end">
                  <a href="#" className="text-sm font-medium text-secondary hover:text-teal-700">
                    Forgot password?
                  </a>
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? 'Signing In...' : 'Sign In'}
              </Button>
            </form>
          </Card>

          <p className="text-center text-sm text-secondary-text">
            Don't have an account?{' '}
            <Link to="/register" className="font-medium text-secondary hover:text-teal-700">
              Create an Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
