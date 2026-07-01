import React, { useState } from 'react';
import { X, Calendar, Clock, CheckCircle2, MessageSquare, Phone } from 'lucide-react';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  provider: {
    user_id: string;
    name: string;
    service_category: string;
    availability: string[];
    starting_price: number;
    mobile_number: string;
  };
}

export const BookingModal: React.FC<BookingModalProps> = ({ isOpen, onClose, provider }) => {
  const [selectedDay, setSelectedDay] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [note, setNote] = useState<string>('');
  const [isSuccess, setIsSuccess] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  if (!isOpen) return null;

  const timeSlots = ["09:00 AM - 12:00 PM", "12:00 PM - 03:00 PM", "03:00 PM - 06:00 PM", "06:00 PM - 09:00 PM"];

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDay || !selectedTime) {
      alert("Please select a day and a time slot.");
      return;
    }
    
    setLoading(true);
    // Simulate API booking
    setTimeout(() => {
      setLoading(false);
      setIsSuccess(true);
      
      // Save mockup booking to localstorage history
      const savedBookings = JSON.parse(localStorage.getItem('mock_bookings') || '[]');
      savedBookings.unshift({
        id: Math.random().toString(36).substr(2, 9),
        provider_name: provider.name,
        service_category: provider.service_category,
        date: selectedDay,
        time: selectedTime,
        price: provider.starting_price,
        status: 'Scheduled',
        created_at: new Date().toISOString()
      });
      localStorage.setItem('mock_bookings', JSON.stringify(savedBookings));
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="relative w-full max-w-lg overflow-hidden transition-all bg-white dark:bg-[#162235] border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-xl font-bold text-slate-905 dark:text-white">
            {isSuccess ? "Booking Confirmed!" : `Book ${provider.name}`}
          </h2>
          <button 
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {isSuccess ? (
          /* Success Screen */
          <div className="p-8 text-center flex flex-col items-center">
            <div className="w-16 h-16 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-500 rounded-full flex items-center justify-center mb-4 border border-emerald-100 dark:border-emerald-900/40">
              <CheckCircle2 className="w-10 h-10 animate-bounce" />
            </div>
            
            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-2">Awesome! Booking Scheduled</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mb-6">
              Your appointment has been successfully scheduled for <span className="font-semibold text-slate-800 dark:text-white">{selectedDay} ({selectedTime})</span>. The professional will reach out to you shortly.
            </p>

            {/* Provider contact details inside confirmation */}
            <div className="w-full bg-slate-50 dark:bg-[#0b0f19]/50 rounded-2xl p-4 border border-slate-100 dark:border-slate-800/80 mb-6 flex flex-col gap-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">Total Price Estimate:</span>
                <span className="font-bold text-slate-900 dark:text-emerald-400">₹{provider.starting_price}</span>
              </div>
              <hr className="border-slate-200 dark:border-slate-800" />
              <div className="flex justify-center gap-3">
                <a
                  href={`tel:${provider.mobile_number}`}
                  onClick={() => alert(`Dialing provider ${provider.mobile_number}`)}
                  className="flex items-center space-x-1.5 px-4 py-2.5 text-xs font-bold text-slate-700 dark:text-slate-200 bg-white dark:bg-[#162235] hover:bg-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm cursor-pointer"
                >
                  <Phone className="w-4 h-4 text-blue-500" />
                  <span>Call Provider</span>
                </a>
                <a
                  href={`https://wa.me/91${provider.mobile_number}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center space-x-1.5 px-4 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-sm cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Chat on WhatsApp</span>
                </a>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-full py-3 font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-2xl transition"
            >
              Done
            </button>
          </div>
        ) : (
          /* Form Screen */
          <form onSubmit={handleBookingSubmit} className="p-6 space-y-6">
            {/* Choose Available Day */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-350 mb-2.5 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-blue-500" />
                Select Appointment Day
              </label>
              
              {provider.availability.length > 0 ? (
                <div className="grid grid-cols-3 gap-2">
                  {provider.availability.map((day) => (
                    <button
                      key={day}
                      type="button"
                      onClick={() => setSelectedDay(day)}
                      className={`py-2 px-3 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                        selectedDay === day
                          ? 'bg-blue-600 border-blue-600 text-white shadow-md'
                          : 'bg-white dark:bg-[#0b0f19]/30 border-slate-205 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-400">No specific availability days listed. Please select custom contact.</p>
              )}
            </div>

            {/* Time Slot */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-350 mb-2.5 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-blue-500" />
                Select Preferable Time Slot
              </label>
              <div className="grid grid-cols-2 gap-2">
                {timeSlots.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setSelectedTime(slot)}
                    className={`py-2.5 px-3 text-xs font-semibold rounded-xl border text-left transition-all cursor-pointer ${
                      selectedTime === slot
                        ? 'bg-blue-600 border-blue-600 text-white shadow-md'
                        : 'bg-white dark:bg-[#0b0f19]/30 border-slate-205 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            {/* Note / Message */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-350 mb-2 flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4 text-blue-500" />
                Additional Instructions (Optional)
              </label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Describe your issue or any specific requirements (e.g. Bring a step-ladder, repair kitchen pipe leakage...)"
                rows={3}
                className="w-full px-4 py-3 text-sm bg-white dark:bg-[#0b0f19]/40 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 dark:text-white dark:placeholder-slate-500"
              ></textarea>
            </div>

            {/* Pricing Summary */}
            <div className="bg-slate-50 dark:bg-[#0b0f19]/30 rounded-2xl p-4 border border-slate-100 dark:border-slate-800 flex justify-between items-center">
              <div>
                <p className="text-xs text-slate-400">Starting Price Estimate</p>
                <p className="text-sm font-bold text-slate-700 dark:text-slate-200">Consultation/Job Fee</p>
              </div>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-emerald-400">₹{provider.starting_price}</p>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-2xl shadow-lg shadow-blue-500/20 transition disabled:opacity-50 flex items-center justify-center cursor-pointer"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                "Schedule Booking"
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
