import React, { useState } from 'react';
import { LogOut, Menu, X, User } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const Navbar = ({ onLogout, currentPage, onPageChange }) => {
  const { user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <h1 className="text-2xl font-bold text-blue-600">VideoTube</h1>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-4">
            <div className="flex items-center gap-2 text-gray-700">
              {user?.avatar && (
                <img
                  src={user.avatar}
                  alt="Avatar"
                  className="w-8 h-8 rounded-full object-cover"
                />
              )}
              <span>{user?.username}</span>
            </div>
            <button
              onClick={() => onPageChange('profile')}
              className={`px-3 py-2 rounded ${
                currentPage === 'profile'
                  ? 'bg-blue-100 text-blue-600'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <User size={20} className="inline mr-2" />
              Profile
            </button>
            <button
              onClick={() => onPageChange('tasks')}
              className={`px-3 py-2 rounded ${
                currentPage === 'tasks'
                  ? 'bg-blue-100 text-blue-600'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Tasks
            </button>
            <button
              onClick={onLogout}
              className="px-3 py-2 rounded bg-red-100 text-red-600 hover:bg-red-200 flex items-center gap-2"
            >
              <LogOut size={20} />
              Logout
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden pb-4 space-y-2">
            <button
              onClick={() => {
                onPageChange('profile');
                setMobileMenuOpen(false);
              }}
              className="block w-full text-left px-3 py-2 text-gray-600 hover:bg-gray-100 rounded"
            >
              Profile
            </button>
            <button
              onClick={() => {
                onPageChange('tasks');
                setMobileMenuOpen(false);
              }}
              className="block w-full text-left px-3 py-2 text-gray-600 hover:bg-gray-100 rounded"
            >
              Tasks
            </button>
            <button
              onClick={onLogout}
              className="block w-full text-left px-3 py-2 text-red-600 hover:bg-red-100 rounded"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;