import React, { useEffect, useRef, useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { Star, ShoppingCart, Loader, Plus, X, Mail, Users, PenTool, TrendingUp, Cpu, Globe, Briefcase, Megaphone } from 'lucide-react';
import { supabase } from '../../services/supabase';
import { CartContext } from '../../context/CartContext';

const Services = () => {
  const navigate = useNavigate();
  const { addToCart, cartItems, user, loading: authLoading } = useContext(CartContext);
  
  const [isVisible, setIsVisible] = useState({});
  const [counts, setCounts] = useState({
    projects: 0,
    clients: 0,
    team: 0,
    awards: 0
  });
  const [services, setServices] = useState([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');
  const [addedItems, setAddedItems] = useState({});
  
  // ✅ NEW: Service Modal States
  const [selectedService, setSelectedService] = useState(null);
  const [showServiceModal, setShowServiceModal] = useState(false);
  
  const observerRefs = useRef([]);
  const hasAnimated = useRef(false);

  // ✅ Common scroll to top function
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  // ✅ Service Icons Mapping
  const serviceIcons = {
    'Email Marketing': Mail,
    'Affiliate Marketing': TrendingUp,
    'Logo Design & Branding Kits': PenTool,
    'Social Media Management': Users,
    'CRM Integration': Cpu,
    'WordPress & Marketing': Globe,
    'Business Solutions': Briefcase,
    'Digital Marketing': Megaphone
  };

  // ✅ Default service colors
  const serviceColors = {
    'Email Marketing': 'from-blue-500 to-cyan-500',
    'Affiliate Marketing': 'from-green-500 to-emerald-500',
    'Logo Design & Branding Kits': 'from-pink-500 to-rose-500',
    'Social Media Management': 'from-purple-500 to-violet-500',
    'CRM Integration': 'from-indigo-500 to-blue-500',
    'WordPress & Marketing': 'from-orange-500 to-amber-500',
    'Business Solutions': 'from-teal-500 to-cyan-500',
    'Digital Marketing': 'from-red-500 to-orange-500'
  };

  // ✅ FIXED: Using Pexels images (always working)
  const portfolioImages = [
    { 
      type: 'Email Marketing', 
      img: 'https://images.pexels.com/photos/669622/pexels-photo-669622.jpeg?auto=compress&cs=tinysrgb&w=600&h=400',
      fallback: 'https://images.pexels.com/photos/669622/pexels-photo-669622.jpeg?auto=compress&cs=tinysrgb&w=600'
    },
    { 
      type: 'Logo Design', 
      img: 'https://images.pexels.com/photos/270408/pexels-photo-270408.jpeg?auto=compress&cs=tinysrgb&w=600&h=400',
      fallback: 'https://images.pexels.com/photos/270408/pexels-photo-270408.jpeg?auto=compress&cs=tinysrgb&w=600'
    },
    { 
      type: 'Social Media', 
      img: 'https://images.pexels.com/photos/267350/pexels-photo-267350.jpeg?auto=compress&cs=tinysrgb&w=600&h=400',
      fallback: 'https://images.pexels.com/photos/267350/pexels-photo-267350.jpeg?auto=compress&cs=tinysrgb&w=600'
    },
    { 
      type: 'Business Website', 
      img: 'https://images.pexels.com/photos/3183197/pexels-photo-3183197.jpeg?auto=compress&cs=tinysrgb&w=600&h=400',
      fallback: 'https://images.pexels.com/photos/3183197/pexels-photo-3183197.jpeg?auto=compress&cs=tinysrgb&w=600'
    },
    { 
      type: 'E-commerce', 
      img: 'https://images.pexels.com/photos/633409/pexels-photo-633409.jpeg?auto=compress&cs=tinysrgb&w=600&h=400',
      fallback: 'https://images.pexels.com/photos/633409/pexels-photo-633409.jpeg?auto=compress&cs=tinysrgb&w=600'
    }
  ];

  // ✅ FIXED: Hero image with Pexels URL
  const heroImage = 'https://images.pexels.com/photos/669621/pexels-photo-669621.jpeg?auto=compress&cs=tinysrgb&w=2000&h=600&fit=crop';

  // ✅ FIXED: Profile image for work completed
  const workCompletedImage = 'https://images.pexels.com/photos/3184338/pexels-photo-3184338.jpeg?auto=compress&cs=tinysrgb&w=400&h=400&fit=crop';

  // ✅ Default fallback services (if no data from database)
  const fallbackServices = [
    {
      id: 1,
      number: '01',
      category: 'DIGITAL MARKETING',
      title: 'Email Marketing',
      description: 'Complete email marketing solutions including campaign design, automation, analytics and subscriber management. Drive conversions with targeted email campaigns.',
      features: ['Campaign Design', 'Email Automation', 'Analytics Dashboard', 'Subscriber Management', 'A/B Testing'],
      color: 'from-blue-500 to-cyan-500',
      price: 8999,
      icon: 'Mail'
    },
    {
      id: 2,
      number: '02',
      category: 'AFFILIATE NETWORK',
      title: 'Affiliate Marketing',
      description: 'Build and manage profitable affiliate marketing programs. Track performance, manage affiliates and maximize your revenue through strategic partnerships.',
      features: ['Program Setup', 'Affiliate Tracking', 'Performance Analytics', 'Payment Processing', 'Network Management'],
      color: 'from-green-500 to-emerald-500',
      price: 12999,
      icon: 'TrendingUp'
    },
    {
      id: 3,
      number: '03',
      category: 'BRANDING',
      title: 'Logo Design & Branding Kits',
      description: 'Professional logo design with complete branding kits including business cards, letterheads, social media templates and brand guidelines.',
      features: ['Logo Design', 'Brand Guidelines', 'Business Cards', 'Social Media Kit', 'Stationery Design'],
      color: 'from-pink-500 to-rose-500',
      price: 6999,
      icon: 'PenTool'
    },
    {
      id: 4,
      number: '04',
      category: 'SOCIAL MEDIA',
      title: 'Social Media Management',
      description: 'Full social media management including content creation, scheduling, community management and performance analytics across all platforms.',
      features: ['Content Creation', 'Scheduling', 'Community Management', 'Analytics Reports', 'Ad Campaigns'],
      color: 'from-purple-500 to-violet-500',
      price: 14999,
      icon: 'Users'
    },
    {
      id: 5,
      number: '05',
      category: 'BUSINESS TOOLS',
      title: 'CRM Integration',
      description: 'Seamless CRM integration with your existing systems. Custom CRM solutions to manage customer relationships and improve business efficiency.',
      features: ['System Integration', 'Custom CRM Setup', 'Data Migration', 'Training & Support', 'API Development'],
      color: 'from-indigo-500 to-blue-500',
      price: 19999,
      icon: 'Cpu'
    },
    {
      id: 6,
      number: '06',
      category: 'WEB DEVELOPMENT',
      title: 'WordPress & Marketing',
      description: 'Complete WordPress website development with integrated marketing solutions. SEO optimized, mobile responsive websites that drive results.',
      features: ['WordPress Development', 'SEO Optimization', 'Mobile Responsive', 'Plugin Integration', 'Maintenance'],
      color: 'from-orange-500 to-amber-500',
      price: 15999,
      icon: 'Globe'
    },
    {
      id: 7,
      number: '07',
      category: 'BUSINESS SOLUTIONS',
      title: 'Business Solutions',
      description: 'Comprehensive business solutions including process optimization, digital transformation and strategic consulting for business growth.',
      features: ['Business Analysis', 'Process Optimization', 'Digital Transformation', 'Strategic Consulting', 'Growth Planning'],
      color: 'from-teal-500 to-cyan-500',
      price: 24999,
      icon: 'Briefcase'
    },
    {
      id: 8,
      number: '08',
      category: 'MARKETING',
      title: 'Digital Marketing',
      description: 'End-to-end digital marketing services including SEO, PPC, content marketing and social media advertising to grow your online presence.',
      features: ['SEO Services', 'PPC Campaigns', 'Content Marketing', 'Social Media Ads', 'Analytics & Reporting'],
      color: 'from-red-500 to-orange-500',
      price: 17999,
      icon: 'Megaphone'
    }
  ];

  const technologies = [
    { name: 'EMAIL MARKETING', icon: '📧', color: 'from-blue-500 to-blue-600' },
    { name: 'SOCIAL MEDIA', icon: '📱', color: 'from-purple-500 to-purple-600' },
    { name: 'SEO', icon: '🔍', color: 'from-green-500 to-green-600' },
    { name: 'ANALYTICS', icon: '📊', color: 'from-cyan-500 to-cyan-600' },
    { name: 'DESIGN', icon: '🎨', color: 'from-pink-500 to-pink-600' },
    { name: 'DEVELOPMENT', icon: '💻', color: 'from-indigo-500 to-indigo-600' }
  ];

  const partners = [
    'TechCorp', 'InnovateLabs', 'Digital Dynamics', 'CloudSync', 'DataFlow', 'NextGen Solutions', 'WebMasters', 'BrandBoost'
  ];

  // Fetch services from Supabase
  const fetchServices = async () => {
    try {
      setServicesLoading(true);
      console.log('🔍 Fetching services from database...');
      
      const { data, error } = await supabase
        .from('services')
        .select('*')
        .order('id', { ascending: true });

      if (error) {
        console.error('❌ Error fetching services:', error.message);
        console.error('❌ Full error:', error);
        setServices(fallbackServices);
        return;
      }

      console.log('✅ Services fetched successfully:', data);
      
      if (data && data.length > 0) {
        // Map database services with proper structure
        const servicesWithDefaults = data.map((service, index) => ({
          ...service,
          id: service.id || index + 1,
          number: service.number || `0${index + 1}`,
          title: service.title || fallbackServices[index]?.title || `Service ${index + 1}`,
          category: service.category || fallbackServices[index]?.category || 'SERVICE',
          description: service.description || 'Professional service with complete solutions.',
          price: service.price || 5999,
          color: service.color || serviceColors[service.title] || 'from-purple-500 to-purple-600',
          features: service.features || ['Professional Service', '24/7 Support', 'Quality Guaranteed', 'Regular Updates'],
          icon: service.icon || serviceIcons[service.title] || 'Globe',
          image_url: service.image_url // ✅ Map image_url from database
        }));
        setServices(servicesWithDefaults);
        console.log('📊 Processed services:', servicesWithDefaults);
      } else {
        console.log('⚠️ No services in database, using fallback');
        setServices(fallbackServices);
      }
    } catch (err) {
      console.error('❌ Supabase connection error:', err);
      setServices(fallbackServices);
    } finally {
      setServicesLoading(false);
    }
  };

  // Check if item is already in cart
  const isInCart = (serviceId) => {
    return cartItems.some(item => item.id === serviceId);
  };

  // ✅ NEW: Handle Service Card Click (Open Modal)
  const handleServiceCardClick = (service) => {
    console.log('📱 Service card clicked:', service.title);
    setSelectedService(service);
    setShowServiceModal(true);
    scrollToTop();
  };

  // ✅ NEW: Handle Add to Cart from Modal
  const handleAddToCartFromModal = async () => {
    console.log('🛒 ========== handleAddToCartFromModal START ==========');
    
    if (!selectedService) return;
    
    // Check if user is logged in
    if (!user) {
      console.log('❌ User not logged in, redirecting to auth...');
      
      // Show notification
      setNotificationMessage('⚠️ Please login to add items to cart');
      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 2000);
      
      // Close modal
      setShowServiceModal(false);
      
      // Redirect to login
      setTimeout(() => {
        scrollToTop();
        navigate('/user-auth', { 
          state: { from: '/services' }
        });
      }, 2000);
      
      console.log('🛒 ========== handleAddToCartFromModal END (Not logged in) ==========');
      return;
    }

    // User is logged in, proceed with adding to cart
    const cartItem = {
      id: selectedService.id,
      title: selectedService.title,
      category: selectedService.category,
      price: selectedService.price || 5999,
      number: selectedService.number,
      description: selectedService.description,
      color: selectedService.color
    };

    console.log('📦 Prepared cart item:', cartItem);
    
    // Call CartContext's addToCart function
    console.log('📤 Calling addToCart...');
    await addToCart(cartItem);
    
    // Mark this item as added
    setAddedItems(prev => ({ ...prev, [selectedService.id]: true }));
    
    // Show notification
    setNotificationMessage(`✅ ${selectedService.title} added to cart!`);
    setShowNotification(true);
    
    // Close modal after adding
    setTimeout(() => {
      setShowServiceModal(false);
      setShowNotification(false);
      setTimeout(() => {
        setAddedItems(prev => ({ ...prev, [selectedService.id]: false }));
      }, 1000);
    }, 2000);

    console.log('🛒 ========== handleAddToCartFromModal END (Added to cart) ==========');
  };

  // ✅ NEW: Close Modal Function
  const closeServiceModal = () => {
    setShowServiceModal(false);
    setSelectedService(null);
  };

  // Get Service Icon Component
  const getServiceIcon = (serviceTitle) => {
    const IconComponent = serviceIcons[serviceTitle] || Globe;
    return <IconComponent size={24} className="text-white" />;
  };

  const handleGetStarted = () => {
    scrollToTop();
    navigate('/contact');
  };

  const handleViewCart = () => {
    scrollToTop();
    navigate('/cart');
  };

  const handleHomeClick = () => {
    scrollToTop();
    navigate('/');
  };

  // Fetch services on component mount
  useEffect(() => {
    fetchServices();
    // Scroll to top when component mounts
    setTimeout(() => {
      scrollToTop();
    }, 100);
  }, []);

  // Load added items state from cart
  useEffect(() => {
    const added = {};
    cartItems.forEach(item => {
      added[item.id] = true;
    });
    setAddedItems(added);
  }, [cartItems]);

  // Intersection Observer setup
  useEffect(() => {
    const observers = [];
    
    observerRefs.current.forEach((ref, index) => {
      if (ref) {
        const observer = new IntersectionObserver(
          ([entry]) => {
            if (entry.isIntersecting) {
              setIsVisible(prev => ({ ...prev, [index]: true }));
              
              if (index === 5 && !hasAnimated.current) {
                hasAnimated.current = true;
                animateCounter('projects', 22594);
                animateCounter('clients', 5100);
                animateCounter('team', 233);
                animateCounter('awards', 250);
              }
            }
          },
          { threshold: 0.1 }
        );
        observer.observe(ref);
        observers.push(observer);
      }
    });

    return () => {
      observers.forEach(observer => observer.disconnect());
    };
  }, []);

  const animateCounter = (key, target) => {
    const duration = 2000;
    const steps = 60;
    const increment = target / steps;
    let current = 0;
    
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        setCounts(prev => ({ ...prev, [key]: target }));
        clearInterval(timer);
      } else {
        setCounts(prev => ({ ...prev, [key]: Math.floor(current) }));
      }
    }, duration / steps);
  };

  const addToRefs = (el, index) => {
    if (el && !observerRefs.current.includes(el)) {
      observerRefs.current[index] = el;
    }
  };

  // ✅ Show loading while checking auth
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-blue-50">
        <Loader className="w-12 h-12 text-purple-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="w-full bg-gradient-to-br from-white via-purple-50 to-blue-50">
      {/* Notification Toast */}
      {showNotification && (
        <div className={`fixed top-6 right-6 z-50 px-6 py-4 rounded-lg shadow-lg animate-pulse ${
          notificationMessage.includes('⚠️') 
            ? 'bg-orange-500 text-white' 
            : 'bg-green-500 text-white'
        }`}>
          {notificationMessage}
        </div>
      )}

      {/* ✅ Service Details Modal */}
      {showServiceModal && selectedService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="relative w-full max-w-4xl bg-gradient-to-br from-white via-purple-50 to-blue-50 rounded-2xl shadow-2xl border-2 border-purple-300 max-h-[90vh] overflow-y-auto">
            {/* Close Button */}
            <button
              onClick={closeServiceModal}
              className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/90 shadow-lg flex items-center justify-center hover:bg-white hover:scale-110 transition-all duration-300"
            >
              <X size={24} className="text-purple-600" />
            </button>

            <div className="p-6 md:p-8">
                {/* Service Header */}
                <div className="flex flex-col md:flex-row items-start gap-6 mb-8">
                  {selectedService.image_url ? (
                     <div className="w-full md:w-1/3 aspect-video rounded-2xl overflow-hidden shadow-lg border-2 border-purple-100">
                      <img 
                        src={selectedService.image_url} 
                        alt={selectedService.title} 
                        className="w-full h-full object-cover"
                        loading="lazy"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.style.display = 'none';
                          e.target.parentElement.innerHTML = `
                            <div class="w-full h-full bg-gradient-to-br ${selectedService.color || 'from-purple-500 to-purple-600'} flex items-center justify-center">
                              <div class="text-white text-6xl font-bold">${selectedService.number}</div>
                            </div>
                          `;
                        }}
                      />
                    </div>
                  ) : (
                    <div className={`w-24 h-24 rounded-2xl bg-gradient-to-br ${selectedService.color || 'from-purple-500 to-purple-600'} text-white flex items-center justify-center text-4xl font-bold shadow-lg flex-shrink-0`}>
                      {selectedService.number}
                    </div>
                  )}
                  
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-purple-600 tracking-widest mb-2">
                      {selectedService.category}
                    </p>
                    <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">
                      {selectedService.title}
                    </h2>
                    <p className="text-2xl font-bold text-green-600">
                      ₹{selectedService.price.toLocaleString() || '5,999'}
                    </p>
                  </div>
                </div>

              {/* Service Description */}
              <div className="mb-8">
                <h3 className="text-xl font-semibold text-slate-900 mb-4">Service Description</h3>
                <p className="text-slate-700 leading-relaxed">
                  {selectedService.description || 'No description available.'}
                </p>
              </div>

              {/* Service Features */}
              <div className="mb-8">
                <h3 className="text-xl font-semibold text-slate-900 mb-4">What's Included</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {(selectedService.features || []).map((feature, idx) => (
                    <div key={idx} className="flex items-center gap-3 bg-white p-4 rounded-xl border border-purple-100">
                      <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
                        <Plus size={16} className="text-purple-600" />
                      </div>
                      <span className="text-slate-700 font-medium">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Add to Cart Section */}
              <div className="bg-gradient-to-r from-purple-50 to-white rounded-2xl p-6 border-2 border-purple-200">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div>
                    <p className="text-slate-600 mb-2">Ready to get started?</p>
                    <p className="text-2xl font-bold text-green-600">
                      ₹{selectedService.price.toLocaleString() || '5,999'} 
                      <span className="text-sm text-slate-500 font-normal ml-2">(one-time payment)</span>
                    </p>
                  </div>
                  
                  <div className="flex flex-col items-center gap-4">
                    <button
                      onClick={handleAddToCartFromModal}
                      disabled={isInCart(selectedService.id)}
                      className={`px-8 py-3 rounded-full flex items-center gap-3 transition-all duration-300 ${
                        isInCart(selectedService.id)
                          ? 'bg-gradient-to-br from-green-500 to-green-600 cursor-not-allowed'
                          : `bg-gradient-to-br ${selectedService.color || 'from-purple-500 to-purple-600'} hover:scale-105 hover:shadow-lg`
                      }`}
                    >
                      <ShoppingCart size={20} className="text-white" />
                      <span className="text-white font-semibold">
                        {isInCart(selectedService.id) ? "ADDED TO CART" : "ADD TO CART"}
                      </span>
                    </button>
                    
                    {!user && (
                      <p className="text-sm text-orange-600 text-center">
                        ⚠️ Please login to add items to cart
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Google Rating */}
              <div className="mt-6 flex justify-center">
                <div className="flex items-center gap-2 bg-white px-6 py-3 rounded-full shadow-md">
                  <span className="text-2xl">G</span>
                  <div>
                    <div className="flex gap-0.5">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} size={14} className="fill-yellow-400 text-yellow-400" />
                      ))}
                    </div>
                    <p className="text-sm text-slate-600">4.8 Rating on Google</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ✅ FIXED: Hero Section with Pexels Image */}
      <section className="relative h-[300px] md:h-[350px] overflow-hidden">
        <div className="absolute inset-0">
          <img 
            src={heroImage}
            alt="Services"
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = 'https://images.pexels.com/photos/669621/pexels-photo-669621.jpeg?auto=compress&cs=tinysrgb&w=800';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-900/70 to-slate-900/50"></div>
        </div>
        
        <div className="relative h-full flex flex-col items-center justify-center text-center px-4 pt-12">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4 animate-fade-in">
            Our Services
          </h1>
          <div className="flex items-center gap-2 text-white text-lg animate-slide-up">
            <span 
              onClick={handleHomeClick}
              className="hover:text-purple-400 transition-colors cursor-pointer"
            >
              Home
            </span>
            <span>→</span>
            <span className="text-purple-400 font-medium">Services</span>
          </div>
        </div>
      </section>

      {/* ✅ UPDATED: Services Grid Section */}
      <section className="py-12 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
              All Digital Services
            </h2>
            <p className="text-slate-600">
              Showing All {services.length} Results
            </p>
            <div className="mt-4 text-sm text-slate-500">
              Default sorting
            </div>
          </div>

          {/* Services Grid */}
          {servicesLoading ? (
            <div className="flex justify-center items-center py-20">
              <Loader className="w-12 h-12 text-purple-600 animate-spin" />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {services.map((service) => {
                const isItemInCart = isInCart(service.id);
                const IconComponent = serviceIcons[service.title] || Globe;
                
                return (
                  <div 
                    key={service.id}
                    onClick={() => handleServiceCardClick(service)}
                    className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-lg hover:shadow-2xl hover:border-purple-300 transition-all duration-300 cursor-pointer group"
                  >
                    {/* Service Image or Icon Section */}
                    <div className="h-48 relative overflow-hidden">
                      {service.image_url ? (
                        <div className="w-full h-full relative group-hover:scale-110 transition-transform duration-700">
                          <img 
                            src={service.image_url} 
                            alt={service.title} 
                            className="w-full h-full object-cover"
                            loading="lazy"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.style.display = 'none';
                              e.target.parentElement.innerHTML = `
                                <div class="w-full h-full bg-gradient-to-br ${service.color || 'from-purple-500 to-purple-600'} flex items-center justify-center">
                                  <div class="text-white text-6xl font-bold">${service.number}</div>
                                </div>
                              `;
                            }}
                          />
                          <div className={`absolute inset-0 bg-gradient-to-t ${service.color ? service.color.replace('from-', 'from-').replace('to-', 'to-') : 'from-purple-900/80'} to-transparent opacity-60`}></div>
                          <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-purple-700 shadow-lg z-10">
                            {service.number}
                          </div>
                        </div>
                      ) : (
                        <div className={`w-full h-full bg-gradient-to-br ${service.color || 'from-purple-500 to-purple-600'} flex items-center justify-center relative`}>
                          <div className="relative z-10">
                            <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                              <IconComponent size={32} className="text-white" />
                            </div>
                            <span className="text-white font-bold text-lg">{service.number}</span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Service Content */}
                    <div className="p-6">
                      {/* Category Badge */}
                      <div className="mb-2">
                        <span className="text-xs font-semibold text-purple-600 tracking-wider">
                          {service.category}
                        </span>
                      </div>

                      {/* Service Title */}
                      <h3 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-purple-600 transition-colors">
                        {service.title}
                      </h3>

                      {/* Description */}
                      <p className="text-slate-600 text-sm mb-4 line-clamp-2">
                        {service.description}
                      </p>

                      {/* Price */}
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-2xl font-bold text-green-600">
                          ₹{service.price.toLocaleString()}
                        </span>
                        <span className="text-xs text-slate-500">one-time</span>
                      </div>

                      {/* Cart Status & Button */}
                      <div className="flex items-center justify-between mb-4">
                        <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                          isItemInCart 
                            ? 'bg-green-100 text-green-700 border border-green-300'
                            : 'bg-purple-100 text-purple-700 border border-purple-300'
                        }`}>
                          {isItemInCart ? '✓ In Cart' : 'Available'}
                        </div>
                        
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleServiceCardClick(service);
                          }}
                          className="px-4 py-2 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-full text-sm font-medium hover:shadow-lg hover:shadow-purple-500/30 transition-all duration-300 hover:scale-105"
                        >
                          View Details
                        </button>
                      </div>

                      {/* Rating */}
                      <div className="pt-4 border-t border-slate-100">
                        <div className="flex items-center gap-2">
                          <div className="flex gap-0.5">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} size={12} className="fill-yellow-400 text-yellow-400" />
                            ))}
                          </div>
                          <span className="text-xs text-slate-600">4.8 Rating</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* View Cart Button */}
          <div className="text-center mt-12">
            <button 
              onClick={handleViewCart}
              className="px-8 py-3 bg-gradient-to-r from-green-600 to-green-500 text-white rounded-full font-semibold hover:shadow-lg hover:shadow-green-500/30 transition-all duration-300 flex items-center gap-2 mx-auto group hover:scale-105"
            >
              <ShoppingCart size={20} />
              <span>VIEW CART ({cartItems.length})</span>
            </button>
          </div>
        </div>
      </section>

      {/* ✅ FIXED: Portfolio Grid with Pexels Images */}
      <section className="py-12 px-4 bg-gradient-to-br from-purple-50 to-blue-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
              Our Portfolio
            </h2>
            <p className="text-slate-600">
              See our recent work across different service categories
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {portfolioImages.map((item, idx) => (
              <div 
                key={idx}
                className="relative rounded-2xl overflow-hidden shadow-xl border border-purple-200 group h-64 transition-all duration-700 hover:shadow-2xl"
              >
                <img 
                  src={item.img}
                  alt={item.type}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = item.fallback;
                  }}
                  loading="lazy"
                />
                
                <div className="absolute inset-0 bg-gradient-to-t from-purple-900/80 via-purple-900/40 to-transparent"></div>
                <div className="absolute bottom-6 left-6 right-6">
                  <p className="text-white font-semibold text-lg">{item.type}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Partners Logo Section */}
      <section className="py-12 px-4 bg-gradient-to-br from-white via-purple-50 to-blue-50">
        <div className="max-w-7xl mx-auto">
          {/* Section Header */}
          <div className="text-center mb-10">
            <p className="text-sm font-semibold text-purple-600 tracking-widest mb-2">🤝 TRUSTED BY</p>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-3">
              Our Client Companies
            </h2>
            <p className="text-slate-600 max-w-2xl mx-auto">
              Partnering with leading brands to deliver exceptional digital solutions
            </p>
          </div>
          
          {/* Partners Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {partners.map((partner, idx) => (
              <div 
                key={idx}
                className="bg-white rounded-xl p-6 border-2 border-purple-100 hover:border-purple-400 transition-all duration-300 hover:shadow-xl text-center group hover:scale-105 cursor-pointer"
              >
                <div className="text-lg md:text-xl font-bold text-slate-700 group-hover:text-purple-600 transition-colors">
                  {partner}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ✅ FIXED: Work Completed Section */}
      <section className="py-12 px-4 bg-gradient-to-br from-purple-50 to-blue-50">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <p className="text-sm font-semibold text-purple-600 tracking-widest mb-4">⚡ OUR BEST SERVICES</p>
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-6">
                Why Choose<br />Our Services?
              </h2>
              <p className="text-slate-700 mb-8 leading-relaxed">
                We provide professional digital services with guaranteed results. Our team of experts ensures quality delivery and customer satisfaction.
              </p>

              <div className="bg-gradient-to-br from-white to-purple-50 rounded-2xl p-6 border-2 border-purple-200 mb-8">
                <div className="flex items-center gap-6">
                  <div className="relative">
                    <img 
                      src={workCompletedImage}
                      alt="Work completed"
                      className="w-20 h-20 rounded-2xl object-cover"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = 'https://images.pexels.com/photos/3184338/pexels-photo-3184338.jpeg?auto=compress&cs=tinysrgb&w=200';
                      }}
                    />
                  </div>
                  <div>
                    <p className="text-sm text-slate-600 mb-2">Work Completed</p>
                    <h3 className="text-4xl md:text-5xl font-bold text-purple-600 mb-1">
                      {counts.projects.toLocaleString()}+
                    </h3>
                    <p className="text-slate-500">Projects done successfully</p>
                  </div>
                </div>
              </div>

              <button 
                onClick={handleGetStarted}
                className="px-8 py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-full font-semibold hover:shadow-lg hover:shadow-purple-500/30 transition-all duration-300 flex items-center gap-2 group hover:scale-105"
              >
                <span>GET STARTED</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </button>
            </div>

            <div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
                {technologies.map((tech, idx) => (
                  <div 
                    key={idx}
                    className="bg-white rounded-2xl p-6 border-2 border-purple-100 hover:border-purple-400 transition-all duration-500 hover:shadow-xl text-center group hover:scale-105"
                  >
                    <div className={`w-14 h-14 mx-auto mb-4 rounded-2xl bg-gradient-to-br ${tech.color} flex items-center justify-center text-white text-xl md:text-2xl font-bold shadow-lg group-hover:scale-110 transition-all`}>
                      {tech.icon}
                    </div>
                    <h4 className="font-bold text-slate-900 text-sm">{tech.name}</h4>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Custom CSS */}
      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes slideUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .animate-fade-in {
          animation: fadeIn 1s ease-out;
        }

        .animate-slide-up {
          animation: slideUp 1s ease-out 0.3s backwards;
        }

        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </div>
  );
};

export default Services;