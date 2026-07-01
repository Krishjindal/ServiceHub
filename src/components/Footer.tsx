import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock, ShieldCheck } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 border-t border-slate-805">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="space-y-4">
            <span className="text-2xl font-extrabold tracking-tight text-white">
              Service<span className="text-emerald-500">Hub</span>
            </span>
            <p className="text-sm">
              Your trusted marketplace for local professional services. Find verified electricians, plumbers, carpenters, drivers, and more in seconds.
            </p>
            <div className="flex items-center space-x-2 text-xs text-slate-500">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>100% Verified Professionals Only</span>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Popular Services</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/search?category=Electrician" className="hover:text-white transition">Electricians</Link></li>
              <li><Link to="/search?category=Plumber" className="hover:text-white transition">Plumbers</Link></li>
              <li><Link to="/search?category=Carpenter" className="hover:text-white transition">Carpenters</Link></li>
              <li><Link to="/search?category=Driver" className="hover:text-white transition">Drivers & Chauffeurs</Link></li>
              <li><Link to="/search?category=AC%20Technician" className="hover:text-white transition">AC & Appliance Repair</Link></li>
            </ul>
          </div>

          {/* Cities */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Cities We Serve</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/search?city=Delhi" className="hover:text-white transition">Delhi NCR</Link></li>
              <li><Link to="/search?city=Noida" className="hover:text-white transition">Noida</Link></li>
              <li><Link to="/search?city=Gurgaon" className="hover:text-white transition">Gurgaon</Link></li>
              <li><Link to="/search?city=Mumbai" className="hover:text-white transition">Mumbai</Link></li>
              <li><Link to="/search?city=Bangalore" className="hover:text-white transition">Bangalore</Link></li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Support</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center space-x-2">
                <MapPin className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                <span>Connaught Place, New Delhi, India</span>
              </li>
              <li className="flex items-center space-x-2">
                <Phone className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                <span>+91 98765 43210</span>
              </li>
              <li className="flex items-center space-x-2">
                <Mail className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                <span>support@servicehub.com</span>
              </li>
              <li className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                <span>24/7 Customer Helpline</span>
              </li>
            </ul>
          </div>
        </div>

        <hr className="border-slate-800 my-8" />

        <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <p>© {new Date().getFullYear()} ServiceHub Technologies Pvt. Ltd. All rights reserved.</p>
          <div className="flex space-x-4 mt-4 sm:mt-0">
            <span className="hover:text-slate-400 transition cursor-pointer">Privacy Policy</span>
            <span className="hover:text-slate-400 transition cursor-pointer">Terms of Service</span>
            <span className="hover:text-slate-400 transition cursor-pointer">Trust & Safety</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
