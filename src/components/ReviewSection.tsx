import React, { useState, useEffect } from 'react';
import { Star, MessageCircle, Send, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

interface Review {
  _id?: string;
  customer_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

interface ReviewSectionProps {
  providerId: string;
  initialReviews: Review[];
  onReviewSubmitted: (newAverageRating: number, newCount: number) => void;
}

export const ReviewSection: React.FC<ReviewSectionProps> = ({
  providerId,
  initialReviews,
  onReviewSubmitted
}) => {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    setReviews(initialReviews);
  }, [initialReviews]);

  const handleRatingSelect = (selectedRating: number) => {
    setRating(selectedRating);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) {
      setError("Please write a comment.");
      return;
    }
    setError('');
    setSubmitting(true);

    try {
      const response = await api.post(`/reviews/${providerId}`, {
        rating,
        comment
      });
      
      // Fetch fresh list of reviews
      const freshReviewsResponse = await api.get(`/reviews/${providerId}`);
      setReviews(freshReviewsResponse.data);
      
      // Reset form
      setComment('');
      setRating(5);
      
      // Notify parent of updated stats
      onReviewSubmitted(response.data.average_rating, response.data.reviews_count);
      alert("Review submitted successfully!");
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to submit review");
    } finally {
      setSubmitting(false);
    }
  };

  // Calculate Rating distribution stats
  const totalReviews = reviews.length;
  const ratingCounts = [0, 0, 0, 0, 0]; // 1 to 5 star counts
  reviews.forEach(r => {
    if (r.rating >= 1 && r.rating <= 5) {
      ratingCounts[r.rating - 1]++;
    }
  });

  const getPercentage = (count: number) => {
    if (totalReviews === 0) return 0;
    return Math.round((count / totalReviews) * 100);
  };

  return (
    <div className="space-y-8">
      {/* Summary Stats */}
      <div className="p-6 bg-white dark:bg-[#162235] border border-slate-205 dark:border-slate-800 rounded-3xl flex flex-col md:flex-row gap-6 items-center">
        <div className="text-center md:border-r border-slate-200 dark:border-slate-800 md:pr-10 flex-shrink-0">
          <p className="text-5xl font-black text-slate-900 dark:text-white">
            {totalReviews > 0 
              ? (reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews).toFixed(1)
              : "0.0"
            }
          </p>
          <div className="flex justify-center mt-2 mb-1">
            {[1, 2, 3, 4, 5].map((s) => {
              const avg = totalReviews > 0 ? (reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews) : 0;
              return (
                <Star
                  key={s}
                  className={`w-5 h-5 ${
                    s <= Math.round(avg) ? 'fill-amber-400 text-amber-400' : 'text-slate-200 dark:text-slate-800'
                  }`}
                />
              );
            })}
          </div>
          <p className="text-xs text-slate-400 font-semibold">{totalReviews} customer reviews</p>
        </div>

        {/* Bar Histogram */}
        <div className="flex-1 w-full space-y-2">
          {[5, 4, 3, 2, 1].map((stars) => {
            const count = ratingCounts[stars - 1];
            const percent = getPercentage(count);
            return (
              <div key={stars} className="flex items-center text-sm">
                <span className="w-12 text-slate-500 font-semibold flex items-center gap-1">
                  {stars} <Star className="w-3.5 h-3.5 fill-slate-400 text-slate-400" />
                </span>
                <div className="flex-1 h-2.5 bg-slate-105 dark:bg-slate-800 rounded-full overflow-hidden mx-3">
                  <div
                    className="h-full bg-amber-400 rounded-full"
                    style={{ width: `${percent}%` }}
                  ></div>
                </div>
                <span className="w-10 text-right text-slate-400 text-xs font-semibold">{percent}%</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Review Submission Form (Only for Customer role) */}
      {user && user.role === 'customer' ? (
        <form onSubmit={handleReviewSubmit} className="p-6 bg-slate-50 dark:bg-[#162235]/40 border border-slate-200 dark:border-slate-800 rounded-3xl space-y-4">
          <h3 className="text-md font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <MessageCircle className="w-5 h-5 text-blue-500" />
            Write a Review
          </h3>
          
          {error && <p className="text-sm font-semibold text-rose-500">{error}</p>}
          
          {/* Select Stars */}
          <div className="flex items-center space-x-2">
            <span className="text-sm text-slate-500">Your rating:</span>
            <div className="flex">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => handleRatingSelect(s)}
                  className="p-1 hover:scale-110 transition cursor-pointer"
                >
                  <Star
                    className={`w-6 h-6 ${
                      s <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-700'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Comment input */}
          <div className="relative">
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your experience working with this professional..."
              rows={3}
              className="w-full px-4 py-3 text-sm bg-white dark:bg-[#0b0f19]/40 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 dark:text-white dark:placeholder-slate-550"
            ></textarea>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2.5 font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl flex items-center gap-1.5 shadow disabled:opacity-50 transition cursor-pointer"
          >
            {submitting ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Submit Review</span>
              </>
            )}
          </button>
        </form>
      ) : (
        !user && (
          <div className="p-4 bg-blue-50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/30 rounded-2xl text-center">
            <p className="text-sm text-blue-700 dark:text-blue-400">
              Please <a href="/login" className="underline font-bold">login as a customer</a> to leave a rating and review for this service provider.
            </p>
          </div>
        )
      )}

      {/* Review Comments list */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-slate-850 dark:text-white">Customer Feedback ({totalReviews})</h3>
        
        {totalReviews === 0 ? (
          <p className="text-sm text-slate-400 py-4">No reviews yet for this professional. Be the first to review!</p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {reviews.map((rev, idx) => (
              <div key={rev._id || idx} className="py-4 first:pt-0 last:pb-0">
                <div className="flex justify-between items-start mb-1.5">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-full flex items-center justify-center border border-slate-200 dark:border-slate-700">
                      <User className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">{rev.customer_name}</h4>
                      <p className="text-[10px] text-slate-400">
                        {rev.created_at ? new Date(rev.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : 'Recently'}
                      </p>
                    </div>
                  </div>

                  {/* Stars badge */}
                  <div className="flex items-center space-x-0.5 bg-amber-50 dark:bg-amber-950/20 px-2.5 py-1 rounded-lg border border-amber-100/60 dark:border-amber-900/30">
                    <span className="text-xs font-bold text-amber-705 dark:text-amber-400">{rev.rating}</span>
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  </div>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-350 ml-10">
                  {rev.comment}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
export default ReviewSection;
