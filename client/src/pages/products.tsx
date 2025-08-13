import { 
  ArrowRight, 
  ArrowLeft,
  Tractor, 
  Settings,
  Truck,
  Wrench,
  CheckCircle,
  Star,
  Phone,
  Mail,
  Menu,
  X
} from 'lucide-react';
import adwithaAgrosLogo from "@assets/Adwitha_agros_logo_1754674692451.png";
import machineryShowcase from "@assets/Untitled-1_1754138562847.png";
import { useState, useEffect } from "react";

export default function ProductsPage() {
  // Preload the hero image for faster loading
  useEffect(() => {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'image';
    link.href = machineryShowcase;
    document.head.appendChild(link);
    
    return () => {
      if (document.head.contains(link)) {
        document.head.removeChild(link);
      }
    };
  }, []);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  // Preload and track image loading
  useEffect(() => {
    const img = new Image();
    img.onload = () => setImageLoaded(true);
    img.src = machineryShowcase;
  }, []);

  const products = [
    {
      id: 1,
      name: "Combine Harvester",
      category: "harvester",
      description: "Efficiently harvests grains with comfort; ideal for diverse weather conditions and extended use, enhancing agricultural productivity.",
      features: ["All-weather operation", "High efficiency", "Comfortable cabin", "Extended durability"],
      icon: <Tractor className="w-16 h-16 text-green-600" />
    },
    {
      id: 2,
      name: "Combine Harvester (AC Cabin)",
      category: "harvester",
      description: "Enhances combined operation with a climate-controlled cabin, ensuring operator ease for prolonged use in diverse conditions.",
      features: ["Climate control", "Operator comfort", "All-season use", "Enhanced productivity"],
      icon: <Tractor className="w-16 h-16 text-green-600" />
    },
    {
      id: 3,
      name: "Half Feed Harvester",
      category: "harvester",
      description: "Precision harvesting with reduced waste; perfect for small to medium farms, optimizing grain collection in diverse crop conditions.",
      features: ["Reduced waste", "Precision harvesting", "Perfect for small farms", "Optimized collection"],
      icon: <Tractor className="w-16 h-16 text-green-600" />
    },
    {
      id: 4,
      name: "Rubber Track Tractor",
      category: "tractor",
      description: "Easy-to-use tractor with superior traction, stable performance on diverse terrain, simplifying plowing, seeding, and towing tasks.",
      features: ["Superior traction", "Stable performance", "Diverse terrain", "Multi-purpose use"],
      icon: <Truck className="w-16 h-16 text-green-600" />
    },
    {
      id: 5,
      name: "Rice Transplanter (Ride On)",
      category: "transplanter",
      description: "Rapid and accurate rice seedling transplantation; improves productivity in paddy fields with user-friendly ride-on design.",
      features: ["Rapid transplantation", "High accuracy", "User-friendly", "Improved productivity"],
      icon: <Settings className="w-16 h-16 text-green-600" />
    },
    {
      id: 6,
      name: "Rice Transplanter (Walk Behind)",
      category: "transplanter",
      description: "Maneuverable and efficient; enables precise rice seedling planting in tight spaces, ensuring optimal spacing and crop yield.",
      features: ["Highly maneuverable", "Precision planting", "Tight space operation", "Optimal spacing"],
      icon: <Settings className="w-16 h-16 text-green-600" />
    }
  ];

  const categories = [
    { id: 'all', name: 'All Products', count: products.length },
    { id: 'harvester', name: 'Harvesters', count: products.filter(p => p.category === 'harvester').length },
    { id: 'tractor', name: 'Tractors', count: products.filter(p => p.category === 'tractor').length },
    { id: 'transplanter', name: 'Transplanters', count: products.filter(p => p.category === 'transplanter').length }
  ];

  const filteredProducts = selectedCategory === 'all' 
    ? products 
    : products.filter(product => product.category === selectedCategory);

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-white/90 backdrop-blur-md border-b border-gray-100/50 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center flex-shrink-0 mr-4">
              <a href="/adwita-website">
                <img src={adwithaAgrosLogo} alt="Adwitha Agros" className="h-14 w-auto object-contain opacity-90 hover:opacity-100 transition-opacity duration-300" style={{minWidth: '200px'}} />
              </a>
            </div>
            
            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-8">
              <a href="/adwita-website" className="text-gray-700 hover:text-green-600 transition-colors font-medium">Home</a>
              <a href="/products" className="text-gray-700 hover:text-green-600 transition-colors font-medium border-b-2 border-green-600 pb-1">Products</a>
              <a href="/adwita-website#about" className="text-gray-700 hover:text-green-600 transition-colors font-medium">About Us</a>
              <a href="/adwita-website#contact" className="text-gray-700 hover:text-green-600 transition-colors font-medium">Contact Us</a>
              <a href="/adwitha-login" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center">
                <Settings className="w-4 h-4 mr-2" />
                Login
              </a>
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="text-gray-700 hover:text-green-600"
              >
                {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden bg-white border-t border-gray-200">
            <div className="px-4 py-2 space-y-2">
              <a href="/adwita-website" className="block py-2 text-gray-700 hover:text-green-600">Home</a>
              <a href="/products" className="block py-2 text-gray-700 hover:text-green-600 border-l-2 border-green-600 pl-3">Products</a>
              <a href="/adwita-website#about" className="block py-2 text-gray-700 hover:text-green-600">About Us</a>
              <a href="/adwita-website#contact" className="block py-2 text-gray-700 hover:text-green-600">Contact</a>
              <a href="/adwitha-login" className="block py-2 text-blue-600 hover:text-blue-700">Login</a>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section 
        className={`pt-24 pb-16 relative min-h-[70vh] flex items-center transition-all duration-500 ${
          imageLoaded ? 'opacity-100' : 'opacity-90'
        }`}
        style={{
          backgroundImage: imageLoaded 
            ? `linear-gradient(rgba(255, 140, 0, 0.2), rgba(139, 69, 19, 0.3)), url(${machineryShowcase})`
            : 'linear-gradient(rgba(255, 140, 0, 0.4), rgba(139, 69, 19, 0.5))',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: imageLoaded ? 'fixed' : 'scroll',
          willChange: 'transform',
          transform: 'translateZ(0)'
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="text-center mb-12">
            <div className="inline-flex items-center mb-6">
              <a href="/adwita-website" className="text-white/80 hover:text-white transition-colors">
                <ArrowLeft className="w-5 h-5 mr-2 inline" />
                Back to Home
              </a>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
              Agricultural <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-amber-400">Machinery</span>
            </h1>
            <p className="text-xl text-amber-100 max-w-3xl mx-auto mb-8" style={{textShadow: '1px 1px 2px rgba(0,0,0,0.3)'}}>
              Discover our comprehensive range of advanced agricultural machinery designed for modern farming needs. 
              Built for efficiency, durability, and superior performance.
            </p>
          </div>
        </div>

        {/* Animated Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-white/50 rounded-full flex justify-center">
            <div className="w-1 h-3 bg-white/70 rounded-full mt-2 animate-pulse"></div>
          </div>
        </div>
      </section>

      {/* Category Filter Section */}
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap justify-center gap-4 mb-8">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`px-6 py-3 rounded-full font-medium transition-all duration-300 ${
                  selectedCategory === category.id
                    ? 'bg-amber-600 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-700 border border-gray-200 hover:border-amber-300 hover:text-amber-600'
                }`}
              >
                {category.name} ({category.count})
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Products Grid */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProducts.map((product) => (
              <div 
                key={product.id}
                className="group bg-white rounded-3xl overflow-hidden border border-gray-200 hover:border-green-300 hover:shadow-2xl transition-all duration-300 hover:-translate-y-2"
              >
                {/* Product Image/Icon */}
                <div className="aspect-[4/3] bg-gradient-to-br from-green-50 to-green-100 flex items-center justify-center">
                  <div className="w-full h-full bg-gradient-to-br from-green-100 to-green-200 flex items-center justify-center">
                    {product.icon}
                  </div>
                </div>

                {/* Product Info */}
                <div className="p-8">
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">{product.name}</h3>
                  <p className="text-gray-600 leading-relaxed mb-6">
                    {product.description}
                  </p>

                  {/* Features */}
                  <div className="mb-6">
                    <h4 className="text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wide">Key Features</h4>
                    <div className="space-y-2">
                      {product.features.map((feature, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                          <span className="text-sm text-gray-600">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* CTA Buttons */}
                  <div className="flex flex-col sm:flex-row gap-3">
                    <button className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 px-4 rounded-lg font-medium transition-colors">
                      Get Quote
                    </button>
                    <button className="flex-1 border border-green-600 text-green-600 hover:bg-green-50 py-3 px-4 rounded-lg font-medium transition-colors">
                      Learn More
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-green-500 via-green-600 to-green-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Ready to Transform Your Farming?
            </h2>
            <p className="text-xl text-green-100 mb-12 leading-relaxed">
              Contact us today for a personalized consultation and see how our agricultural machinery can boost your productivity.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              <a 
                href="/adwita-website#contact" 
                className="inline-flex items-center justify-center px-8 py-4 bg-white text-green-700 hover:bg-green-50 font-semibold rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg"
              >
                Request a Demo
                <ArrowRight className="w-5 h-5 ml-2" />
              </a>
              <a 
                href="tel:8567892333" 
                className="inline-flex items-center justify-center px-8 py-4 bg-white/20 backdrop-blur-md text-white font-semibold rounded-xl transition-all duration-300 hover:bg-white/30 border border-white/30"
              >
                <Phone className="w-5 h-5 mr-2" />
                Call Now
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="col-span-2">
              <div className="flex items-center space-x-3 mb-6">
                <img src={adwithaAgrosLogo} alt="Adwitha Agros" className="h-12 w-auto object-contain" />
              </div>
              <p className="text-gray-400 leading-relaxed mb-6 max-w-md">
                Your trusted partner for premium agricultural machinery from leading global brands, 
                offering comprehensive setup, maintenance, and after-sale services.
              </p>
              <div className="flex space-x-4">
                <a href="tel:8567892333" className="text-gray-400 hover:text-white transition-colors">
                  <Phone className="w-5 h-5" />
                </a>
                <a href="mailto:sales@adwithaagros.com" className="text-gray-400 hover:text-white transition-colors">
                  <Mail className="w-5 h-5" />
                </a>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-6">Quick Links</h3>
              <div className="space-y-3">
                <a href="/adwita-website" className="block text-gray-400 hover:text-white transition-colors">Home</a>
                <a href="/products" className="block text-gray-400 hover:text-white transition-colors">Products</a>
                <a href="/adwita-website#services" className="block text-gray-400 hover:text-white transition-colors">Services</a>
                <a href="/adwita-website#contact" className="block text-gray-400 hover:text-white transition-colors">Contact</a>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-6">Contact Info</h3>
              <div className="space-y-3 text-gray-400">
                <div>8567892333 / 8567892444</div>
                <div>sales@adwithaagros.com</div>
                <div>Tadepalligudem, Andhra Pradesh</div>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-400">
            <p>&copy; 2024 Adwitha Agros. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}