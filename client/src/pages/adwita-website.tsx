import { useState } from "react";
import { 
  ArrowRight, 
  CheckCircle,
  Tractor, 
  Users, 
  Shield,
  Wrench,
  Star,
  Phone,
  Mail,
  Menu,
  X,
  Settings,
  Award,
  Zap,
  Clock,
  PlayCircle,
  Truck,
  Youtube,
  Instagram
} from 'lucide-react';
import adwithaAgrosLogo from "@assets/Adwitha_agros_logo_1754674692451.png";
import heroBackground from "@assets/Hero_1_1754675875819.png";

export default function AdwithaWebsite() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const services = [
    {
      title: "Agricultural Machinery",
      description: "Premium rice farming equipment including combine harvesters, transplanters, and tractors from trusted global brands.",
      icon: <Tractor className="w-12 h-12" />
    },
    {
      title: "Professional Setup", 
      description: "Expert installation and setup services ensuring optimal performance of your agricultural machinery.",
      icon: <Settings className="w-12 h-12" />
    },
    {
      title: "Doorstep Service",
      description: "Convenient on-site maintenance and repair services by experienced technicians at your location.",
      icon: <Wrench className="w-12 h-12" />
    },
    {
      title: "Quality Assurance",
      description: "BIS:ISI certified products with comprehensive warranty and quality guarantee for peace of mind.",
      icon: <Shield className="w-12 h-12" />
    },
    {
      title: "Customer Support",
      description: "Dedicated support team connecting you with our extensive dealer network for prompt assistance.",
      icon: <Users className="w-12 h-12" />
    },
    {
      title: "Expert Consultation",
      description: "Professional guidance to help you choose the right agricultural machinery for your specific farming needs.",
      icon: <Award className="w-12 h-12" />
    }
  ];



  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-white/90 backdrop-blur-md border-b border-gray-100/50 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center flex-shrink-0 mr-4">
              <img src={adwithaAgrosLogo} alt="Adwitha Agros" className="h-14 w-auto object-contain opacity-90 hover:opacity-100 transition-opacity duration-300" style={{minWidth: '200px'}} />
            </div>
            
            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-8">
              <a href="#home" className="text-gray-700 hover:text-green-600 transition-colors font-medium border-b-2 border-green-600 pb-1">Home</a>
              <a href="/products" className="text-gray-700 hover:text-green-600 transition-colors font-medium">Products</a>
              <a href="#about" className="text-gray-700 hover:text-green-600 transition-colors font-medium">About Us</a>
              <a href="#contact" className="text-gray-700 hover:text-green-600 transition-colors font-medium">Contact Us</a>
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
              <a href="#home" className="block py-2 text-gray-700 hover:text-green-600">Home</a>
              <a href="/products" className="block py-2 text-gray-700 hover:text-green-600">Products</a>
              <a href="#about" className="block py-2 text-gray-700 hover:text-green-600">About Us</a>
              <a href="#contact" className="block py-2 text-gray-700 hover:text-green-600">Contact</a>
              <a href="/adwitha-login" className="flex items-center py-2 text-blue-600 font-medium">
                <Settings className="w-4 h-4 mr-2" />
                Login
              </a>
            </div>
          </div>
        )}
      </nav>
      {/* Hero Section with Agriculture Background */}
      <section 
        id="home" 
        className="pt-16 pb-20 relative min-h-[70vh] flex items-center"
        style={{
          backgroundImage: `linear-gradient(rgba(255, 140, 0, 0.2), rgba(139, 69, 19, 0.3)), url(${heroBackground})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed'
        }}
      >
        <div className="w-full px-8 sm:px-12 lg:px-16">
          <div className="text-left text-white max-w-3xl">
            

            {/* Main Heading */}
            <h1 className="text-5xl md:text-7xl font-bold leading-tight mb-4" style={{textShadow: '1px 1px 2px rgba(0,0,0,0.3)'}}>
              <span className="text-white">ADWITHA</span>
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-amber-400">AGROS</span>
            </h1>
            
            <div className="mb-8">
              <p className="text-2xl md:text-3xl text-amber-300 font-semibold mb-4">
                Quality You Can Trust
              </p>
              <p className="text-lg md:text-xl text-gray-200 max-w-3xl leading-relaxed">
                Experience premium harvesting technology designed for modern farmers. 
                Boost your productivity with our reliable, efficient, and innovative agricultural machinery.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 mb-16">
              <a 
                href="#contact"
                className="inline-flex items-center justify-center px-8 py-4 bg-gradient-to-r from-green-500/90 to-green-600/90 backdrop-blur-md text-white font-semibold rounded-xl transition-all duration-300 text-lg hover:from-green-600/90 hover:to-green-700/90 transform hover:scale-105 shadow-lg border border-green-300/30"
              >
                Request a Demo
                <ArrowRight className="w-5 h-5 ml-2" />
              </a>
              <a 
                href="https://www.youtube.com/@adwithaagros" 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center px-8 py-4 bg-white/20 backdrop-blur-md text-white font-semibold rounded-xl transition-all duration-300 text-lg hover:bg-white/30 border border-white/30"
              >
                <PlayCircle className="w-5 h-5 mr-2" />
                Watch Video
              </a>
            </div>

            {/* Simple Features with Headings Only */}
            <div className="grid md:grid-cols-3 gap-6 max-w-4xl">
              <div className="bg-white/10 backdrop-blur-2xl rounded-2xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-300 group shadow-xl text-center">
                <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-r from-amber-400 to-orange-500 rounded-xl mx-auto mb-4 shadow-lg">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-bold text-white">Premium Quality</h3>
              </div>
              
              <div className="bg-white/10 backdrop-blur-2xl rounded-2xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-300 group shadow-xl text-center">
                <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-r from-amber-400 to-orange-500 rounded-xl mx-auto mb-4 shadow-lg">
                  <Truck className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-bold text-white">Fast Delivery</h3>
              </div>
              
              <div className="bg-white/10 backdrop-blur-2xl rounded-2xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-300 group shadow-xl text-center">
                <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-r from-amber-400 to-orange-500 rounded-xl mx-auto mb-4 shadow-lg">
                  <Clock className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-bold text-white">24/7 Support</h3>
              </div>
            </div>
          </div>
        </div>

        {/* Animated Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-white/50 rounded-full flex justify-center">
            <div className="w-1 h-3 bg-white/70 rounded-full mt-2 animate-pulse"></div>
          </div>
        </div>
      </section>
      {/* Why Choose Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Why Choose Adwitha Agros Harvesting Machines?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Trusted by thousands of farmers across India for reliable, efficient agricultural solutions.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center group hover:scale-105 transition-transform duration-300">
              <div className="flex items-center justify-center w-24 h-24 bg-green-100 rounded-full mb-6 mx-auto group-hover:scale-110 transition-transform duration-300">
                <Shield className="w-16 h-16 text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Premium Quality</h3>
              <p className="text-gray-600 leading-relaxed">Built to last with superior materials</p>
            </div>
            
            <div className="text-center group hover:scale-105 transition-transform duration-300">
              <div className="flex items-center justify-center w-24 h-24 bg-amber-100 rounded-full mb-6 mx-auto group-hover:scale-110 transition-transform duration-300">
                <Zap className="w-16 h-16 text-amber-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Fast Delivery</h3>
              <p className="text-gray-600 leading-relaxed">Quick nationwide distribution</p>
            </div>
            
            <div className="text-center group hover:scale-105 transition-transform duration-300">
              <div className="flex items-center justify-center w-24 h-24 bg-green-100 rounded-full mb-6 mx-auto group-hover:scale-110 transition-transform duration-300">
                <Wrench className="w-16 h-16 text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">24/7 Support</h3>
              <p className="text-gray-600 leading-relaxed">Always here when you need us</p>
            </div>
            
            <div className="text-center group hover:scale-105 transition-transform duration-300">
              <div className="flex items-center justify-center w-24 h-24 bg-amber-100 rounded-full mb-6 mx-auto group-hover:scale-110 transition-transform duration-300">
                <Award className="w-16 h-16 text-amber-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Expert Service</h3>
              <p className="text-gray-600 leading-relaxed">Professional maintenance and repair</p>
            </div>
          </div>
        </div>
      </section>
      {/* Services Section */}
      <section id="services" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Our Agricultural Solutions
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Comprehensive machinery solutions designed to modernize farming operations across India
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service, index) => (
              <div 
                key={index} 
                className="group bg-white rounded-2xl p-8 border border-gray-200 hover:border-green-300 hover:shadow-xl transition-all duration-300 hover:-translate-y-2"
              >
                <div className="flex items-center justify-center w-20 h-20 bg-gradient-to-br from-green-100 to-green-200 text-green-600 rounded-2xl mb-6 group-hover:scale-110 transition-transform duration-300">
                  {service.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">{service.title}</h3>
                <p className="text-gray-600 leading-relaxed">{service.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      {/* Products Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Our Premium Agricultural Machinery
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Discover our range of advanced agricultural machinery designed for modern farming needs.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mb-12">
            {/* Combine Harvester */}
            <div className="group bg-white rounded-3xl overflow-hidden border border-gray-200 hover:border-green-300 hover:shadow-2xl transition-all duration-300 hover:-translate-y-2">
              <div className="aspect-[4/3] bg-gradient-to-br from-green-50 to-amber-50 flex items-center justify-center overflow-hidden">
                <div className="w-full h-full bg-gradient-to-br from-green-100 to-amber-100 flex items-center justify-center">
                  <Tractor className="w-24 h-24 text-green-600" />
                </div>
              </div>
              <div className="p-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Combine Harvester</h3>
                <p className="text-gray-600 leading-relaxed mb-6">
                  Efficiently harvests grains with comfort; ideal for diverse weather conditions and extended use, enhancing agricultural productivity.
                </p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="text-sm text-gray-500 font-medium">Premium Quality</span>
                  </div>
                  <button className="text-green-600 hover:text-green-700 font-semibold transition-colors">
                    Learn More →
                  </button>
                </div>
              </div>
            </div>

            {/* Rice Transplanter */}
            <div className="group bg-white rounded-3xl overflow-hidden border border-gray-200 hover:border-green-300 hover:shadow-2xl transition-all duration-300 hover:-translate-y-2">
              <div className="aspect-[4/3] bg-gradient-to-br from-green-50 to-amber-50 flex items-center justify-center overflow-hidden">
                <div className="w-full h-full bg-gradient-to-br from-green-100 to-amber-100 flex items-center justify-center">
                  <Settings className="w-24 h-24 text-green-600" />
                </div>
              </div>
              <div className="p-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Rice Transplanter</h3>
                <p className="text-gray-600 leading-relaxed mb-6">
                  Rapid and accurate rice seedling transplantation; improves productivity in paddy fields with user-friendly ride-on design.
                </p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="text-sm text-gray-500 font-medium">Advanced Technology</span>
                  </div>
                  <button className="text-green-600 hover:text-green-700 font-semibold transition-colors">
                    Learn More →
                  </button>
                </div>
              </div>
            </div>

            {/* Rubber Track Tractor */}
            <div className="group bg-white rounded-3xl overflow-hidden border border-gray-200 hover:border-green-300 hover:shadow-2xl transition-all duration-300 hover:-translate-y-2">
              <div className="aspect-[4/3] bg-gradient-to-br from-green-50 to-amber-50 flex items-center justify-center overflow-hidden">
                <div className="w-full h-full bg-gradient-to-br from-green-100 to-amber-100 flex items-center justify-center">
                  <Truck className="w-24 h-24 text-green-600" />
                </div>
              </div>
              <div className="p-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Rubber Track Tractor</h3>
                <p className="text-gray-600 leading-relaxed mb-6">
                  Easy-to-use tractor with superior traction, stable performance on diverse terrain, simplifying plowing, seeding, and towing tasks.
                </p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="text-sm text-gray-500 font-medium">Superior Traction</span>
                  </div>
                  <button className="text-green-600 hover:text-green-700 font-semibold transition-colors">
                    Learn More →
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Explore More Button */}
          <div className="text-center">
            <a 
              href="/products" 
              className="inline-flex items-center justify-center px-8 py-4 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-semibold rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg"
            >
              Explore All Products
              <ArrowRight className="w-5 h-5 ml-2" />
            </a>
          </div>
        </div>
      </section>
      {/* Stats Section */}
      <section className="py-20 bg-gradient-to-r from-green-600 to-green-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 text-center text-white">
            <div>
              <div className="text-4xl md:text-5xl font-bold mb-2">500+</div>
              <div className="text-green-100 text-lg">Happy Farmers</div>
            </div>
            <div>
              <div className="text-4xl md:text-5xl font-bold mb-2">8+</div>
              <div className="text-green-100 text-lg">Brand Partners</div>
            </div>
            <div>
              <div className="text-4xl md:text-5xl font-bold mb-2">15+</div>
              <div className="text-green-100 text-lg">Years Experience</div>
            </div>
            <div>
              <div className="text-4xl md:text-5xl font-bold mb-2">100%</div>
              <div className="text-green-100 text-lg">Certified Products</div>
            </div>
          </div>
        </div>
      </section>
      {/* About Section */}
      <section id="about" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              <div>
                <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
                  About Adwitha Agros
                </h2>
                <div className="w-24 h-1 bg-gradient-to-r from-green-600 to-green-700 mb-8"></div>
              </div>
              
              <div className="space-y-6 text-lg text-gray-600 leading-relaxed">
                <p>
                  We are your trusted partner for premium agricultural machinery from leading global brands. 
                  Our diverse portfolio meets the distinct needs of farmers and agro enterprises with durable, 
                  innovative solutions.
                </p>
                <p>
                  Our commitment goes beyond sales – we offer comprehensive setup, maintenance, repairs, 
                  and after-sale services. What sets us apart is our doorstep service managed by experienced 
                  technicians, ensuring quick and efficient solutions.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <a 
                  href="#contact" 
                  className="inline-flex items-center justify-center px-8 py-4 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-colors"
                >
                  Get Started
                  <ArrowRight className="w-5 h-5 ml-2" />
                </a>
                <a 
                  href="tel:8567892333" 
                  className="inline-flex items-center justify-center px-8 py-4 border-2 border-green-600 text-green-600 hover:bg-green-600 hover:text-white font-semibold rounded-lg transition-all duration-300"
                >
                  Call Now
                </a>
              </div>
            </div>

            <div className="relative">
              <div className="bg-gradient-to-br from-green-600 to-green-700 rounded-3xl p-8 text-white">
                <div className="text-center mb-8">
                  <h3 className="text-2xl font-bold mb-4">See Our Work in Action</h3>
                  <p className="text-green-100 mb-6">
                    Follow us on social media for the latest updates, machinery demos, and customer experiences
                  </p>
                </div>

                {/* Simplified Social Media Buttons */}
                <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
                  <a 
                    href="https://www.youtube.com/@adwithaagros" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="group flex items-center justify-center px-8 py-4 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg min-w-[200px]"
                  >
                    <Youtube className="w-6 h-6 mr-3" />
                    <div className="text-left">
                      <div className="font-bold">YouTube Channel</div>
                      <div className="text-sm text-red-100">Watch Demos & Reviews</div>
                    </div>
                  </a>
                  
                  <a 
                    href="https://instagram.com/adwithaagros" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="group flex items-center justify-center px-8 py-4 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-semibold rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg min-w-[200px]"
                  >
                    <Instagram className="w-6 h-6 mr-3" />
                    <div className="text-left">
                      <div className="font-bold">@adwithaagros</div>
                      <div className="text-sm text-pink-100">Daily Updates & Stories</div>
                    </div>
                  </a>
                </div>
              </div>
              <div className="absolute inset-0 bg-gradient-to-br from-green-600 to-green-700 rounded-3xl transform rotate-3 scale-105 opacity-10 -z-10"></div>
            </div>
          </div>
        </div>
      </section>
      {/* Testimonials Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              What Our Customers Say
            </h2>
            <p className="text-xl text-gray-600">
              Trusted by farmers across India for reliable agricultural machinery solutions
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                name: "Venkata Ramana Reddy",
                location: "Guntur, Andhra Pradesh",
                text: "The combine harvester from Adwitha Agros transformed my rice farming. Excellent quality and after-sales service!",
                rating: 5
              },
              {
                name: "Lakshmi Narayana", 
                location: "Krishna District, AP",
                text: "Professional doorstep service and genuine spare parts. Their technicians are very knowledgeable and helpful.",
                rating: 5
              },
              {
                name: "Srinivasa Rao",
                location: "West Godavari, AP", 
                text: "Best agricultural machinery dealer in the region. Quality products with competitive pricing and reliable support.",
                rating: 5
              }
            ].map((testimonial, index) => (
              <div key={index} className="bg-gradient-to-br from-gray-50 to-white rounded-2xl p-8 border border-gray-200 hover:shadow-lg transition-all duration-300">
                <div className="flex mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                  ))}
                </div>
                <p className="text-gray-600 mb-6 italic leading-relaxed text-lg">"{testimonial.text}"</p>
                <div>
                  <div className="font-bold text-gray-900 text-lg">{testimonial.name}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      {/* Contact Section */}
      <section id="contact" className="py-20 bg-gradient-to-br from-green-600 to-green-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              <div>
                <h2 className="text-4xl md:text-5xl font-bold mb-6">
                  Get Price Details
                </h2>
                <p className="text-xl text-green-100 leading-relaxed">
                  Ready to modernize your farming operations? Contact us for competitive pricing 
                  on premium agricultural machinery.
                </p>
              </div>

              <div className="space-y-6">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center justify-center w-16 h-16 bg-white/20 rounded-xl">
                    <Phone className="w-8 h-8" />
                  </div>
                  <div>
                    <div className="font-semibold text-lg">Call Us</div>
                    <div className="text-green-100 text-lg">8567892333 / 8567892444</div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-4">
                  <div className="flex items-center justify-center w-16 h-16 bg-white/20 rounded-xl">
                    <Mail className="w-8 h-8" />
                  </div>
                  <div>
                    <div className="font-semibold text-lg">Email Us</div>
                    <div className="text-green-100 text-lg">sales@adwithaagros.com</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-sm rounded-3xl p-8 border border-white/20">
              <h3 className="text-2xl font-bold mb-8">Quick Enquiry</h3>
              <form className="space-y-6">
                <div>
                  <input 
                    type="text" 
                    placeholder="Your Name" 
                    className="w-full px-6 py-4 bg-white/20 border border-white/30 rounded-xl text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-transparent"
                  />
                </div>
                <div>
                  <input 
                    type="tel" 
                    placeholder="Phone Number" 
                    className="w-full px-6 py-4 bg-white/20 border border-white/30 rounded-xl text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-transparent"
                  />
                </div>
                <div>
                  <input 
                    type="email" 
                    placeholder="Email Address" 
                    className="w-full px-6 py-4 bg-white/20 border border-white/30 rounded-xl text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-transparent"
                  />
                </div>
                <div>
                  <textarea 
                    placeholder="Your Message" 
                    rows={4}
                    className="w-full px-6 py-4 bg-white/20 border border-white/30 rounded-xl text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-transparent resize-none"
                  ></textarea>
                </div>
                <button 
                  type="submit"
                  className="w-full bg-white text-green-600 hover:bg-gray-100 font-semibold py-4 rounded-xl transition-colors duration-300 text-lg"
                >
                  Send Enquiry
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-12">
            <div>
              <div className="flex items-center space-x-3 mb-6">
                <div className="bg-green-600 rounded-lg p-2 flex-shrink-0">
                  <img src={adwithaAgrosLogo} alt="Adwitha Agros" className="h-10 w-auto rounded object-contain" style={{minWidth: '120px'}} />
                </div>
                <div>
                  <span className="text-xl font-bold">ADWITHA AGROS</span>
                  <div className="text-sm text-gray-400">Harvesting Machines</div>
                </div>
              </div>
              <p className="text-gray-400 leading-relaxed text-lg">
                Your trusted partner for premium agricultural machinery solutions. 
                Specializing in rice farming equipment with comprehensive service support.
              </p>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold mb-6">Quick Links</h3>
              <div className="space-y-3">
                <a href="#home" className="block text-gray-400 hover:text-white transition-colors">Home</a>
                <a href="#services" className="block text-gray-400 hover:text-white transition-colors">Products</a>
                <a href="#about" className="block text-gray-400 hover:text-white transition-colors">Service & Support</a>
                <a href="#contact" className="block text-gray-400 hover:text-white transition-colors">Contact</a>
              </div>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold mb-6">Contact Info</h3>
              <div className="space-y-3 text-gray-400">
                <p className="text-lg">8567892333 / 8567892444</p>
                <p className="text-lg">sales@adwithaagros.com</p>
                <p>Multi-Brand Agricultural Machinery Dealer</p>
                <div className="flex items-center space-x-4 mt-4">
                  <a href="https://www.youtube.com/@adwithaagros" target="_blank" rel="noopener noreferrer" className="text-red-500 hover:text-red-400 transition-colors">
                    <Youtube className="w-6 h-6" />
                  </a>
                </div>
              </div>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-400">
            <p>&copy; 2025 Adwitha Agros. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}