import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { Camera } from 'lucide-react';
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
    <div className="min-h-screen flex">
      {/* Left side - Image */}
      <div className="hidden lg:block lg:w-1/2 bg-gray-200 relative">
        <div className="absolute inset-0 bg-secondary/20 mix-blend-multiply" />
        <div className="absolute inset-0 flex items-center justify-center text-white/50 text-2xl font-semibold">
          Destination Image
        </div>
      </div>

      {/* Right side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-background overflow-y-auto">
        <div className="w-full max-w-xl space-y-8 py-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-primary-text mb-2">Create an Account</h1>
            <p className="text-secondary-text">Start your journey with GlobeTrotter today.</p>
          </div>

          <Card className="mt-8">
            <form className="space-y-6" onSubmit={handleRegister}>
              
              {error && (
                <div className="p-3 bg-red-50 text-red-600 rounded-xl text-sm">
                  {error}
                </div>
              )}

              {/* Photo Upload Placeholder */}
              <div className="flex justify-center mb-6">
                <div className="w-24 h-24 rounded-full border-2 border-dashed border-border flex items-center justify-center bg-gray-50 text-secondary-text hover:bg-gray-100 cursor-pointer transition-colors">
                  <div className="flex flex-col items-center">
                    <Camera className="w-6 h-6 mb-1" />
                    <span className="text-xs">Photo</span>
                  </div>
                </div>
              </div>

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
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? 'Signing Up...' : 'Sign Up'}
                </Button>
              </div>
            </form>
          </Card>

          <p className="text-center text-sm text-secondary-text">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-secondary hover:text-teal-700">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
