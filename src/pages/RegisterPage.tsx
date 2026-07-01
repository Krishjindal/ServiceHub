import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Lock, Phone, MapPin, Briefcase, IndianRupee, Sparkles, CheckSquare, Clipboard } from 'lucide-react';
import api from '../services/api';

export const RegisterPage: React.FC = () => {
  const { registerCustomer, registerProvider } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState<'customer' | 'provider'>('customer');
  const [categories, setCategories] = useState<{ name: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form States
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // Provider Specific States
  const [mobileNumber, setMobileNumber] = useState('');
  const [serviceCategory, setServiceCategory] = useState('');
  const [experience, setExperience] = useState(2);
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Delhi');
  const [pincode, setPincode] = useState('');
  const [startingPrice, setStartingPrice] = useState(300);
  const [availability, setAvailability] = useState<string[]>(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]);

  const weekDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  // Fetch categories for provider registration dropdown
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get('/categories');
        setCategories(response.data);
        if (response.data.length > 0) {
          setServiceCategory(response.data[0].name);
        }
      } catch (err) {
        console.error("Error loading categories", err);
      }
    };
    fetchCategories();
  }, []);

  const handleDayToggle = (day: string) => {
    if (availability.includes(day)) {
      setAvailability(availability.filter(d => d !== day));
    } else {
      setAvailability([...availability, day].sort((a, b) => weekDays.indexOf(a) - weekDays.indexOf(b)));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setError('');
    setLoading(true);

    try {
      if (role === 'customer') {
        await registerCustomer(name, email, password);
        alert("Customer account created successfully! Please sign in.");
        navigate('/login');
      } else {
        if (!mobileNumber || !description || !address || !pincode) {
          setError("Please fill in all service provider details.");
          setLoading(false);
          return;
        }
        await registerProvider({
          name,
          email,
          password,
          mobile_number: mobileNumber,
          service_category: serviceCategory,
          experience: intVal(experience),
          description,
          address,
          city,
          pincode,
          starting_price: floatVal(startingPrice),
          availability
        });
        alert("Provider registered successfully! Your account will be listed after Admin review.");
        navigate('/login');
      }
    } catch (err: any) {
      setError(err.message || "Registration failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const intVal = (val: any) => parseInt(val) || 0;
  const floatVal = (val: any) => parseFloat(val) || 0.0;

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50 dark:bg-[#0b0f19]">
      <div className="w-full max-w-2xl space-y-6 bg-white dark:bg-[#162235] p-8 border border-slate-205 dark:border-slate-800 rounded-3xl shadow-xl">
        
        {/* Title */}
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">Create an Account</h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Join ServiceHub today to hire or offer services</p>
        </div>

        {/* Role Toggle Selector */}
        <div className="flex p-1 bg-slate-105 dark:bg-[#0b0f19]/60 rounded-2xl border border-slate-200/50 dark:border-slate-800/80">
          <button
            type="button"
            onClick={() => { setRole('customer'); setError(''); }}
            className={`flex-1 py-3 text-sm font-bold rounded-xl transition ${
              role === 'customer'
                ? 'bg-white dark:bg-[#162235] text-blue-600 dark:text-blue-400 shadow-sm'
                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-350 cursor-pointer'
            }`}
          >
            I am a Customer
          </button>
          <button
            type="button"
            onClick={() => { setRole('provider'); setError(''); }}
            className={`flex-1 py-3 text-sm font-bold rounded-xl transition ${
              role === 'provider'
                ? 'bg-white dark:bg-[#162235] text-blue-600 dark:text-blue-400 shadow-sm'
                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-350 cursor-pointer'
            }`}
          >
            I am a Service Provider
          </button>
        </div>

        {error && (
          <div className="p-4 bg-rose-50 dark:bg-rose-950/20 text-rose-500 border border-rose-200 dark:border-rose-900/40 rounded-2xl text-sm font-semibold text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* General Inputs (Shared) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-705 dark:text-slate-300 mb-1">Full Name</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <User className="w-5 h-5" />
                </div>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Rahul Sharma"
                  className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-[#0b0f19]/40 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 dark:text-white dark:placeholder-slate-600 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-705 dark:text-slate-300 mb-1">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-5 h-5" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="rahul@example.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-[#0b0f19]/40 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 dark:text-white dark:placeholder-slate-600 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-705 dark:text-slate-300 mb-1">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-5 h-5" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-[#0b0f19]/40 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 dark:text-white dark:placeholder-slate-650 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-705 dark:text-slate-300 mb-1">Confirm Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-5 h-5" />
                </div>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-[#0b0f19]/40 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 dark:text-white dark:placeholder-slate-650 text-sm"
                />
              </div>
            </div>
          </div>

          {/* Provider Specific Inputs */}
          {role === 'provider' && (
            <div className="border-t border-slate-105 dark:border-slate-800 pt-5 space-y-4">
              <h3 className="text-md font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
                <Sparkles className="w-5 h-5 text-emerald-500" />
                Professional Details
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Mobile */}
                <div>
                  <label className="block text-sm font-semibold text-slate-705 dark:text-slate-300 mb-1">Mobile Number</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Phone className="w-4 h-4" />
                    </div>
                    <input
                      type="tel"
                      required
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      placeholder="9876543210"
                      className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-[#0b0f19]/40 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 dark:text-white dark:placeholder-slate-600 text-sm"
                    />
                  </div>
                </div>

                {/* Service Category */}
                <div>
                  <label className="block text-sm font-semibold text-slate-705 dark:text-slate-300 mb-1">Service Category</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Briefcase className="w-4 h-4" />
                    </div>
                    <select
                      value={serviceCategory}
                      onChange={(e) => setServiceCategory(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-[#0b0f19]/45 border border-slate-205 dark:border-slate-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 dark:text-white text-sm"
                    >
                      {categories.map((cat) => (
                        <option key={cat.name} value={cat.name} className="dark:bg-[#162235]">
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Experience */}
                <div>
                  <label className="block text-sm font-semibold text-slate-705 dark:text-slate-300 mb-1">Experience (Years)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    max={50}
                    value={experience}
                    onChange={(e) => setExperience(parseInt(e.target.value))}
                    className="w-full px-4 py-2.5 bg-white dark:bg-[#0b0f19]/40 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 dark:text-white text-sm"
                  />
                </div>

                {/* Starting Price */}
                <div>
                  <label className="block text-sm font-semibold text-slate-705 dark:text-slate-300 mb-1">Starting Price (₹)</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <IndianRupee className="w-4 h-4" />
                    </div>
                    <input
                      type="number"
                      required
                      min={100}
                      value={startingPrice}
                      onChange={(e) => setStartingPrice(parseFloat(e.target.value))}
                      className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-[#0b0f19]/40 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 dark:text-white text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-semibold text-slate-705 dark:text-slate-300 mb-1">About/Description</label>
                <div className="relative">
                  <div className="absolute top-3 left-3 text-slate-400">
                    <Clipboard className="w-4 h-4" />
                  </div>
                  <textarea
                    required
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Briefly describe your services, skills, specialties, etc."
                    className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-[#0b0f19]/40 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 dark:text-white text-sm dark:placeholder-slate-600"
                  ></textarea>
                </div>
              </div>

              {/* Location Fields */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-705 dark:text-slate-300 mb-1">City</label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-4 py-2.5 bg-white dark:bg-[#0b0f19]/45 border border-slate-205 dark:border-slate-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 dark:text-white text-sm"
                  >
                    <option value="Delhi" className="dark:bg-[#162235]">Delhi</option>
                    <option value="Noida" className="dark:bg-[#162235]">Noida</option>
                    <option value="Gurgaon" className="dark:bg-[#162235]">Gurgaon</option>
                    <option value="Mumbai" className="dark:bg-[#162235]">Mumbai</option>
                    <option value="Bangalore" className="dark:bg-[#162235]">Bangalore</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-705 dark:text-slate-300 mb-1">Pincode</label>
                  <input
                    type="text"
                    required
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="110001"
                    className="w-full px-4 py-2.5 bg-white dark:bg-[#0b0f19]/40 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 dark:text-white text-sm dark:placeholder-slate-600"
                  />
                </div>

                <div className="md:col-span-1">
                  <label className="block text-sm font-semibold text-slate-705 dark:text-slate-300 mb-1">Address/Shop Locality</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Shop 12, Block A"
                      className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-[#0b0f19]/40 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 dark:text-white text-sm dark:placeholder-slate-600"
                    />
                  </div>
                </div>
              </div>

              {/* Weekly Availability */}
              <div>
                <label className="block text-sm font-semibold text-slate-707 dark:text-slate-300 mb-2 flex items-center gap-1">
                  <CheckSquare className="w-4 h-4 text-emerald-500" />
                  Availability Days
                </label>
                <div className="flex flex-wrap gap-2">
                  {weekDays.map((day) => {
                    const active = availability.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => handleDayToggle(day)}
                        className={`py-1.5 px-3 text-xs font-bold rounded-lg border transition cursor-pointer ${
                          active
                            ? 'bg-emerald-650 border-emerald-650 text-white shadow-sm'
                            : 'bg-white dark:bg-[#0b0f19]/20 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>

            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-2xl shadow-lg shadow-blue-500/20 transition disabled:opacity-50 flex justify-center cursor-pointer"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              role === 'customer' ? "Create Customer Account" : "Submit Service Provider Application"
            )}
          </button>
        </form>

        <div className="text-center text-sm text-slate-500 dark:text-slate-400">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-blue-600 dark:text-blue-400 hover:underline">
            Sign In
          </Link>
        </div>

      </div>
    </div>
  );
};
export default RegisterPage;
