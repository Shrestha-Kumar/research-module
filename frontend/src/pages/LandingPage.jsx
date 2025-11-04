import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, FileX } from "lucide-react";
import { 
  GraduationCap, Users, FileText, BarChart3, Shield, Zap, 
  CheckCircle, Menu, X, 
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
      icon: <FileText className="w-6 h-6" />,
      title: "Document Management",
      description: "Upload, track, and manage thesis documents with version control and secure storage.",
      color: "from-blue-500 to-indigo-600"
    },
    {
      icon: <BarChart3 className="w-6 h-6" />,
      title: "Progress Tracking",
      description: "Monitor research milestones with visual progress indicators and automated reminders.",
      color: "from-purple-500 to-pink-600"
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: "Collaboration Hub",
      description: "Seamless communication between scholars, guides, and administrators in real-time.",
      color: "from-green-500 to-teal-600"
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: "Secure & Compliant",
      description: "Enterprise-grade security with role-based access control and audit trails.",
      color: "from-orange-500 to-red-600"
    },
    {
      icon: <Zap className="w-6 h-6" />,
      title: "Automated Workflows",
      description: "Smart notifications, deadline alerts, and automated review processes.",
      color: "from-yellow-500 to-orange-600"
    },
    {
      icon: <FileX className="w-6 h-6" />,
      title: "Reduced Paperwork",
      description: "No paperwork required for thesis, forms and report submission.",
      color: "from-cyan-500 to-blue-600"
    }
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
              <a href="#features" className="text-gray-700 hover:text-blue-600 transition-colors no-underline">Features</a>
              <a href="#roles" className="text-gray-700 hover:text-blue-600 transition-colors no-underline">For Whom</a>
              <Link
                to="/login"
                className="text-blue-600 hover:text-blue-700 font-medium no-underline hover:no-underline">
                Login
              </Link>

              <Link
                to="/register"
                className="btn-primary no-underline hover:no-underline">
                Register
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
              <a href="#features" className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg no-underline">Features</a>
              <a href="#roles" className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg no-underline">For Whom</a>
              <Link to="/login" className="block px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg font-medium no-underline">
                Login
              </Link>
              <Link to="/register" className="block btn-primary text-center no-underline">
                Register
              </Link>
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-24 pb-8 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-4xl mx-auto">
            
            <h1 className="text-5xl md:text-5xl font-bold text-gray-900 mb-8 mt-10 leading-tight">
              Research Scholars Management<br />
              <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent"> Portal</span>
            </h1>
            
            <p className="text-xl text-gray-600 mb-6 leading-relaxed">
              Complete academic automation system for research scholars, guides, and administrators. <br />
              <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent"> Indian Institute of Technology Mandi, 
                Himachal Pradesh. </span>
            </p>

            {/* <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register" className="btn-primary text-lg px-4 py-1 flex items-center justify-center gap-4 shadow-lg hover:shadow-xl 
              transition-shadow no-underline">
                Register
              </Link>
              <Link to="/login" className="btn-primary text-lg px-4 py-1 flex items-center justify-center gap-4 shadow-lg hover:shadow-xl 
              transition-shadow no-underline">
                Login
              </Link>
            </div> */}
          </div>
        </div>
      </section>

      {/* Features Section - Reduced width and smaller icons */}
      <section id="features" className="py-8 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Powerful Features</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Everything you need to manage your research workflow efficiently
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, idx) => (
              <div
                key={idx}
                className="group bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 hover:-translate-y-2"
              >
                <div className={`w-12 h-12 bg-gradient-to-br ${feature.color} rounded-xl flex items-center justify-center text-white mb-4 group-hover:scale-110 transition-transform`}>
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600 text-base leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Roles Section */}
      <section id="roles" className="py-8 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-10">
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
 
      {/* Footer */}
      <footer className="bg-gray-900 text-white py-1 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">

            {/* IIT Mandi logo Section */}
            <div>
              <div className="flex items-center gap-3 mb-3">
                <img
                  src="/src/assets/newlogo.png"
                  alt="IIT Mandi Logo"
                  className="w-60 h-60 object-contain"/>
              </div>
            </div>
            
            {/* Support Section */}
            <div className='mt-16'>
              <h4 className="font-bold mb-3">Support</h4>
              <ul className="space-y-2 text-gray-400 text-base">
                <li><a href="#" className="hover:text-white transition-colors">Documentation</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
              </ul>
            </div>

            {/* Contact US */}
            <div className='mt-16'>
              <h4 className="font-bold mb-3">Contact Us</h4>
              <ul className="space-y-2 text-gray-400 text-base">
                <li className="flex items-center gap-2">
                  <Phone className="w-5 h-5 text-gray-400" />    Phone : 01905 267000
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="w-5 h-5 text-gray-400" />Email : it_helpdesk@iitmandi.ac.in
                </li>
              </ul>
            </div>
          </div>

          {/* Copyright */}
          <div className="border-t border-gray-800 mt-8 py-1 flex items-center justify-center text-gray-400 text-base">
            © 2024 IIT Mandi. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}