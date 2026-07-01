import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, MapPin, Briefcase, Phone, MessageSquare, Heart, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

interface ProviderCardProps {
  provider: {
    user_id: string;
    name: string;
    profile_image: string;
    service_category: string;
    city: string;
    experience: number;
    starting_price: number;
    average_rating: number;
    reviews_count: number;
    mobile_number: string;
  };
  isFavoriteInitial?: boolean;
  onFavoriteToggle?: (providerId: string, isFav: boolean) => void;
}

export const ProviderCard: React.FC<ProviderCardProps> = ({ 
  provider, 
  isFavoriteInitial = false,
  onFavoriteToggle 
}) => {
  const { user } = useAuth();
  const [isFavorite, setIsFavorite] = useState(isFavoriteInitial);
  const [favLoading, setFavLoading] = useState(false);

  const handleFavoriteClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!user || user.role !== 'customer') {
      alert("Please login as a Customer to save favorites.");
      return;
    }

    setFavLoading(true);
    try {
      if (isFavorite) {
        await api.delete(`/customers/favorites/${provider.user_id}`);
        setIsFavorite(false);
        if (onFavoriteToggle) onFavoriteToggle(provider.user_id, false);
      } else {
        await api.post(`/customers/favorites/${provider.user_id}`);
        setIsFavorite(true);
        if (onFavoriteToggle) onFavoriteToggle(provider.user_id, true);
      }
    } catch (error) {
      console.error("Error toggling favorite", error);
    } finally {
      setFavLoading(false);
    }
  };

  const formattedPrice = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(provider.starting_price);

  return (
    <div className="group relative overflow-hidden transition-all duration-300 bg-white dark:bg-[#162235] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1">
      {/* Favorite Button (Only for Customer role or Guest to prompt login) */}
      {(!user || user.role === 'customer') && (
        <button
          onClick={handleFavoriteClick}
          disabled={favLoading}
          className={`absolute top-4 right-4 z-10 p-2.5 rounded-full backdrop-blur-md transition-all cursor-pointer ${
            isFavorite 
              ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-500 border border-rose-200 dark:border-rose-900/50' 
              : 'bg-white/90 dark:bg-[#0b0f19]/80 text-slate-450 dark:text-slate-400 border border-slate-200/50 dark:border-slate-800 hover:text-rose-500'
          }`}
          title={isFavorite ? "Remove from favorites" : "Save to favorites"}
        >
          <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
        </button>
      )}

      <div className="p-5 flex flex-col sm:flex-row gap-5">
        {/* Profile Image & Badge */}
        <div className="relative flex-shrink-0 w-24 h-24 mx-auto sm:mx-0 rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800">
          <img 
            src={provider.profile_image} 
            alt={provider.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        </div>

        {/* Content Info */}
        <div className="flex-1 text-center sm:text-left min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-2">
            <div>
              <span className="inline-block px-2.5 py-0.5 text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 rounded-full mb-1">
                {provider.service_category}
              </span>
              <h3 className="text-lg font-bold text-slate-850 dark:text-white truncate flex items-center justify-center sm:justify-start gap-1">
                {provider.name}
                <ShieldCheck className="w-4 h-4 text-emerald-500 inline" />
              </h3>
            </div>
            
            {/* Price Badge */}
            <div className="mt-1 sm:mt-0">
              <span className="text-xl font-extrabold text-slate-900 dark:text-emerald-400">{formattedPrice}</span>
              <span className="text-xs text-slate-500 dark:text-slate-400">/service</span>
            </div>
          </div>

          {/* Rating, Experience, Location */}
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-2 text-sm text-slate-550 dark:text-slate-405 mb-4">
            {/* Rating */}
            <div className="flex items-center space-x-1">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span className="font-bold text-slate-800 dark:text-white">{provider.average_rating || 'New'}</span>
              {provider.reviews_count > 0 && (
                <span className="text-slate-400 text-xs">({provider.reviews_count} {provider.reviews_count === 1 ? 'review' : 'reviews'})</span>
              )}
            </div>

            {/* Experience */}
            <div className="flex items-center space-x-1">
              <Briefcase className="w-4 h-4 text-slate-400" />
              <span>{provider.experience} Yrs Exp</span>
            </div>

            {/* Location */}
            <div className="flex items-center space-x-1">
              <MapPin className="w-4 h-4 text-slate-400" />
              <span>{provider.city}</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
            {/* Call */}
            <a 
              href={`tel:${provider.mobile_number}`}
              onClick={(e) => {
                e.stopPropagation();
                alert(`Mock Call initiated to ${provider.name} (${provider.mobile_number})`);
              }}
              className="flex items-center space-x-1.5 px-4 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition cursor-pointer"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Call</span>
            </a>

            {/* WhatsApp */}
            <a 
              href={`https://wa.me/91${provider.mobile_number}?text=Hi%20${encodeURIComponent(provider.name)},%20I%20found%20your%2520profile%20on%20ServiceHub%20and%20want%20to%20hire%20your%20services.`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                e.stopPropagation();
                alert(`Mock WhatsApp chat opened for ${provider.name} (${provider.mobile_number})`);
              }}
              className="flex items-center space-x-1.5 px-4 py-2.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/20 hover:bg-emerald-100 dark:hover:bg-emerald-950/40 rounded-xl border border-emerald-100 dark:border-emerald-900/30 transition cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </a>

            {/* View Profile */}
            <Link 
              to={`/providers/${provider.user_id}`}
              className="flex-grow sm:flex-grow-0 ml-auto flex items-center justify-center px-5 py-2.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm hover:shadow transition"
            >
              View Profile
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
