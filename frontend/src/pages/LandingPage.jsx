import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  GraduationCap, Users, FileText, BarChart3, Shield, Zap, 
  CheckCircle, ArrowRight, Menu, X, Clock, 
  Award, TrendingUp, Lock, Cloud
} from 'lucide-react';

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const features = [
    {
      icon: <FileText className="w-8 h-8" />,
      title: "Document Management",
      description: "Upload, track, and manage thesis documents with version control and secure storage.",
      color: "from-blue-500 to-indigo-600"
    },
    {
      icon: <BarChart3 className="w-8 h-8" />,
      title: "Progress Tracking",
      description: "Monitor research milestones with visual progress indicators and automated reminders.",
      color: "from-purple-500 to-pink-600"
    },
    {
      icon: <Users className="w-8 h-8" />,
      title: "Collaboration Hub",
      description: "Seamless communication between scholars, guides, and administrators in real-time.",
      color: "from-green-500 to-teal-600"
    },
    {
      icon: <Shield className="w-8 h-8" />,
      title: "Secure & Compliant",
      description: "Enterprise-grade security with role-based access control and audit trails.",
      color: "from-orange-500 to-red-600"
    },
    {
      icon: <Zap className="w-8 h-8" />,
      title: "Automated Workflows",
      description: "Smart notifications, deadline alerts, and automated review processes.",
      color: "from-yellow-500 to-orange-600"
    }
  ];

  const stats = [
    { number: "500+", label: "Active Scholars", icon: <Users className="w-6 h-6" /> },
    { number: "100+", label: "Research Guides", icon: <Award className="w-6 h-6" /> },
    { number: "1000+", label: "Documents Managed", icon: <FileText className="w-6 h-6" /> },
    { number: "99.9%", label: "Uptime", icon: <TrendingUp className="w-6 h-6" /> },
  ];

  const roles = [
    {
      title: "Research Scholars",
      icon: <GraduationCap className="w-12 h-12" />,
      features: [
        "Submit progress reports & thesis",
        "Track research milestones",
        "Communicate with guides",
        "Apply for leave & travel grants",
        "Access meeting schedules"
      ],
      color: "bg-blue-50 border-blue-200"
    },
    {
      title: "Guides & Supervisors",
      icon: <Users className="w-12 h-12" />,
      features: [
        "Review scholar submissions",
        "Provide feedback & annotations",
        "Schedule meetings",
        "Track scholar progress",
        "Manage multiple scholars"
      ],
      color: "bg-purple-50 border-purple-200"
    },
    {
      title: "Administrators",
      icon: <Shield className="w-12 h-12" />,
      features: [
        "Manage users & roles",
        "Assign guides to scholars",
        "View analytics dashboard",
        "Generate reports",
        "Monitor system activity"
      ],
      color: "bg-green-50 border-green-200"
    }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className={`fixed w-full z-50 transition-all duration-300 ${
        scrolled ? 'bg-white shadow-md py-2' : 'bg-transparent py-4'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center">
                <GraduationCap className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">IIT Mandi</h1>
                <p className="text-xs text-gray-600">Research Portal</p>
              </div>
            </div>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center gap-6">
              <a href="#features" className="text-gray-700 hover:text-blue-600 transition-colors">Features</a>
              <a href="#roles" className="text-gray-700 hover:text-blue-600 transition-colors">For Whom</a>
              <a href="#stats" className="text-gray-700 hover:text-blue-600 transition-colors">Statistics</a>
              <Link to="/login" className="text-blue-600 hover:text-blue-700 font-medium">
                Login
              </Link>
              <Link to="/register" className="btn-primary">
                Get Started
              </Link>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-gray-100"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden mt-4 pb-4 space-y-3">
              <a href="#features" className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">Features</a>
              <a href="#roles" className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">For Whom</a>
              <a href="#stats" className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">Statistics</a>
              <Link to="/login" className="block px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg font-medium">
                Login
              </Link>
              <Link to="/register" className="block btn-primary text-center">
                Get Started
              </Link>
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-medium mb-6">
              <Zap className="w-4 h-4" />
              Academic Automation Platform
            </div>
            
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
              Streamline Your
              <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent"> Research Journey</span>
            </h1>
            
            <p className="text-xl text-gray-600 mb-10 leading-relaxed">
              Complete academic automation system for research scholars, guides, and administrators.
              Track progress, manage documents, and collaborate seamlessly.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register" className="btn-primary text-lg px-8 py-4 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-shadow">
                Get Started Free
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link to="/login" className="bg-white text-gray-900 border-2 border-gray-300 font-medium px-8 py-4 rounded-lg hover:bg-gray-50 transition-colors text-lg">
                Sign In
              </Link>
            </div>

            {/* Floating Feature Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-16">
              {[
                { icon: <Clock className="w-5 h-5" />, text: "Real-time Updates" },
                { icon: <Lock className="w-5 h-5" />, text: "Secure & Private" },
                { icon: <Cloud className="w-5 h-5" />, text: "Cloud-based" }
              ].map((item, idx) => (
                <div key={idx} className="bg-white rounded-xl p-4 shadow-lg flex items-center gap-3 hover:shadow-xl transition-shadow">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600">
                    {item.icon}
                  </div>
                  <span className="font-medium text-gray-900">{item.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section id="stats" className="py-16 bg-gradient-to-r from-blue-600 to-indigo-600">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, idx) => (
              <div key={idx} className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-white/20 rounded-lg mb-3 text-white">
                  {stat.icon}
                </div>
                <div className="text-4xl font-bold text-white mb-2">{stat.number}</div>
                <div className="text-blue-100">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Powerful Features</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Everything you need to manage your research workflow efficiently
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, idx) => (
              <div
                key={idx}
                className="group bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 hover:-translate-y-2"
              >
                <div className={`w-16 h-16 bg-gradient-to-br ${feature.color} rounded-xl flex items-center justify-center text-white mb-6 group-hover:scale-110 transition-transform`}>
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Roles Section */}
      <section id="roles" className="py-20 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Built For Everyone</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Tailored experiences for scholars, guides, and administrators
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {roles.map((role, idx) => (
              <div key={idx} className={`${role.color} rounded-2xl p-8 border-2`}>
                <div className="text-blue-600 mb-6">
                  {role.icon}
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-6">{role.title}</h3>
                <ul className="space-y-4">
                  {role.features.map((feature, fIdx) => (
                    <li key={fIdx} className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gradient-to-br from-blue-600 to-indigo-600">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold text-white mb-6">
            Ready to Transform Your Research Workflow?
          </h2>
          <p className="text-xl text-blue-100 mb-10">
            Join hundreds of scholars and guides already using our platform
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="bg-white text-blue-600 font-bold px-8 py-4 rounded-lg hover:bg-blue-50 transition-colors text-lg shadow-xl">
              Get Started Now
            </Link>
            <Link to="/login" className="bg-blue-700 text-white font-medium px-8 py-4 rounded-lg hover:bg-blue-800 transition-colors text-lg">
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <GraduationCap className="w-8 h-8 text-blue-400" />
                <span className="text-xl font-bold">IIT Mandi</span>
              </div>
              <p className="text-gray-400">
                Research Scholar Management System
              </p>
            </div>
            
            <div>
              <h4 className="font-bold mb-4">Platform</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#features" className="hover:text-white">Features</a></li>
                <li><a href="#roles" className="hover:text-white">For Whom</a></li>
                <li><a href="#stats" className="hover:text-white">Statistics</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-bold mb-4">Support</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white">Documentation</a></li>
                <li><a href="#" className="hover:text-white">Help Center</a></li>
                <li><a href="#" className="hover:text-white">Contact Us</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-bold mb-4">Legal</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white">Terms of Service</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-400">
            <p>&copy; 2024 IIT Mandi. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}