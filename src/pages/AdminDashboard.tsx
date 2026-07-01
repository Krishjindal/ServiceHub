import React, { useState, useEffect } from 'react';
import { Shield, Users, Briefcase, Star, Trash2, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import api from '../services/api';
import Loader from '../components/Loader';

export const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [providers, setProviders] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'providers' | 'customers' | 'reviews'>('providers');
  const [allReviews, setAllReviews] = useState<any[]>([]);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Stats
      const statsRes = await api.get('/admin/stats');
      setStats(statsRes.data);
      
      // 2. Fetch Providers
      const provRes = await api.get('/admin/providers');
      setProviders(provRes.data);
      
      // 3. Fetch Customers
      const custRes = await api.get('/admin/customers');
      setCustomers(custRes.data);

      // Collect all reviews for moderation by looping or loading (since we can query reviews by provider,
      // or we can write a simple endpoint or fetch reviews directly).
      // Wait, let's write a simple helper on the backend if needed or just gather from providers.
      // Actually, since we want review moderation, we can fetch all reviews from providers,
      // or did we define an endpoint?
      // Ah! In `admin.py`, we have: `DELETE /admin/reviews/{review_id}`, but we didn't define a get all reviews.
      // Wait, can we fetch reviews of all approved providers or query them from the db?
      // Let's write a quick endpoint in `admin.py` to get all reviews! That would make it extremely easy.
      // Let's check: we can fetch reviews from the db. `reviews = db.reviews.find({})`.
      // Let's modify `backend/app/routers/admin.py` to add `GET /admin/reviews` so the admin can moderate reviews!
      // This is a great addition that makes the admin dashboard incredibly complete.
      // Let's call the `GET /admin/reviews` API, and if it's not implemented yet, we can write it.
      // Let's write the frontend call, and then we will update the backend `admin.py` to support it!
      const reviewsRes = await api.get('/admin/reviews');
      setAllReviews(reviewsRes.data);
      
    } catch (err) {
      console.error("Error loading admin dashboard details", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleStatusChange = async (providerId: string, newStatus: 'approved' | 'rejected') => {
    try {
      await api.post(`/admin/providers/${providerId}/status`, { status: newStatus });
      alert(`Provider status updated to ${newStatus}`);
      fetchAdminData(); // Refresh stats & lists
    } catch (err) {
      console.error("Error updating provider status", err);
      alert("Failed to update status.");
    }
  };

  const handleReviewDelete = async (reviewId: string) => {
    if (!window.confirm("Are you sure you want to delete this review? This will recalculate the provider's average ratings.")) return;
    try {
      await api.delete(`/admin/reviews/${reviewId}`);
      alert("Review deleted successfully!");
      fetchAdminData(); // Refresh list & stats
    } catch (err) {
      console.error("Error deleting review", err);
      alert("Failed to delete review.");
    }
  };

  if (loading) return <Loader fullPage size="lg" />;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b0f19] py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Banner */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 text-white flex items-center space-x-4 shadow">
          <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black">System Administration Panel</h1>
            <p className="text-xs text-slate-400">Moderation and provider approvals cockpit</p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          
          <div className="bg-white dark:bg-[#162235] border border-slate-205 dark:border-slate-800 p-5 rounded-2xl shadow-sm flex items-center space-x-4">
            <div className="p-3 bg-blue-50 dark:bg-blue-950/20 text-blue-600 rounded-xl">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Customers</p>
              <p className="text-xl font-bold dark:text-white">{stats?.total_customers}</p>
            </div>
          </div>

          <div className="bg-white dark:bg-[#162235] border border-slate-205 dark:border-slate-800 p-5 rounded-2xl shadow-sm flex items-center space-x-4">
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 rounded-xl">
              <Briefcase className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Providers</p>
              <p className="text-xl font-bold dark:text-white">{stats?.total_providers}</p>
            </div>
          </div>

          <div className="bg-white dark:bg-[#162235] border border-slate-205 dark:border-slate-800 p-5 rounded-2xl shadow-sm flex items-center space-x-4">
            <div className="p-3 bg-amber-50 dark:bg-amber-950/20 text-amber-655 rounded-xl">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Pending</p>
              <p className="text-xl font-bold dark:text-white">{stats?.pending_providers}</p>
            </div>
          </div>

          <div className="bg-white dark:bg-[#162235] border border-slate-205 dark:border-slate-800 p-5 rounded-2xl shadow-sm flex items-center space-x-4">
            <div className="p-3 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 rounded-xl">
              <Star className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Reviews</p>
              <p className="text-xl font-bold dark:text-white">{stats?.total_reviews}</p>
            </div>
          </div>

        </div>

        {/* Tab Selection */}
        <div className="bg-white dark:bg-[#162235] border border-slate-205 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-6">
          <div className="flex border-b border-slate-100 dark:border-slate-800">
            <button
              onClick={() => setActiveTab('providers')}
              className={`py-3 px-6 text-sm font-bold border-b-2 transition cursor-pointer ${
                activeTab === 'providers'
                  ? 'border-blue-650 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
              }`}
            >
              Providers Directory
            </button>
            <button
              onClick={() => setActiveTab('customers')}
              className={`py-3 px-6 text-sm font-bold border-b-2 transition cursor-pointer ${
                activeTab === 'customers'
                  ? 'border-blue-650 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
              }`}
            >
              Customers Directory
            </button>
            <button
              onClick={() => setActiveTab('reviews')}
              className={`py-3 px-6 text-sm font-bold border-b-2 transition cursor-pointer ${
                activeTab === 'reviews'
                  ? 'border-blue-650 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
              }`}
            >
              Moderate Reviews
            </button>
          </div>

          {/* Providers List View */}
          {activeTab === 'providers' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="text-slate-400 border-b border-slate-100 dark:border-slate-800 uppercase text-xs font-bold">
                    <th className="pb-3">Provider Name</th>
                    <th className="pb-3">Service</th>
                    <th className="pb-3">Location</th>
                    <th className="pb-3">Price / Exp</th>
                    <th className="pb-3">Listing Status</th>
                    <th className="pb-3 text-right">Approve / Reject</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-105 dark:divide-slate-800/80">
                  {providers.map((p) => (
                    <tr key={p._id} className="align-middle">
                      <td className="py-4">
                        <div className="flex items-center space-x-3">
                          <img src={p.profile_image} alt={p.name} className="w-10 h-10 object-cover rounded-xl" />
                          <div>
                            <p className="font-bold text-slate-800 dark:text-white">{p.name}</p>
                            <p className="text-[10px] text-slate-400">{p.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4">
                        <span className="px-2 py-0.5 text-xs font-bold bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 rounded-md">
                          {p.service_category}
                        </span>
                      </td>
                      <td className="py-4 font-semibold text-slate-700 dark:text-slate-350">{p.city}</td>
                      <td className="py-4">
                        <p className="font-bold text-slate-900 dark:text-white">₹{p.starting_price}</p>
                        <p className="text-[10px] text-slate-400">{p.experience} Yrs Exp</p>
                      </td>
                      <td className="py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                          p.status === 'approved' 
                            ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400' 
                            : p.status === 'pending'
                            ? 'bg-amber-50 dark:bg-amber-950/20 text-amber-705 dark:text-amber-400'
                            : 'bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400'
                        }`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="py-4 text-right">
                        <div className="flex justify-end gap-1.5">
                          {p.status !== 'approved' && (
                            <button
                              onClick={() => handleStatusChange(p.user_id, 'approved')}
                              className="p-2 text-emerald-650 bg-emerald-50 dark:bg-emerald-950/20 dark:text-emerald-400 hover:bg-emerald-100 rounded-xl transition cursor-pointer"
                              title="Approve Profile"
                            >
                              <CheckCircle2 className="w-5 h-5" />
                            </button>
                          )}
                          {p.status !== 'rejected' && (
                            <button
                              onClick={() => handleStatusChange(p.user_id, 'rejected')}
                              className="p-2 text-rose-600 bg-rose-50 dark:bg-rose-950/20 dark:text-rose-455 hover:bg-rose-100 rounded-xl transition cursor-pointer"
                              title="Reject Profile"
                            >
                              <XCircle className="w-5 h-5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Customers List View */}
          {activeTab === 'customers' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="text-slate-400 border-b border-slate-100 dark:border-slate-800 uppercase text-xs font-bold">
                    <th className="pb-3">Customer ID / Avatar</th>
                    <th className="pb-3">Full Name</th>
                    <th className="pb-3">Email Address</th>
                    <th className="pb-3">Account Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-105 dark:divide-slate-800/80">
                  {customers.map((c) => (
                    <tr key={c._id}>
                      <td className="py-4">
                        <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-xl flex items-center justify-center font-bold border border-slate-200 dark:border-slate-700">
                          {c.name.charAt(0)}
                        </div>
                      </td>
                      <td className="py-4 font-bold text-slate-800 dark:text-white">{c.name}</td>
                      <td className="py-4 font-medium text-slate-600 dark:text-slate-350">{c.email}</td>
                      <td className="py-4">
                        <span className="px-2 py-1 text-xs bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-bold rounded-lg uppercase">
                          {c.role}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Reviews Moderation View */}
          {activeTab === 'reviews' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="text-slate-400 border-b border-slate-100 dark:border-slate-800 uppercase text-xs font-bold">
                    <th className="pb-3">Customer</th>
                    <th className="pb-3">Rating</th>
                    <th className="pb-3">Comment / Review</th>
                    <th className="pb-3">Date</th>
                    <th className="pb-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-105 dark:divide-slate-800/80">
                  {allReviews.map((r) => (
                    <tr key={r._id} className="align-middle">
                      <td className="py-4 font-bold text-slate-800 dark:text-white">{r.customer_name}</td>
                      <td className="py-4">
                        <div className="flex items-center space-x-0.5 text-xs text-amber-500 font-bold">
                          <span>{r.rating}</span>
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        </div>
                      </td>
                      <td className="py-4 max-w-xs text-xs text-slate-500 dark:text-slate-400 truncate" title={r.comment}>
                        {r.comment}
                      </td>
                      <td className="py-4 text-xs text-slate-400 font-medium">
                        {r.created_at ? new Date(r.created_at).toLocaleDateString() : 'N/A'}
                      </td>
                      <td className="py-4 text-right">
                        <button
                          onClick={() => handleReviewDelete(r._id)}
                          className="p-2 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-xl transition cursor-pointer"
                          title="Delete Review"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
export default AdminDashboard;
