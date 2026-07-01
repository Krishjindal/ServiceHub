import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Search, MapPin, Filter, RefreshCw } from 'lucide-react';
import api from '../services/api';
import { ProviderCard } from '../components/ProviderCard';
import Loader from '../components/Loader';

export const SearchPage: React.FC = () => {
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [providers, setProviders] = useState<any[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [categories, setCategories] = useState<{ name: string }[]>([]);

  // Filter States
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [minRating, setMinRating] = useState('');
  const [maxPrice, setMaxPrice] = useState(2000);
  const [minExperience, setMinExperience] = useState(0);
  const [searchKeyword, setSearchKeyword] = useState('');

  // Read URL query parameters on load
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const cat = params.get('category') || '';
    const city = params.get('city') || '';
    const kw = params.get('search') || '';
    
    setSelectedCategory(cat);
    setSelectedCity(city);
    setSearchKeyword(kw);
    
    // Load categories list for sidebar dropdown
    const loadCategories = async () => {
      try {
        const response = await api.get('/categories');
        setCategories(response.data);
      } catch (err) {
        console.error("Error loading categories", err);
      }
    };
    
    // Load customer favorites to mark card hearts
    const loadFavorites = async () => {
      const token = localStorage.getItem('token');
      const userStr = localStorage.getItem('user');
      if (token && userStr) {
        const user = JSON.parse(userStr);
        if (user.role === 'customer') {
          try {
            const response = await api.get('/customers/favorites');
            setFavorites(response.data.map((p: any) => p.user_id));
          } catch (err) {
            console.error("Error loading favorites", err);
          }
        }
      }
    };

    loadCategories();
    loadFavorites();
  }, [location.search]);

  // Fetch providers when filters change
  const fetchProviders = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (selectedCategory) params.category = selectedCategory;
      if (selectedCity) params.city = selectedCity;
      if (minRating) params.rating = parseFloat(minRating);
      if (maxPrice && maxPrice < 2000) params.price_max = maxPrice;
      if (minExperience && minExperience > 0) params.experience_min = minExperience;
      if (searchKeyword) params.search = searchKeyword;

      const response = await api.get('/providers', { params });
      setProviders(response.data);
    } catch (err) {
      console.error("Error fetching providers", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Debounce or directly fetch since search is user triggered or url trigger
    fetchProviders();
  }, [selectedCategory, selectedCity, minRating, maxPrice, minExperience, searchKeyword]);

  const resetFilters = () => {
    setSelectedCategory('');
    setSelectedCity('');
    setMinRating('');
    setMaxPrice(2000);
    setMinExperience(0);
    setSearchKeyword('');
  };

  const handleFavoriteToggle = (providerId: string, isFav: boolean) => {
    if (isFav) {
      setFavorites([...favorites, providerId]);
    } else {
      setFavorites(favorites.filter(id => id !== providerId));
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b0f19] py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Sidebar Filters */}
          <div className="lg:col-span-1 bg-white dark:bg-[#162235] border border-slate-205 dark:border-slate-800 p-6 rounded-3xl shadow-sm h-fit space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-md font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
                <Filter className="w-4 h-4 text-blue-500" />
                Filters
              </h3>
              <button
                onClick={resetFilters}
                className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-0.5 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                Reset
              </button>
            </div>

            {/* Keyword Search */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Search Keyword</label>
              <div className="relative">
                <input
                  type="text"
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  placeholder="Electrician, Puneet..."
                  className="w-full pl-3 pr-8 py-2 bg-white dark:bg-[#0b0f19]/30 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-xs dark:text-white"
                />
                <Search className="absolute right-2.5 top-2.5 w-4 h-4 text-slate-400" />
              </div>
            </div>

            {/* Category Filter */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Service Category</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3 py-2 bg-white dark:bg-[#0b0f19]/35 border border-slate-205 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-xs dark:text-white"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.name} value={cat.name} className="dark:bg-[#162235]">
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* City Filter */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">City / Location</label>
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="w-full px-3 py-2 bg-white dark:bg-[#0b0f19]/35 border border-slate-205 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-xs dark:text-white"
              >
                <option value="">All Cities</option>
                <option value="Delhi" className="dark:bg-[#162235]">Delhi NCR</option>
                <option value="Noida" className="dark:bg-[#162235]">Noida</option>
                <option value="Gurgaon" className="dark:bg-[#162235]">Gurgaon</option>
                <option value="Mumbai" className="dark:bg-[#162235]">Mumbai</option>
                <option value="Bangalore" className="dark:bg-[#162235]">Bangalore</option>
              </select>
            </div>

            {/* Rating Filter */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Minimum Rating</label>
              <select
                value={minRating}
                onChange={(e) => setMinRating(e.target.value)}
                className="w-full px-3 py-2 bg-white dark:bg-[#0b0f19]/35 border border-slate-205 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-xs dark:text-white"
              >
                <option value="">Any Rating</option>
                <option value="4.5" className="dark:bg-[#162235]">4.5+ Stars ★</option>
                <option value="4.0" className="dark:bg-[#162235]">4.0+ Stars ★</option>
                <option value="3.5" className="dark:bg-[#162235]">3.5+ Stars ★</option>
                <option value="3.0" className="dark:bg-[#162235]">3.0+ Stars ★</option>
              </select>
            </div>

            {/* Price Max Filter */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <label className="font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Max Price</label>
                <span className="font-extrabold text-slate-800 dark:text-emerald-400">
                  {maxPrice >= 2000 ? 'Any Price' : `₹${maxPrice}`}
                </span>
              </div>
              <input
                type="range"
                min={200}
                max={2000}
                step={50}
                value={maxPrice}
                onChange={(e) => setMaxPrice(parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
            </div>

            {/* Min Experience Filter */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <label className="font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Min Experience</label>
                <span className="font-extrabold text-slate-800 dark:text-white">{minExperience} Yrs</span>
              </div>
              <input
                type="number"
                min={0}
                max={20}
                value={minExperience}
                onChange={(e) => setMinExperience(parseInt(e.target.value) || 0)}
                className="w-full px-3 py-2 bg-white dark:bg-[#0b0f19]/30 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-xs dark:text-white"
              />
            </div>
          </div>

          {/* Search Results Content */}
          <div className="lg:col-span-3 space-y-6">
            
            {/* Header info */}
            <div className="flex items-center justify-between bg-white dark:bg-[#162235] border border-slate-200/60 dark:border-slate-805 p-5 rounded-3xl shadow-sm">
              <div>
                <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
                  Available Service Providers
                </h1>
                <p className="text-xs text-slate-400 font-semibold mt-0.5">
                  Showing {providers.length} verified results matching your criteria
                </p>
              </div>
              {selectedCity && (
                <span className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/30 rounded-full">
                  <MapPin className="w-3.5 h-3.5" />
                  {selectedCity}
                </span>
              )}
            </div>

            {/* List Providers */}
            {loading ? (
              <div className="py-20">
                <Loader size="lg" />
              </div>
            ) : providers.length === 0 ? (
              <div className="bg-white dark:bg-[#162235] border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center space-y-4">
                <p className="text-slate-400 font-medium">No service providers found matching the selected filters.</p>
                <button
                  onClick={resetFilters}
                  className="px-6 py-2.5 font-bold text-sm text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition cursor-pointer"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {providers.map((provider) => (
                  <ProviderCard
                    key={provider.user_id}
                    provider={provider}
                    isFavoriteInitial={favorites.includes(provider.user_id)}
                    onFavoriteToggle={handleFavoriteToggle}
                  />
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};
export default SearchPage;
