import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { PlaneTakeoff } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';

export default function Register() {
  const navigate = useNavigate();
  const { register, isLoading, error } = useAuthStore();
  
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    password: '',
    phone_number: '',
    city: '',
    country: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    const success = await register(formData);
    if (success) {
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-8 bg-background relative overflow-y-auto">
      {/* Background Glow Accents */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-secondary/5 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-xl space-y-6 relative z-10 py-8">
        <div className="text-center flex flex-col items-center">
          <div className="w-14 h-14 rounded-3xl bg-primary flex items-center justify-center shadow-soft mb-4">
            <PlaneTakeoff className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-3xl font-extrabold text-primary-text tracking-tight mb-1.5">Create an Account</h1>
          <p className="text-secondary-text text-sm">Start your journey with GlobeTrotter today.</p>
        </div>

        <Card className="shadow-lg border border-border/80 rounded-3xl p-6 sm:p-8">
          <form className="space-y-5" onSubmit={handleRegister}>
            
            {error && (
              <div className="p-3.5 bg-red-50 text-red-600 rounded-2xl text-xs font-semibold border border-red-200">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label="First Name" name="first_name" value={formData.first_name} onChange={handleChange} required />
              <Input label="Last Name" name="last_name" value={formData.last_name} onChange={handleChange} required />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label="Email Address" type="email" name="email" value={formData.email} onChange={handleChange} required />
              <Input label="Password" type="password" name="password" value={formData.password} onChange={handleChange} required />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label="Phone Number" type="tel" name="phone_number" value={formData.phone_number} onChange={handleChange} />
              <Input label="City" name="city" value={formData.city} onChange={handleChange} />
            </div>
            
            <div className="grid grid-cols-1 gap-4">
              <Input label="Country" name="country" value={formData.country} onChange={handleChange} />
            </div>

            <div className="pt-2">
              <Button type="submit" className="w-full h-12 rounded-2xl text-sm font-semibold shadow-soft" disabled={isLoading}>
                {isLoading ? 'Signing Up...' : 'Sign Up'}
              </Button>
            </div>
          </form>
        </Card>

        <p className="text-center text-xs text-secondary-text font-medium">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-primary hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
