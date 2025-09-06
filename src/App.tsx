import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { SignInForm } from "./SignInForm";
import { SignOutButton } from "./SignOutButton";
import { Toaster } from "sonner";
import { useState, useEffect } from "react";
import { HomePage } from "./components/HomePage";
import { StudentDashboard } from "./components/StudentDashboard";
import { TestInterface } from "./components/TestInterface";
import { ResultDashboard } from "./components/ResultDashboard";
import { ContactPage } from "./components/ContactPage";
import { BlogPage } from "./components/BlogPage";
import { BlogDetailPage } from "./components/BlogDetailPage";
import { ProfileSetup } from "./components/ProfileSetup";
import { UpgradePremiumPage } from "./components/UpgradePremiumPage";
import { UpgradeAIPage } from "./components/UpgradeAIPage";

type Page = 'home' | 'dashboard' | 'test' | 'results' | 'contact' | 'blog' | 'blog-detail' | 'profile-setup' | 'upgrade-premium' | 'upgrade-ai';

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [selectedTestId, setSelectedTestId] = useState<string | null>(null);
  const [selectedAttemptId, setSelectedAttemptId] = useState<string | null>(null);
  const [selectedBlogSlug, setSelectedBlogSlug] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  const userProfile = useQuery(api.users.getCurrentUserProfile);

  // Check if user needs to complete profile setup
  useEffect(() => {
    if (userProfile?.user && !userProfile?.profile) {
      setCurrentPage('profile-setup');
    }
  }, [userProfile]);

  const handleNavigation = (page: Page, testId?: string, attemptId?: string, slug?: string) => {
    setCurrentPage(page);
    if (testId) setSelectedTestId(testId);
    if (attemptId) setSelectedAttemptId(attemptId);
    if (slug) setSelectedBlogSlug(slug);
  };

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage onNavigate={handleNavigation} />;
      case 'dashboard':
        return <StudentDashboard onNavigate={handleNavigation} />;
      case 'test':
        return selectedTestId ? (
          <TestInterface 
            testId={selectedTestId} 
            onNavigate={handleNavigation}
          />
        ) : <HomePage onNavigate={handleNavigation} />;
      case 'results':
        return selectedAttemptId ? (
          <ResultDashboard 
            attemptId={selectedAttemptId}
            onNavigate={handleNavigation}
          />
        ) : <StudentDashboard onNavigate={handleNavigation} />;
      case 'contact':
        return <ContactPage onNavigate={handleNavigation} />;
      case 'blog':
        return <BlogPage onNavigate={handleNavigation} />;
      case 'blog-detail':
        return selectedBlogSlug ? (
          <BlogDetailPage 
            slug={selectedBlogSlug}
            onNavigate={handleNavigation}
          />
        ) : <BlogPage onNavigate={handleNavigation} />;
      case 'upgrade-premium':
        return <UpgradePremiumPage onNavigate={handleNavigation} />;
      case 'upgrade-ai':
        return <UpgradeAIPage onNavigate={handleNavigation} />;
      case 'profile-setup':
        return <ProfileSetup onComplete={() => handleNavigation('dashboard')} />;
      default:
        return <HomePage onNavigate={handleNavigation} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-50 to-indigo-100">
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-sm shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div 
              className="flex items-center cursor-pointer"
              onClick={() => handleNavigation('home')}
            >
              <div className="text-2xl font-bold text-indigo-600">🧭</div>
              <h1 className="ml-2 text-xl font-bold text-gray-900">Career Compass</h1>
            </div>
            
            <nav className="hidden md:flex space-x-8">
              <button
                onClick={() => handleNavigation('home')}
                className={`text-sm font-medium transition-colors ${
                  currentPage === 'home' 
                    ? 'text-indigo-600 border-b-2 border-indigo-600' 
                    : 'text-gray-700 hover:text-indigo-600'
                }`}
              >
                Home
              </button>
              <Authenticated>
                <button
                  onClick={() => handleNavigation('dashboard')}
                  className={`text-sm font-medium transition-colors ${
                    currentPage === 'dashboard' 
                      ? 'text-indigo-600 border-b-2 border-indigo-600' 
                      : 'text-gray-700 hover:text-indigo-600'
                  }`}
                >
                  Dashboard
                </button>
              </Authenticated>
              <button
                onClick={() => handleNavigation('blog')}
                className={`text-sm font-medium transition-colors ${
                  currentPage === 'blog' || currentPage === 'blog-detail'
                    ? 'text-indigo-600 border-b-2 border-indigo-600' 
                    : 'text-gray-700 hover:text-indigo-600'
                }`}
              >
                Blog
              </button>
              <button
                onClick={() => handleNavigation('contact')}
                className={`text-sm font-medium transition-colors ${
                  currentPage === 'contact' 
                    ? 'text-indigo-600 border-b-2 border-indigo-600' 
                    : 'text-gray-700 hover:text-indigo-600'
                }`}
              >
                Contact
              </button>
              <Authenticated>
                <button
                  onClick={() => handleNavigation('upgrade-premium')}
                  className="text-sm font-medium text-purple-600 hover:text-purple-800 transition-colors"
                >
                  Upgrade ⭐
                </button>
              </Authenticated>
            </nav>

            <div className="flex items-center space-x-4">
              <Authenticated>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-700">
                    {userProfile?.user?.email?.split('@')[0] || 'User'}
                  </span>
                  <SignOutButton />
                </div>
              </Authenticated>
              <Unauthenticated>
                <button
                  onClick={() => handleNavigation('home')}
                  className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
                >
                  Sign In
                </button>
              </Unauthenticated>
              
              {/* Mobile menu button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 rounded-md text-gray-700 hover:text-indigo-600 hover:bg-gray-100"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {renderCurrentPage()}
      </main>

      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center mb-4">
                <div className="text-2xl">🧭</div>
                <h3 className="ml-2 text-lg font-bold">Career Compass</h3>
              </div>
              <p className="text-gray-400 text-sm">
                Guiding Indian students towards their ideal career paths through scientific assessments and personalized insights.
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><button onClick={() => handleNavigation('home')} className="hover:text-white">Home</button></li>
                <li><button onClick={() => handleNavigation('blog')} className="hover:text-white">Blog</button></li>
                <li><button onClick={() => handleNavigation('contact')} className="hover:text-white">Contact</button></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Tests</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><button onClick={() => handleNavigation('dashboard')} className="hover:text-white">Free Assessment</button></li>
                <li><button onClick={() => handleNavigation('upgrade-premium')} className="hover:text-white">Premium Test</button></li>
                <li><button onClick={() => handleNavigation('upgrade-ai')} className="hover:text-white">AI-Adaptive Test</button></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="mailto:support@careercompass.in" className="hover:text-white">📧 support@careercompass.in</a></li>
                <li><a href="tel:+919876543210" className="hover:text-white">📞 +91-9876543210</a></li>
                <li>🕒 Mon-Fri, 9 AM - 6 PM IST</li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
            <p>&copy; 2025 Career Compass. All rights reserved. Made with ❤️ for Indian students.</p>
          </div>
        </div>
      </footer>

      <Toaster position="top-right" />
    </div>
  );
}
