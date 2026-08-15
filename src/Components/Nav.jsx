import React, { useState, useContext, useEffect } from 'react';
import { Menu, X, ShoppingCart, User, LogOut, ShoppingBag } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import RegalCurveLogo from '../assets/Regalcurvelogo.jpg';

const Nav = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  
  const { getCartCount, user: contextUser } = useContext(CartContext);
  const cartCount = getCartCount();
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    setCurrentUser(contextUser);
  }, [contextUser]);

  const toggleMenu = () => setIsOpen(!isOpen);

  // ✅ Scroll to top on navigation
  const handleNavigation = (path) => {
    window.scrollTo(0, 0);
    navigate(path);
    setIsOpen(false);
    setShowUserDropdown(false);
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem('customer_session');
      localStorage.removeItem('cart');
      setShowUserDropdown(false);
      setCurrentUser(null);
      
      window.scrollTo(0, 0);
      navigate('/');
      setTimeout(() => {
        window.location.reload();
      }, 100);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const handleAdminAccess = () => {
    window.scrollTo(0, 0);
    navigate('/login');
  };

  return (
    <nav className="sticky top-0 z-50 bg-gradient-to-r from-white via-blue-50 to-white shadow-lg border-b border-purple-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 🔥 UPDATED: Responsive height - smaller on mobile, larger on desktop */}
        <div className="flex justify-between items-center h-16 sm:h-20 md:h-24">
          
          {/* 🎨 LOGO - Fully Responsive with Fallback */}
          <div 
            className="flex items-center gap-2 sm:gap-3 cursor-pointer hover:opacity-90 transition-all duration-300 flex-shrink-0"
            onClick={() => handleNavigation('/')}
          >
            {/* Main Logo Image - Circular Design */}
            <img 
              src={RegalCurveLogo}
              alt="RegalCurve"
              className="h-10 sm:h-12 md:h-16 w-10 sm:w-12 md:w-16 object-cover rounded-full shadow-md cursor-pointer hover:opacity-95 transition-all duration-300 border-2 border-purple-200"
              onError={(e) => {
                // Fallback to text logo if image fails to load
                e.target.style.display = 'none';
                e.target.nextElementSibling.classList.remove('hidden');
              }}
            />
            
            {/* 🔤 Fallback Text Logo (shows only if image fails) */}
            <div className="hidden">
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold bg-gradient-to-r from-purple-600 via-purple-500 to-blue-600 bg-clip-text text-transparent">
                RegalCurve
              </h1>
            </div>
          </div>

          {/* 🖥️ Desktop Menu */}
          <div className="hidden md:flex items-center gap-6 lg:gap-8">
            {['Home', 'About', 'Services', 'Blog', 'Contact'].map((item) => (
              <button 
                key={item}
                onClick={() => handleNavigation(`/${item.toLowerCase() === 'home' ? '' : item.toLowerCase()}`)}
                className="text-slate-700 hover:text-purple-600 font-semibold text-base transition duration-300 relative group bg-none border-none cursor-pointer"
              >
                {item}
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-purple-600 to-blue-600 group-hover:w-full transition-all duration-300"></span>
              </button>
            ))}
          </div>

          {/* 🎯 Right Side Actions */}
          <div className="flex items-center gap-3 sm:gap-5">
            
            {/* 🛒 Cart Icon - Responsive sizing */}
            <button 
              onClick={() => handleNavigation('/cart')}
              className="text-purple-600 hover:text-purple-700 transition-all duration-300 relative hover:scale-110"
              title="View Cart"
              aria-label="Shopping Cart"
            >
              <ShoppingCart size={24} className="sm:w-7 sm:h-7" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 sm:-top-2 sm:-right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center font-bold animate-pulse shadow-lg">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </button>

            {/* 👤 USER MENU - Desktop Only */}
            <div className="hidden md:block">
              {currentUser ? (
                <div className="relative">
                  <button
                    onClick={() => setShowUserDropdown(!showUserDropdown)}
                    className="flex items-center gap-2 px-4 lg:px-5 py-2.5 bg-purple-50 hover:bg-purple-100 rounded-full transition-all duration-300 hover:shadow-md"
                    aria-label="User Menu"
                  >
                    <User size={22} className="text-purple-600" />
                    <span className="text-sm font-semibold text-slate-700 truncate max-w-[100px] lg:max-w-[140px]">
                      {currentUser.name || currentUser.email?.split('@')[0] || 'User'}
                    </span>
                  </button>

                  {/* 📋 Dropdown Menu */}
                  {showUserDropdown && (
                    <>
                      <div className="absolute right-0 mt-3 w-72 bg-white rounded-xl shadow-2xl border border-purple-100 py-2 z-50 animate-fadeIn">
                        {/* User Info Section */}
                        <div className="px-5 py-4 border-b border-slate-200 bg-gradient-to-r from-purple-50 to-blue-50">
                          <p className="text-sm font-semibold text-slate-900 truncate">
                            👋 {currentUser.name || 'User'}
                          </p>
                          <p className="text-xs text-slate-600 truncate mt-1">
                            {currentUser.email}
                          </p>
                        </div>

                        {/* My Purchases Link */}
                        <button
                          onClick={() => handleNavigation('/my-purchases')}
                          className="w-full px-5 py-3 text-left hover:bg-purple-50 transition-colors flex items-center gap-3"
                        >
                          <ShoppingBag size={20} className="text-purple-600" />
                          <span className="text-sm text-slate-700 font-medium">
                            My Purchases
                          </span>
                        </button>

                        {/* Cart Link */}
                        <button
                          onClick={() => handleNavigation('/cart')}
                          className="w-full px-5 py-3 text-left hover:bg-purple-50 transition-colors flex items-center gap-3"
                        >
                          <ShoppingCart size={20} className="text-purple-600" />
                          <span className="text-sm text-slate-700 font-medium">
                            My Cart ({cartCount})
                          </span>
                        </button>

                        {/* Admin Panel Link (if admin) */}
                        {(currentUser.role === 'admin' || currentUser.role === 'super_admin') && (
                          <button
                            onClick={handleAdminAccess}
                            className="w-full px-5 py-3 text-left hover:bg-orange-50 transition-colors flex items-center gap-3 text-orange-600"
                          >
                            <span className="text-sm font-semibold">🛡️ Admin Panel</span>
                          </button>
                        )}

                        <div className="border-t border-slate-200 my-2"></div>

                        {/* Logout Button */}
                        <button
                          onClick={handleLogout}
                          className="w-full px-5 py-3 text-left hover:bg-red-50 transition-colors flex items-center gap-3 text-red-600"
                        >
                          <LogOut size={20} />
                          <span className="text-sm font-semibold">Logout</span>
                        </button>
                      </div>

                      {/* Click outside to close */}
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setShowUserDropdown(false)}
                      ></div>
                    </>
                  )}
                </div>
              ) : (
                <button 
                  onClick={() => handleNavigation('/user-auth')}
                  className="px-5 lg:px-6 py-2.5 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-full font-semibold text-sm hover:shadow-lg hover:shadow-purple-500/30 transition-all duration-300 hover:scale-105"
                >
                  Login / Sign Up
                </button>
              )}
            </div>

            {/* 📱 Mobile Menu Button */}
            <button
              onClick={toggleMenu}
              className="md:hidden text-purple-600 hover:text-purple-700 transition-transform duration-300 active:scale-95"
              aria-label="Toggle Menu"
            >
              {isOpen ? <X size={32} className="sm:w-9 sm:h-9" /> : <Menu size={32} className="sm:w-9 sm:h-9" />}
            </button>
          </div>
        </div>

        {/* 📱 MOBILE MENU - Slide down animation */}
        {isOpen && (
          <div className="md:hidden pb-6 pt-4 space-y-3 border-t border-purple-100 animate-slideDown">
            
            {/* 👤 User Info Card (Mobile) */}
            {currentUser && (
              <div className="px-4 py-3 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg mb-3 border border-purple-100">
                <p className="text-sm font-semibold text-slate-900 truncate">
                  👋 {currentUser.name || 'User'}
                </p>
                <p className="text-xs text-slate-600 truncate mt-1">
                  {currentUser.email}
                </p>
              </div>
            )}

            {/* 📋 Mobile Navigation Links */}
            {['Home', 'About', 'Services', 'Blog', 'Contact', 'My Purchases', 'Cart'].map((item) => (
              <button 
                key={item}
                onClick={() => handleNavigation(`/${item.toLowerCase().replace(' ', '-') === 'home' ? '' : item.toLowerCase().replace(' ', '-')}`)}
                className="block w-full text-left px-4 py-3 text-slate-700 hover:bg-purple-100 hover:text-purple-600 rounded-lg transition-all duration-200 bg-none border-none cursor-pointer font-medium active:scale-98"
              >
                {item === 'Cart' ? `🛒 Cart (${cartCount})` : item}
              </button>
            ))}

            <div className="border-t border-purple-200 my-3"></div>

            {/* 🔐 Login/Logout Section (Mobile) */}
            {currentUser ? (
              <>
                {/* Admin Panel Button (Mobile) */}
                {(currentUser.role === 'admin' || currentUser.role === 'super_admin') && (
                  <button 
                    onClick={handleAdminAccess}
                    className="block w-full text-left px-4 py-3 bg-gradient-to-r from-orange-600 to-orange-700 text-white rounded-lg transition-all duration-300 hover:shadow-lg mb-2 font-medium active:scale-98"
                  >
                    🛡️ Admin Panel
                  </button>
                )}
                
                {/* Logout Button (Mobile) */}
                <button 
                  onClick={handleLogout}
                  className="block w-full text-left px-4 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg transition-all duration-300 hover:shadow-lg flex items-center gap-2 font-medium active:scale-98"
                >
                  <LogOut size={18} />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <button 
                onClick={() => handleNavigation('/user-auth')}
                className="block w-full text-left px-4 py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg transition-all duration-300 hover:shadow-lg font-medium active:scale-98"
              >
                Login / Sign Up
              </button>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Nav;
