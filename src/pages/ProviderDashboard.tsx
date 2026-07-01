import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Star, ShieldAlert, CheckSquare, Upload, FileText, CheckCircle } from 'lucide-react';
import api from '../services/api';
import Loader from '../components/Loader';

export const ProviderDashboard: React.FC = () => {
  const { user, updateUserLocal } = useAuth();
  
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [updating, setUpdating] = useState(false);
  const [uploading, setUploading] = useState(false);
  
  // Form Edit States
  const [name, setName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');
  const [startingPrice, setStartingPrice] = useState(0);
  const [availability, setAvailability] = useState<string[]>([]);
  const [portfolioImages, setPortfolioImages] = useState<string[]>([]);
  const [profileImage, setProfileImage] = useState('');

  const weekDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  const fetchProfileAndReviews = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/providers/${user?.id}`);
      setProfile(response.data);
      
      // Populate Form fields
      setName(response.data.name);
      setMobileNumber(response.data.mobile_number);
      setDescription(response.data.description);
      setAddress(response.data.address);
      setCity(response.data.city);
      setPincode(response.data.pincode);
      setStartingPrice(response.data.starting_price);
      setAvailability(response.data.availability || []);
      setPortfolioImages(response.data.portfolio_images || []);
      setProfileImage(response.data.profile_image);

      // Fetch Reviews
      const revRes = await api.get(`/reviews/${user?.id}`);
      setReviews(revRes.data);
    } catch (err) {
      console.error("Error loading provider dashboard details", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.id) {
      fetchProfileAndReviews();
    }
  }, [user?.id]);

  const handleDayToggle = (day: string) => {
    if (availability.includes(day)) {
      setAvailability(availability.filter(d => d !== day));
    } else {
      setAvailability([...availability, day].sort((a, b) => weekDays.indexOf(a) - weekDays.indexOf(b)));
    }
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdating(true);
    try {
      const response = await api.put('/providers/profile', {
        name,
        mobile_number: mobileNumber,
        description,
        address,
        city,
        pincode,
        starting_price: parseFloat(startingPrice.toString()) || 0,
        availability,
        portfolio_images: portfolioImages,
        profile_image: profileImage
      });
      setProfile(response.data);
      updateUserLocal({ name: response.data.name });
      alert("Profile updated successfully!");
    } catch (err) {
      console.error("Error updating profile", err);
      alert("Failed to update profile.");
    } finally {
      setUpdating(false);
    }
  };

  // Image Upload Handler
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'avatar' | 'portfolio') => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setUploading(true);
    try {
      const response = await api.post('/providers/upload-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      const uploadedUrl = response.data.url;
      if (type === 'avatar') {
        setProfileImage(uploadedUrl);
        // Direct profile update for avatar
        await api.put('/providers/profile', { profile_image: uploadedUrl });
        setProfile((prev: any) => ({ ...prev, profile_image: uploadedUrl }));
        alert("Profile picture updated!");
      } else {
        const updatedPortfolio = [...portfolioImages, uploadedUrl];
        setPortfolioImages(updatedPortfolio);
        await api.put('/providers/profile', { portfolio_images: updatedPortfolio });
        setProfile((prev: any) => ({ ...prev, portfolio_images: updatedPortfolio }));
        alert("Portfolio image added!");
      }
    } catch (err) {
      console.error("Error uploading image", err);
      alert("Upload failed. Make sure the backend server is running and storage directory is writable.");
    } finally {
      setUploading(false);
    }
  };

  if (loading) return <Loader fullPage size="lg" />;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b0f19] py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Status banner */}
        {profile.status === 'pending' && (
          <div className="p-4 bg-amber-50 dark:bg-amber-950/20 text-amber-800 dark:text-amber-400 border border-amber-200 dark:border-amber-900/40 rounded-3xl flex items-center space-x-3 shadow-sm">
            <ShieldAlert className="w-6 h-6 flex-shrink-0" />
            <div className="text-sm">
              <span className="font-bold">Application Pending Approval</span>: Your professional listing is currently hidden from customer searches. The ServiceHub admin panel is reviewing your application details.
            </div>
          </div>
        )}

        {profile.status === 'rejected' && (
          <div className="p-4 bg-rose-50 dark:bg-rose-950/20 text-rose-800 dark:text-rose-400 border border-rose-200 dark:border-rose-900/40 rounded-3xl flex items-center space-x-3 shadow-sm">
            <ShieldAlert className="w-6 h-6 flex-shrink-0" />
            <div className="text-sm">
              <span className="font-bold">Application Rejected</span>: Your application was rejected by the admin. Please update your details and descriptions to resubmit, or contact support.
            </div>
          </div>
        )}

        {profile.status === 'approved' && (
          <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-400 border border-emerald-205 dark:border-emerald-900/40 rounded-3xl flex items-center space-x-3 shadow-sm">
            <CheckCircle className="w-6 h-6 flex-shrink-0" />
            <div className="text-sm">
              <span className="font-bold">Listing Approved & Live!</span>: Your profile is listed publicly. Customers can now search, view your profile, and schedule bookings.
            </div>
          </div>
        )}

        {/* Header Panel */}
        <div className="bg-white dark:bg-[#162235] border border-slate-205 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row gap-6 items-center">
          {/* Avatar Upload */}
          <div className="relative group w-28 h-28 rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow flex-shrink-0">
            <img src={profileImage} alt={name} className="w-full h-full object-cover" />
            <label className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-[10px] font-bold text-white transition duration-300 cursor-pointer">
              <Upload className="w-5 h-5 mb-1" />
              Upload Avatar
              <input 
                type="file" 
                accept="image/*" 
                onChange={(e) => handleImageUpload(e, 'avatar')} 
                className="hidden" 
              />
            </label>
          </div>

          <div className="flex-1 text-center md:text-left space-y-2">
            <div>
              <span className="inline-block px-2.5 py-0.5 text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 rounded-full">
                {profile.service_category}
              </span>
              <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{profile.name}</h1>
              <p className="text-xs text-slate-400 font-semibold">{profile.email} • {profile.city}</p>
            </div>

            <div className="flex flex-wrap justify-center md:justify-start gap-4 text-sm font-semibold">
              <div className="flex items-center space-x-1">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span className="text-slate-800 dark:text-white">{profile.average_rating || 'New'}</span>
                <span className="text-slate-400 text-xs font-normal">({profile.reviews_count} reviews)</span>
              </div>
              <div className="text-slate-300">•</div>
              <div>Starting Rate: <span className="font-bold text-emerald-600 dark:text-emerald-400">₹{profile.starting_price}</span></div>
            </div>
          </div>
        </div>

        {/* Dashboard Sections Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Profile Edit Form (Left 2 cols) */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white dark:bg-[#162235] border border-slate-205 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-6">
              <h2 className="text-lg font-bold text-slate-850 dark:text-white flex items-center gap-1.5">
                <FileText className="w-5 h-5 text-blue-500" />
                Edit Profile Information
              </h2>

              <form onSubmit={handleProfileSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Name */}
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Display Name</label>
                    <input 
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-4 py-2.5 bg-white dark:bg-[#0b0f19]/30 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm dark:text-white"
                    />
                  </div>

                  {/* Mobile */}
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Mobile Number</label>
                    <input 
                      type="tel"
                      required
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      className="w-full px-4 py-2.5 bg-white dark:bg-[#0b0f19]/30 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm dark:text-white"
                    />
                  </div>

                  {/* Starting Price */}
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Starting Fee (₹)</label>
                    <input 
                      type="number"
                      required
                      value={startingPrice}
                      onChange={(e) => setStartingPrice(parseFloat(e.target.value) || 0)}
                      className="w-full px-4 py-2.5 bg-white dark:bg-[#0b0f19]/30 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm dark:text-white"
                    />
                  </div>

                  {/* Pincode */}
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Pincode</label>
                    <input 
                      type="text"
                      required
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      className="w-full px-4 py-2.5 bg-white dark:bg-[#0b0f19]/30 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm dark:text-white"
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Profile Description / Bio</label>
                  <textarea 
                    rows={4}
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-4 py-3 bg-white dark:bg-[#0b0f19]/30 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm dark:text-white"
                  ></textarea>
                </div>

                {/* Address */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Office / Shop Location Address</label>
                  <input 
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-4 py-2.5 bg-white dark:bg-[#0b0f19]/30 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm dark:text-white"
                  />
                </div>

                {/* Weekly Availability */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1">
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
                              ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm'
                              : 'bg-white dark:bg-[#0b0f19]/25 border-slate-200 dark:border-slate-800 text-slate-650 dark:text-slate-400 hover:bg-slate-55 dark:hover:bg-slate-800'
                          }`}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={updating}
                  className="w-full py-3.5 font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-2xl shadow transition disabled:opacity-50 flex items-center justify-center cursor-pointer"
                >
                  {updating ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    "Save Profile Modifications"
                  )}
                </button>

              </form>
            </div>
            
            {/* Portfolio Uploads */}
            <div className="bg-white dark:bg-[#162235] border border-slate-205 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-bold text-slate-850 dark:text-white">Portfolio Gallery ({portfolioImages.length})</h2>
                <label className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl cursor-pointer flex items-center gap-1 transition">
                  <Upload className="w-3.5 h-3.5" />
                  Add Photo
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={(e) => handleImageUpload(e, 'portfolio')} 
                    className="hidden" 
                  />
                </label>
              </div>

              {uploading && (
                <div className="p-3 bg-blue-50 dark:bg-blue-950/20 text-blue-600 text-xs font-semibold text-center rounded-xl animate-pulse">
                  Uploading image asset... Please wait.
                </div>
              )}

              {portfolioImages.length === 0 ? (
                <p className="text-sm text-slate-400 py-6 text-center border border-dashed border-slate-200 dark:border-slate-850 rounded-2xl">
                  No portfolio images uploaded. Add some photos of your work to attract customers!
                </p>
              ) : (
                <div className="grid grid-cols-3 gap-4">
                  {portfolioImages.map((img, idx) => (
                    <div key={idx} className="relative aspect-video rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                      <img src={img} alt={`Portfolio ${idx}`} className="w-full h-full object-cover" />
                      <button
                        onClick={async () => {
                          const updated = portfolioImages.filter((_, i) => i !== idx);
                          setPortfolioImages(updated);
                          await api.put('/providers/profile', { portfolio_images: updated });
                          setProfile((prev: any) => ({ ...prev, portfolio_images: updated }));
                          alert("Portfolio image removed!");
                        }}
                        className="absolute top-2 right-2 p-1.5 bg-black/60 hover:bg-black/80 text-white rounded-md text-[10px] font-bold"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Customer Reviews Moderator (Right 1 col) */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white dark:bg-[#162235] border border-slate-205 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
              <h2 className="text-lg font-bold text-slate-805 dark:text-white">Customer Reviews ({reviews.length})</h2>
              
              {reviews.length === 0 ? (
                <p className="text-sm text-slate-400 py-6 text-center">
                  No reviews submitted yet for your service.
                </p>
              ) : (
                <div className="space-y-4 divide-y divide-slate-100 dark:divide-slate-800/80">
                  {reviews.map((rev) => (
                    <div key={rev._id} className="pt-4 first:pt-0">
                      <div className="flex justify-between items-center mb-1">
                        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">{rev.customer_name}</h4>
                        <div className="flex items-center space-x-0.5 text-xs text-amber-500 font-bold">
                          <span>{rev.rating}</span>
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        </div>
                      </div>
                      <p className="text-xs text-slate-450 dark:text-slate-400">{rev.comment}</p>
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
export default ProviderDashboard;
