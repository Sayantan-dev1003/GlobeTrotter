import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/useAuthStore';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import MyTrips from './pages/MyTrips';
import CreateTrip from './pages/CreateTrip';
import DetailedViewItinerary from './pages/DetailedViewItinerary';
import ViewItinerary from './pages/ViewItinerary';
import Settings from './pages/Settings';
import YourItineraries from './pages/YourItineraries';
import PublicItineraries from './pages/PublicItineraries';
import PublicSharedTrip from './pages/PublicSharedTrip';
import Budget from './pages/Budget';

function App() {
  const { checkAuth, isCheckingAuth } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Block rendering until we know the auth state — prevents full-page flash/re-render
  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-secondary-text text-sm font-medium">Loading GlobeTrotter…</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/trips" element={<MyTrips />} />
        <Route path="/trips/create" element={<CreateTrip />} />
        <Route path="/trips/:id/build" element={<DetailedViewItinerary />} />
        <Route path="/trips/:id" element={<ViewItinerary />} />
        <Route path="/shared-itineraries" element={<YourItineraries />} />
        <Route path="/public-itineraries" element={<PublicItineraries />} />
        <Route path="/share/:shareToken" element={<PublicSharedTrip />} />
        <Route path="/public/trips/:id" element={<DetailedViewItinerary isPublicMode={true} />} />
        <Route path="/budget" element={<Budget />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </Router>
  );
}

export default App;
