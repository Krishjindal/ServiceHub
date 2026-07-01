import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Heart, Calendar, Clock, ArrowRight } from 'lucide-react';
import api from '../services/api';
import Loader from '../components/Loader';

interface Booking {
  id: string;
  provider_name: string;
  service_category: string;
  date: string;
  time: string;
  price: number;
  status: string;
  created_at: string;
}

export const CustomerDashboard: React.FC = () => {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState<any[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loadingFavs, setLoadingFavs] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      // 1. Fetch Favorites
      try {
        const response = await api.get('/customers/favorites');
        setFavorites(response.data);
      } catch (err) {
        console.error("Error fetching favorites", err);
      } finally {
        setLoadingFavs(false);
      }

      // 2. Load mock bookings from localStorage
      const savedBookings = JSON.parse(localStorage.getItem('mock_bookings') || '[]');
      setBookings(savedBookings);
    };

    fetchDashboardData();
  }, []);

  const formattedDate = (isoStr: string) => {
    return new Date(isoStr).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b0f19] py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* User Card Banner */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-650 rounded-3xl p-6 sm:p-8 text-white shadow flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center font-extrabold text-2xl">
              {user?.name.charAt(0)}
            </div>
            <div>
              <h1 className="text-2xl font-black">{user?.name}</h1>
              <p className="text-sm text-blue-200">{user?.email} • Customer Account</p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="bg-white/10 px-4 py-2 rounded-2xl text-center">
              <p className="text-xs text-blue-200">Favorites</p>
              <p className="text-xl font-bold">{favorites.length}</p>
            </div>
            <div className="bg-white/10 px-4 py-2 rounded-2xl text-center">
              <p className="text-xs text-blue-200">Bookings</p>
              <p className="text-xl font-bold">{bookings.length}</p>
            </div>
          </div>
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Booking History (Left 2 cols) */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white dark:bg-[#162235] border border-slate-205 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
              <h2 className="text-lg font-bold text-slate-805 dark:text-white flex items-center gap-1.5">
                <Calendar className="w-5 h-5 text-blue-500" />
                Scheduled Appointments ({bookings.length})
              </h2>

              {bookings.length === 0 ? (
                <div className="py-12 text-center text-slate-400 space-y-3">
                  <p>You haven't scheduled any services yet.</p>
                  <a 
                    href="/search" 
                    className="inline-block px-5 py-2.5 bg-blue-600 text-white font-bold rounded-xl text-xs hover:bg-blue-700 transition"
                  >
                    Find Services
                  </a>
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {bookings.map((booking) => (
                    <div key={booking.id} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="inline-block px-2 py-0.5 text-[10px] font-bold text-blue-600 bg-blue-50 dark:bg-blue-950/20 dark:text-blue-400 rounded-md">
                            {booking.service_category}
                          </span>
                          <span className="text-xs text-slate-450 dark:text-slate-500">
                            Booked: {formattedDate(booking.created_at)}
                          </span>
                        </div>
                        <h4 className="text-md font-bold text-slate-850 dark:text-white">{booking.provider_name}</h4>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                          <div className="flex items-center space-x-1">
                            <Clock className="w-3.5 h-3.5" />
                            <span>{booking.date} ({booking.time})</span>
                          </div>
                          <div>•</div>
                          <div>Estimated Fee: <span className="font-bold text-slate-800 dark:text-emerald-400">₹{booking.price}</span></div>
                        </div>
                      </div>
                      
                      {/* Booking status & call */}
                      <div className="flex items-center gap-3">
                        <span className="px-3 py-1 text-xs font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 dark:text-emerald-400 rounded-full">
                          {booking.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Favorite Providers (Right 1 col) */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white dark:bg-[#162235] border border-slate-205 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
              <h2 className="text-lg font-bold text-slate-805 dark:text-white flex items-center gap-1.5">
                <Heart className="w-5 h-5 text-rose-500 fill-current" />
                Saved Favorites ({favorites.length})
              </h2>

              {loadingFavs ? (
                <Loader size="sm" />
              ) : favorites.length === 0 ? (
                <p className="text-sm text-slate-400 py-6 text-center">
                  You haven't saved any favorite professionals yet.
                </p>
              ) : (
                <div className="space-y-4">
                  {favorites.map((provider) => (
                    <div 
                      key={provider.user_id}
                      className="p-4 bg-slate-50 dark:bg-[#0b0f19]/30 rounded-2xl border border-slate-100 dark:border-slate-800/80 flex gap-3 relative group"
                    >
                      <img 
                        src={provider.profile_image} 
                        alt={provider.name} 
                        className="w-12 h-12 object-cover rounded-xl"
                      />
                      <div className="min-w-0">
                        <h4 className="text-sm font-bold text-slate-850 dark:text-white truncate">{provider.name}</h4>
                        <p className="text-[10px] text-blue-500 font-semibold">{provider.service_category}</p>
                        <p className="text-xs text-slate-400 mt-1">{provider.city} • ★ {provider.average_rating || 'N/A'}</p>
                      </div>
                      
                      {/* Navigate to Profile button */}
                      <Link 
                        to={`/providers/${provider.user_id}`}
                        className="absolute bottom-4 right-4 p-1.5 bg-blue-50 hover:bg-blue-105 dark:bg-blue-950/20 text-blue-600 rounded-lg hover:scale-105 transition"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
export default CustomerDashboard;
