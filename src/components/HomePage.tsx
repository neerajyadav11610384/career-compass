import { Authenticated, Unauthenticated } from "convex/react";
import { SignInForm } from "../SignInForm";

interface HomePageProps {
  onNavigate: (page: 'home' | 'dashboard' | 'test' | 'results' | 'contact' | 'blog' | 'blog-detail' | 'profile-setup' | 'upgrade-premium' | 'upgrade-ai', testId?: string, attemptId?: string, slug?: string) => void;
}

export function HomePage({ onNavigate }: HomePageProps) {
  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <div className="mb-8">
            <div className="text-6xl mb-4">🧭</div>
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              Discover Your
              <span className="text-indigo-600"> Dream Career</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              India's most comprehensive career guidance platform for students in Class 6-12. 
              Take scientifically-designed psychometric tests and get personalized career recommendations.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Authenticated>
              <button
                onClick={() => onNavigate('dashboard')}
                className="bg-indigo-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-indigo-700 transition-colors shadow-lg"
              >
                Go to Dashboard
              </button>
            </Authenticated>
            <Unauthenticated>
              <div className="bg-white p-6 rounded-lg shadow-lg max-w-md w-full">
                <h3 className="text-lg font-semibold mb-4 text-center">Sign in to get started</h3>
                <SignInForm />
              </div>
            </Unauthenticated>
            <button
              onClick={() => onNavigate('blog')}
              className="border-2 border-indigo-600 text-indigo-600 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-indigo-50 transition-colors"
            >
              Read Career Guides
            </button>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Why Choose Career Compass?</h2>
            <p className="text-lg text-gray-600">Scientifically-backed assessments designed specifically for Indian students</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="text-4xl mb-4">🎯</div>
              <h3 className="text-xl font-semibold mb-3">Accurate Assessments</h3>
              <p className="text-gray-600">
                Psychometric tests validated by career counseling experts and tailored for the Indian education system.
              </p>
            </div>
            
            <div className="text-center p-6">
              <div className="text-4xl mb-4">🏆</div>
              <h3 className="text-xl font-semibold mb-3">Gamified Learning</h3>
              <p className="text-gray-600">
                Earn badges, maintain streaks, and compete with peers while discovering your career path.
              </p>
            </div>
            
            <div className="text-center p-6">
              <div className="text-4xl mb-4">📊</div>
              <h3 className="text-xl font-semibold mb-3">Detailed Reports</h3>
              <p className="text-gray-600">
                Get comprehensive career recommendations with salary insights, education paths, and skill requirements.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Subscription Plans */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Choose Your Assessment</h2>
            <p className="text-lg text-gray-600">Start with our free test or unlock premium features</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Free Test */}
            <div className="bg-white rounded-lg shadow-lg p-8 border-2 border-gray-200">
              <div className="text-center">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Free Assessment</h3>
                <div className="text-4xl font-bold text-green-600 mb-4">₹0</div>
                <p className="text-gray-600 mb-6">Perfect for getting started with career exploration</p>
                
                <ul className="text-left space-y-3 mb-8">
                  <li className="flex items-center">
                    <span className="text-green-500 mr-2">✓</span>
                    Basic psychometric test (20 questions)
                  </li>
                  <li className="flex items-center">
                    <span className="text-green-500 mr-2">✓</span>
                    3 career recommendations
                  </li>
                  <li className="flex items-center">
                    <span className="text-green-500 mr-2">✓</span>
                    Basic personality insights
                  </li>
                  <li className="flex items-center">
                    <span className="text-green-500 mr-2">✓</span>
                    Gamification features
                  </li>
                </ul>
                
                <Authenticated>
                  <button
                    onClick={() => onNavigate('dashboard')}
                    className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors"
                  >
                    Take Free Test
                  </button>
                </Authenticated>
                <Unauthenticated>
                  <p className="text-sm text-gray-500">Sign in to take the test</p>
                </Unauthenticated>
              </div>
            </div>

            {/* Premium Test */}
            <div className="bg-white rounded-lg shadow-lg p-8 border-2 border-indigo-500 relative">
              <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                <span className="bg-indigo-500 text-white px-4 py-1 rounded-full text-sm font-semibold">
                  Most Popular
                </span>
              </div>
              <div className="text-center">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Premium Test</h3>
                <div className="text-4xl font-bold text-indigo-600 mb-1">₹499</div>
                <p className="text-sm text-gray-500 mb-4">per month</p>
                <p className="text-gray-600 mb-6">Comprehensive assessment with detailed insights</p>
                
                <ul className="text-left space-y-3 mb-8">
                  <li className="flex items-center">
                    <span className="text-indigo-500 mr-2">✓</span>
                    Extended test (50+ questions)
                  </li>
                  <li className="flex items-center">
                    <span className="text-indigo-500 mr-2">✓</span>
                    10+ career recommendations
                  </li>
                  <li className="flex items-center">
                    <span className="text-indigo-500 mr-2">✓</span>
                    Detailed personality analysis
                  </li>
                  <li className="flex items-center">
                    <span className="text-indigo-500 mr-2">✓</span>
                    Salary insights & education paths
                  </li>
                  <li className="flex items-center">
                    <span className="text-indigo-500 mr-2">✓</span>
                    Downloadable PDF report
                  </li>
                </ul>
                
                <button 
                  onClick={() => onNavigate('upgrade-premium')}
                  className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
                >
                  Upgrade to Premium
                </button>
              </div>
            </div>

            {/* AI-Adaptive Test */}
            <div className="bg-white rounded-lg shadow-lg p-8 border-2 border-purple-500">
              <div className="text-center">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">AI-Adaptive Test</h3>
                <div className="text-4xl font-bold text-purple-600 mb-1">₹999</div>
                <p className="text-sm text-gray-500 mb-4">per month</p>
                <p className="text-gray-600 mb-6">AI-powered adaptive testing for maximum accuracy</p>
                
                <ul className="text-left space-y-3 mb-8">
                  <li className="flex items-center">
                    <span className="text-purple-500 mr-2">✓</span>
                    AI-adaptive questioning
                  </li>
                  <li className="flex items-center">
                    <span className="text-purple-500 mr-2">✓</span>
                    Unlimited career matches
                  </li>
                  <li className="flex items-center">
                    <span className="text-purple-500 mr-2">✓</span>
                    Advanced personality profiling
                  </li>
                  <li className="flex items-center">
                    <span className="text-purple-500 mr-2">✓</span>
                    Industry trend analysis
                  </li>
                  <li className="flex items-center">
                    <span className="text-purple-500 mr-2">✓</span>
                    1-on-1 counselor session
                  </li>
                </ul>
                
                <button 
                  onClick={() => onNavigate('upgrade-ai')}
                  className="w-full bg-purple-600 text-white py-3 rounded-lg font-semibold hover:bg-purple-700 transition-colors"
                >
                  Get AI Assessment
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">What Students Say</h2>
            <p className="text-lg text-gray-600">Real feedback from students who found their path</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-gray-50 p-6 rounded-lg">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center">
                  <span className="text-indigo-600 font-semibold">A</span>
                </div>
                <div className="ml-4">
                  <h4 className="font-semibold">Ananya S.</h4>
                  <p className="text-sm text-gray-600">Class 11, Delhi</p>
                </div>
              </div>
              <p className="text-gray-700">
                "Career Compass helped me choose Science stream with confidence. The test results were so accurate - I'm now pursuing my dream of becoming a data scientist!"
              </p>
              <div className="flex text-yellow-400 mt-3">
                ⭐⭐⭐⭐⭐
              </div>
            </div>
            
            <div className="bg-gray-50 p-6 rounded-lg">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-green-600 font-semibold">R</span>
                </div>
                <div className="ml-4">
                  <h4 className="font-semibold">Rohan M.</h4>
                  <p className="text-sm text-gray-600">Class 10, Mumbai</p>
                </div>
              </div>
              <p className="text-gray-700">
                "I was confused between Commerce and Arts. The detailed report showed me careers I never knew existed. Now I'm excited about digital marketing!"
              </p>
              <div className="flex text-yellow-400 mt-3">
                ⭐⭐⭐⭐⭐
              </div>
            </div>
            
            <div className="bg-gray-50 p-6 rounded-lg">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                  <span className="text-purple-600 font-semibold">P</span>
                </div>
                <div className="ml-4">
                  <h4 className="font-semibold">Priya K.</h4>
                  <p className="text-sm text-gray-600">Class 12, Bangalore</p>
                </div>
              </div>
              <p className="text-gray-700">
                "The gamification made career exploration fun! I earned badges while learning about myself. The AI test was incredibly insightful."
              </p>
              <div className="flex text-yellow-400 mt-3">
                ⭐⭐⭐⭐⭐
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-indigo-600">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Discover Your Future?
          </h2>
          <p className="text-xl text-indigo-100 mb-8">
            Join thousands of students who have found their ideal career path with Career Compass
          </p>
          <Authenticated>
            <button
              onClick={() => onNavigate('dashboard')}
              className="bg-white text-indigo-600 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-gray-100 transition-colors shadow-lg"
            >
              Start Your Journey
            </button>
          </Authenticated>
          <Unauthenticated>
            <p className="text-indigo-100">Sign in above to get started</p>
          </Unauthenticated>
        </div>
      </section>
    </div>
  );
}
