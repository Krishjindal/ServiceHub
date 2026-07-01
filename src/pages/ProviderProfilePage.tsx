import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Star, MapPin, Briefcase, Phone, Heart, ShieldCheck, ArrowLeft, Image as ImageIcon } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';
import { BookingModal } from '../components/BookingModal';
import { ReviewSection } from '../components/ReviewSection';

export const ProviderProfilePage: React.FC = () => {
  const { providerId } = useParams<{ providerId: string }>();
  const { user } = useAuth();
  
  const [provider, setProvider] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [bookingOpen, setBookingOpen] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [favLoading, setFavLoading] = useState(false);

  useEffect(() => {
    const fetchProfileAndReviews = async () => {
      setLoading(true);
      try {
        // Load profile details
        const profileRes = await api.get(`/providers/${providerId}`);
        setProvider(profileRes.data);
        
        // Load reviews
        const reviewsRes = await api.get(`/reviews/${providerId}`);
        setReviews(reviewsRes.data);
        
        // Check if provider is a favorite for logged in customer
        const token = localStorage.getItem('token');
        const userStr = localStorage.getItem('user');
        if (token && userStr) {
          const loggedUser = JSON.parse(userStr);
          if (loggedUser.role === 'customer') {
            const favRes = await api.get('/customers/favorites');
            const isFav = favRes.data.some((p: any) => p.user_id === providerId);
            setIsFavorite(isFav);
          }
        }
      } catch (err: any) {
        setError(err.response?.data?.detail || "Professional profile not found");
      } finally {
        setLoading(false);
      }
    };

    if (providerId) {
      fetchProfileAndReviews();
    }
  }, [providerId]);

  const handleFavoriteClick = async () => {
    if (!user || user.role !== 'customer') {
      alert("Please login as a Customer to save favorites.");
      return;
    }
    
    setFavLoading(true);
    try {
      if (isFavorite) {
        await api.delete(`/customers/favorites/${providerId}`);
        setIsFavorite(false);
      } else {
        await api.post(`/customers/favorites/${providerId}`);
        setIsFavorite(true);
      }
    } catch (err) {
      console.error("Error toggling favorite", err);
    } finally {
      setFavLoading(false);
    }
  };

  const handleReviewSubmitted = (newAverageRating: number, newCount: number) => {
    // Update local provider stats
    setProvider((prev: any) => ({
      ...prev,
      average_rating: newAverageRating,
      reviews_count: newCount
    }));
  };

  if (loading) return <Loader fullPage size="lg" />;
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#0b0f19] p-4 text-center">
        <div className="space-y-4">
          <p className="text-rose-500 font-bold text-lg">{error}</p>
          <Link to="/search" className="inline-block px-5 py-2.5 bg-blue-600 text-white font-bold rounded-xl">
            Back to Services
          </Link>
        </div>
      </div>
    );
  }

  const formattedPrice = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(provider.starting_price);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b0f19] py-8">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* Back Link */}
        <Link 
          to="/search" 
          className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-500 hover:text-slate-800 dark:hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to list
        </Link>

        {/* Profile Main Header Panel */}
        <div className="relative overflow-hidden bg-white dark:bg-[#162235] border border-slate-205 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row gap-6 items-center md:items-start text-center md:text-left">
          
          {/* Avatar */}
          <div className="relative w-32 h-32 rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 border-4 border-slate-100 dark:border-slate-800 shadow flex-shrink-0">
            <img 
              src={provider.profile_image} 
              alt={provider.name} 
              className="w-full h-full object-cover"
            />
          </div>

          {/* Details Content */}
          <div className="flex-1 space-y-4 min-w-0">
            <div>
              <span className="inline-block px-3 py-1 text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 rounded-full mb-2">
                {provider.service_category}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-905 dark:text-white flex items-center justify-center md:justify-start gap-1.5">
                {provider.name}
                <ShieldCheck className="w-6 h-6 text-emerald-500" />
              </h1>
              
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-4 gap-y-2 mt-2 text-sm text-slate-500 dark:text-slate-400 font-semibold">
                <div className="flex items-center space-x-1">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span className="text-slate-800 dark:text-white font-bold">{provider.average_rating || 'New'}</span>
                  <span className="text-slate-400 text-xs font-normal">({provider.reviews_count} reviews)</span>
                </div>
                <div>•</div>
                <div className="flex items-center space-x-1">
                  <Briefcase className="w-4 h-4 text-slate-400" />
                  <span>{provider.experience} years experience</span>
                </div>
                <div>•</div>
                <div className="flex items-center space-x-1">
                  <MapPin className="w-4 h-4 text-slate-400" />
                  <span>{provider.city}</span>
                </div>
              </div>
            </div>

            {/* Description Text */}
            <p className="text-slate-600 dark:text-slate-350 text-sm leading-relaxed max-w-2xl">
              {provider.description}
            </p>

            {/* Availability Weekday Badges */}
            <div className="space-y-1.5">
              <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Weekly Availability</span>
              <div className="flex flex-wrap justify-center md:justify-start gap-1.5">
                {provider.availability.map((day: string) => (
                  <span key={day} className="px-2.5 py-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/20 rounded-md border border-emerald-100/50 dark:border-emerald-900/30">
                    {day}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Action sidebar details */}
          <div className="w-full md:w-56 bg-slate-50 dark:bg-[#0b0f19]/40 border border-slate-100 dark:border-slate-800/80 rounded-2xl p-5 flex flex-col gap-4 text-left flex-shrink-0 self-stretch justify-between">
            <div className="space-y-1">
              <span className="text-xs text-slate-400">Consultation/Starting Price</span>
              <p className="text-3xl font-black text-slate-900 dark:text-emerald-400">{formattedPrice}</p>
              <span className="text-xs text-slate-400 block">Pricing is verified & negotiable</span>
            </div>

            <div className="flex flex-col gap-2">
              <button
                onClick={() => setBookingOpen(true)}
                className="w-full py-3 text-center text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow shadow-blue-500/10 cursor-pointer"
              >
                Book Appointment
              </button>
              
              {(!user || user.role === 'customer') && (
                <button
                  onClick={handleFavoriteClick}
                  disabled={favLoading}
                  className={`w-full py-2.5 text-center text-xs font-bold rounded-xl border flex items-center justify-center gap-1.5 cursor-pointer ${
                    isFavorite 
                      ? 'bg-rose-50 dark:bg-rose-950/30 text-rose-500 border-rose-200 dark:border-rose-900/40' 
                      : 'bg-white dark:bg-[#162235] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:text-rose-500'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
                  <span>{isFavorite ? 'Saved in Favorites' : 'Save to Favorites'}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Portfolio & Contact Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Portfolio (2 cols) */}
          <div className="md:col-span-2 bg-white dark:bg-[#162235] border border-slate-205 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate-805 dark:text-white flex items-center gap-1.5">
              <ImageIcon className="w-5 h-5 text-blue-500" />
              Work Portfolio Gallery
            </h2>
            
            {provider.portfolio_images && provider.portfolio_images.length > 0 ? (
              <div className="grid grid-cols-2 gap-4">
                {provider.portfolio_images.map((img: string, idx: number) => (
                  <div key={idx} className="relative aspect-video rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 group cursor-pointer border border-slate-200/50 dark:border-slate-800">
                    <img 
                      src={img} 
                      alt={`Portfolio ${idx}`} 
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-400 py-6 text-center border border-dashed border-slate-200 dark:border-slate-850 rounded-2xl">
                No portfolio images uploaded by this professional.
              </p>
            )}
          </div>

          {/* Contact Details (1 col) */}
          <div className="bg-white dark:bg-[#162235] border border-slate-205 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate-805 dark:text-white flex items-center gap-1.5">
              <Phone className="w-5 h-5 text-blue-500" />
              Contact Information
            </h2>
            
            <div className="space-y-4">
              <div className="p-3 bg-slate-50 dark:bg-[#0b0f19]/30 rounded-2xl space-y-1">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Direct Phone</span>
                <a href={`tel:${provider.mobile_number}`} className="text-md font-bold text-slate-800 dark:text-white hover:text-blue-500 transition block">
                  +91 {provider.mobile_number}
                </a>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-[#0b0f19]/30 rounded-2xl space-y-1">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Office/Shop Address</span>
                <p className="text-sm text-slate-700 dark:text-slate-300 font-medium">
                  {provider.address}, {provider.city} - {provider.pincode}
                </p>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-[#0b0f19]/30 rounded-2xl space-y-1">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Email Address</span>
                <p className="text-sm text-slate-750 dark:text-slate-300 truncate">
                  {provider.email}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Ratings & Reviews (Bottom full width) */}
        <div className="bg-white dark:bg-[#162235] border border-slate-205 dark:border-slate-800 p-6 sm:p-8 rounded-3xl shadow-sm">
          <ReviewSection 
            providerId={provider.user_id} 
            initialReviews={reviews}
            onReviewSubmitted={handleReviewSubmitted}
          />
        </div>

      </div>

      {/* Booking Modal Overlay */}
      {bookingOpen && (
        <BookingModal 
          isOpen={bookingOpen} 
          onClose={() => setBookingOpen(false)} 
          provider={provider} 
        />
      )}

    </div>
  );
};
export default ProviderProfilePage;
