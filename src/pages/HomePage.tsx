import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Search, MapPin, Star, ThumbsUp, Sparkles, Zap, Wrench, Hammer, Car } from 'lucide-react';
import api from '../services/api';
import { ProviderCard } from '../components/ProviderCard';
import Loader from '../components/Loader';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<any[]>([]);
  const [topProviders, setTopProviders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Search States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('Delhi');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch categories
        const catRes = await api.get('/categories');
        setCategories(catRes.data);
        
        // Fetch top rated providers (rating >= 4.7)
        const provRes = await api.get('/providers', {
          params: { rating: 4.7 }
        });
        // Take top 4 for homepage
        setTopProviders(provRes.data.slice(0, 4));
      } catch (err) {
        console.error("Error loading home page data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Handle Search Input Change & generate suggestions
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    
    if (value.trim().length > 0) {
      const match = categories
        .map(c => c.name)
        .filter(name => name.toLowerCase().includes(value.toLowerCase()));
      setSuggestions(match);
      setShowSuggestions(true);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (name: string) => {
    setSearchQuery(name);
    setSuggestions([]);
    setShowSuggestions(false);
    navigate(`/search?category=${encodeURIComponent(name)}&city=${selectedCity}`);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/search?search=${encodeURIComponent(searchQuery)}&city=${selectedCity}`);
  };

  return (
    <div className="w-full bg-[#f8fafc] dark:bg-[#0b0f19] transition-colors duration-300">
      
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden py-20 lg:py-32 bg-gradient-to-br from-blue-600 via-indigo-600 to-indigo-850 dark:from-[#0b1329] dark:via-[#111c3a] dark:to-[#090e1c] text-white">
        {/* Abstract shapes for premium look */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(59,130,246,0.2),transparent_50%)]"></div>
        <div className="absolute top-12 right-12 w-72 h-72 rounded-full bg-emerald-500/10 blur-3xl"></div>
        
        <div className="relative px-4 mx-auto max-w-7xl sm:px-6 lg:px-8 text-center space-y-8">
          <div className="space-y-4 max-w-3xl mx-auto">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-full animate-pulse">
              <Sparkles className="w-3.5 h-3.5" />
              India's Premier Local Service Marketplace
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight">
              Verified Professionals, <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-emerald-400">At Your Doorstep</span>
            </h1>
            <p className="text-lg text-slate-300">
              Find and book trusted electricians, plumbers, drivers, and household services in seconds.
            </p>
          </div>

          {/* Search form with suggestions */}
          <form 
            onSubmit={handleSearchSubmit} 
            className="relative max-w-3xl mx-auto p-2 bg-white dark:bg-[#162235] border border-slate-200/20 dark:border-slate-800 rounded-3xl shadow-2xl flex flex-col md:flex-row items-center gap-2"
          >
            {/* City Selector */}
            <div className="flex items-center w-full md:w-1/3 px-3 py-2 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800 text-slate-850 dark:text-slate-300">
              <MapPin className="w-5 h-5 text-blue-500 flex-shrink-0" />
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="w-full bg-transparent border-0 focus:ring-0 text-sm font-bold focus:outline-none dark:bg-[#162235] dark:text-white"
              >
                <option value="Delhi">Delhi NCR</option>
                <option value="Noida">Noida</option>
                <option value="Gurgaon">Gurgaon</option>
                <option value="Mumbai">Mumbai</option>
                <option value="Bangalore">Bangalore</option>
              </select>
            </div>

            {/* Keyword Input */}
            <div className="relative flex-1 w-full flex items-center px-3 py-2 text-slate-800 dark:text-slate-350">
              <Search className="w-5 h-5 text-slate-400 flex-shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={handleSearchChange}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                placeholder="Search Plumber, Electrician, Tutor..."
                className="w-full bg-transparent border-0 focus:ring-0 text-sm focus:outline-none placeholder-slate-450 dark:placeholder-slate-600 dark:text-white"
              />
              
              {/* Suggestion Dropdown */}
              {showSuggestions && suggestions.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-3 bg-white dark:bg-[#162235] border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xl z-50 overflow-hidden text-left divide-y divide-slate-100 dark:divide-slate-800/80">
                  {suggestions.map((name) => (
                    <button
                      key={name}
                      type="button"
                      onClick={() => handleSuggestionClick(name)}
                      className="w-full px-5 py-3 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium flex items-center gap-2 cursor-pointer"
                    >
                      <Search className="w-4 h-4 text-blue-500" />
                      <span>{name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full md:w-auto px-8 py-3.5 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-2xl shadow-md hover:shadow-lg transition cursor-pointer"
            >
              Search
            </button>
          </form>

          {/* Quick links tag */}
          <div className="text-xs text-slate-400 font-medium">
            Popular Searches:
            <Link to={`/search?category=Electrician&city=${selectedCity}`} className="text-blue-300 hover:underline mx-1.5">Electrician</Link>
            •
            <Link to={`/search?category=Plumber&city=${selectedCity}`} className="text-blue-300 hover:underline mx-1.5">Plumber</Link>
            •
            <Link to={`/search?category=Cleaner&city=${selectedCity}`} className="text-blue-300 hover:underline mx-1.5">Cleaner</Link>
          </div>
        </div>
      </section>

      {/* 2. Popular Categories */}
      <section className="py-20 px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
        <div className="text-center space-y-3 mb-12">
          <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Popular Services Categories</h2>
          <p className="text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">Explore top services verified by our quality assurance team</p>
        </div>

        {loading ? (
          <Loader size="md" />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-4">
            {categories.slice(0, 14).map((cat) => (
              <Link
                key={cat.name}
                to={`/search?category=${encodeURIComponent(cat.name)}`}
                className="group relative overflow-hidden bg-white dark:bg-[#162235] border border-slate-205/60 dark:border-slate-800 rounded-3xl p-5 text-center transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
              >
                <div className="w-12 h-12 mx-auto mb-4 bg-blue-50 dark:bg-[#0b0f19]/80 rounded-2xl flex items-center justify-center text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform">
                  {/* Category icon selector */}
                  {cat.name === 'Electrician' && <Zap className="w-6 h-6" />}
                  {cat.name === 'Plumber' && <Wrench className="w-6 h-6" />}
                  {cat.name === 'Carpenter' && <Hammer className="w-6 h-6" />}
                  {cat.name === 'Driver' && <Car className="w-6 h-6" />}
                  {cat.name === 'AC Technician' && <Zap className="w-6 h-6" />}
                  {cat.name === 'Mechanic' && <Wrench className="w-6 h-6" />}
                  {cat.name === 'Painter' && <Wrench className="w-6 h-6" />}
                  {cat.name === 'Cleaner' && <ThumbsUp className="w-6 h-6" />}
                  {cat.name === 'Tutor' && <Sparkles className="w-6 h-6" />}
                  {cat.name === 'Beautician' && <Sparkles className="w-6 h-6" />}
                  {cat.name === 'Cook' && <ThumbsUp className="w-6 h-6" />}
                  {cat.name === 'Gardener' && <Sparkles className="w-6 h-6" />}
                  {cat.name === 'Mobile Repair' && <Zap className="w-6 h-6" />}
                  {cat.name === 'Laptop Repair' && <Wrench className="w-6 h-6" />}
                </div>
                <h3 className="text-sm font-bold text-slate-850 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {cat.name}
                </h3>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* 3. Top Rated Professionals */}
      <section className="py-20 bg-slate-100 dark:bg-[#162235]/30">
        <div className="px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div className="space-y-3">
              <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Top Rated Professionals</h2>
              <p className="text-slate-500 dark:text-slate-400">Hire highly experienced service providers boasting stellar ratings</p>
            </div>
            <Link 
              to="/search" 
              className="font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
            >
              View all providers <Star className="w-4 h-4 fill-current" />
            </Link>
          </div>

          {loading ? (
            <Loader size="md" />
          ) : topProviders.length === 0 ? (
            <p className="text-center text-slate-450">No providers found matching ratings.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {topProviders.map((provider) => (
                <ProviderCard key={provider.user_id} provider={provider} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. How It Works Section */}
      <section className="py-20 px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
        <div className="text-center space-y-3 mb-16">
          <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">How ServiceHub Works</h2>
          <p className="text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">Get your tasks done in three simple steps</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
          {/* Connecting Line (Desktop) */}
          <div className="hidden md:block absolute top-1/4 left-[15%] right-[15%] h-0.5 border-t border-dashed border-slate-205 dark:border-slate-800"></div>

          {/* Step 1 */}
          <div className="relative text-center space-y-4">
            <div className="w-16 h-16 mx-auto bg-blue-600 text-white rounded-full flex items-center justify-center font-black text-xl shadow-lg shadow-blue-500/20">
              1
            </div>
            <h3 className="text-lg font-bold text-slate-850 dark:text-white">Choose Services</h3>
            <p className="text-sm text-slate-500 dark:text-slate-405 max-w-xs mx-auto">
              Select category, select city, and search professionals based on your specific requirements.
            </p>
          </div>

          {/* Step 2 */}
          <div className="relative text-center space-y-4">
            <div className="w-16 h-16 mx-auto bg-blue-600 text-white rounded-full flex items-center justify-center font-black text-xl shadow-lg shadow-blue-500/20">
              2
            </div>
            <h3 className="text-lg font-bold text-slate-850 dark:text-white">Compare & Pick</h3>
            <p className="text-sm text-slate-500 dark:text-slate-405 max-w-xs mx-auto">
              Inspect provider details, read reviews, examine portfolios, and match availability schedules.
            </p>
          </div>

          {/* Step 3 */}
          <div className="relative text-center space-y-4">
            <div className="w-16 h-16 mx-auto bg-emerald-500 text-white rounded-full flex items-center justify-center font-black text-xl shadow-lg shadow-emerald-500/20">
              3
            </div>
            <h3 className="text-lg font-bold text-slate-850 dark:text-white">Book & Contact</h3>
            <p className="text-sm text-slate-500 dark:text-slate-405 max-w-xs mx-auto">
              Confirm your booking time slot, phone call, or chat directly via WhatsApp to initiate service.
            </p>
          </div>
        </div>
      </section>

      {/* 5. Customer Testimonials */}
      <section className="py-20 bg-slate-900 text-slate-400">
        <div className="px-4 mx-auto max-w-7xl sm:px-6 lg:px-8 space-y-12">
          <div className="text-center space-y-3">
            <h2 className="text-3xl font-black text-white tracking-tight">What Our Customers Say</h2>
            <p className="text-slate-500 max-w-2xl mx-auto">Verified feedback from homeowners and clients</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Testimonial 1 */}
            <div className="bg-slate-805 p-8 rounded-3xl border border-slate-800 space-y-4">
              <div className="flex text-amber-400">
                {[1, 2, 3, 4, 5].map((s) => <Star key={s} className="w-4 h-4 fill-current" />)}
              </div>
              <p className="text-sm italic text-slate-300">
                "Finding a driver for my weekend family trip to Jaipur was extremely stress-free. Mohit Singh arrived early, drove very safely, and was incredibly polite throughout. Excellent service!"
              </p>
              <div className="flex items-center space-x-3 pt-2">
                <div className="w-9 h-9 bg-slate-700 text-white rounded-full flex items-center justify-center font-bold text-sm">
                  VS
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Vihaan Sharma</h4>
                  <p className="text-[10px] text-slate-500">Gurgaon Client</p>
                </div>
              </div>
            </div>

            {/* Testimonial 2 */}
            <div className="bg-slate-805 p-8 rounded-3xl border border-slate-800 space-y-4">
              <div className="flex text-amber-400">
                {[1, 2, 3, 4, 5].map((s) => <Star key={s} className="w-4 h-4 fill-current" />)}
              </div>
              <p className="text-sm italic text-slate-300">
                "Our living room painter Amit left the walls absolutely flawless. The starting price of ₹600 was transparently explained. ServiceHub makes hiring local experts a breeze."
              </p>
              <div className="flex items-center space-x-3 pt-2">
                <div className="w-9 h-9 bg-slate-700 text-white rounded-full flex items-center justify-center font-bold text-sm">
                  AJ
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Ananya Joshi</h4>
                  <p className="text-[10px] text-slate-500">Delhi Client</p>
                </div>
              </div>
            </div>

            {/* Testimonial 3 */}
            <div className="bg-slate-805 p-8 rounded-3xl border border-slate-800 space-y-4">
              <div className="flex text-amber-400">
                {[1, 2, 3, 4, 5].map((s) => <Star key={s} className="w-4 h-4 fill-current" />)}
              </div>
              <p className="text-sm italic text-slate-300">
                "Had a minor plumbing emergency late in the evening. Within 20 minutes, Amit Kumar responded to my booking, confirmed on WhatsApp, and solved the leak. Highly recommended marketplace!"
              </p>
              <div className="flex items-center space-x-3 pt-2">
                <div className="w-9 h-9 bg-slate-700 text-white rounded-full flex items-center justify-center font-bold text-sm">
                  KS
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Kiara Sen</h4>
                  <p className="text-[10px] text-slate-500">Noida Client</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};
export default HomePage;
