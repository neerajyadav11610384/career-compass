import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";

interface UpgradeAIPageProps {
  onNavigate: (page: 'home' | 'dashboard' | 'test' | 'results' | 'contact' | 'blog' | 'blog-detail' | 'profile-setup' | 'upgrade-premium' | 'upgrade-ai', testId?: string, attemptId?: string, slug?: string) => void;
}

export function UpgradeAIPage({ onNavigate }: UpgradeAIPageProps) {
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [paymentData, setPaymentData] = useState({
    transactionId: '',
    amount: '',
    paymentTime: '',
    screenshot: null as File | null
  });

  const submitPayment = useMutation(api.users.submitPaymentProof);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setPaymentData(prev => ({ ...prev, screenshot: e.target.files![0] }));
    }
  };

  const handleSubmitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await submitPayment({
        planType: "ai_adaptive",
        transactionId: paymentData.transactionId,
        amount: parseFloat(paymentData.amount),
        paymentTime: paymentData.paymentTime,
      });
      alert("Payment proof submitted successfully! We'll verify and activate your AI-Adaptive plan within 24 hours.");
      onNavigate('dashboard');
    } catch (error) {
      alert("Error submitting payment proof. Please try again.");
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Back Button */}
      <button
        onClick={() => onNavigate('dashboard')}
        className="flex items-center text-indigo-600 hover:text-indigo-800 mb-8 transition-colors"
      >
        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back to Dashboard
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Plan Details */}
        <div>
          <div className="bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 text-white p-8 rounded-lg mb-8">
            <div className="text-center">
              <div className="text-4xl mb-4">🤖</div>
              <h1 className="text-3xl font-bold mb-2">AI-Adaptive Plan</h1>
              <p className="text-xl opacity-90">₹999/month</p>
              <div className="mt-2 inline-block bg-yellow-400 text-yellow-900 px-3 py-1 rounded-full text-sm font-semibold">
                Most Advanced
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Revolutionary AI-Powered Assessment</h2>
              <ul className="space-y-3">
                <li className="flex items-start">
                  <div className="text-green-500 mr-3 mt-1">✓</div>
                  <div>
                    <strong>Adaptive Question Engine</strong>
                    <p className="text-gray-600">AI adjusts questions based on your responses for maximum accuracy</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <div className="text-green-500 mr-3 mt-1">✓</div>
                  <div>
                    <strong>Real-time Career Matching</strong>
                    <p className="text-gray-600">AI analyzes thousands of career profiles to find your perfect match</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <div className="text-green-500 mr-3 mt-1">✓</div>
                  <div>
                    <strong>Personalized Learning Path</strong>
                    <p className="text-gray-600">AI creates custom skill development roadmaps for your career goals</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <div className="text-green-500 mr-3 mt-1">✓</div>
                  <div>
                    <strong>Market Intelligence</strong>
                    <p className="text-gray-600">Real-time job market analysis and salary predictions</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <div className="text-green-500 mr-3 mt-1">✓</div>
                  <div>
                    <strong>1-on-1 AI Career Coach</strong>
                    <p className="text-gray-600">24/7 AI assistant for career guidance and decision support</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <div className="text-green-500 mr-3 mt-1">✓</div>
                  <div>
                    <strong>Premium Support + Expert Consultation</strong>
                    <p className="text-gray-600">Direct access to career experts plus AI-powered insights</p>
                  </div>
                </li>
              </ul>
            </div>

            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-lg border border-blue-200">
              <h3 className="font-semibold text-blue-900 mb-3">🚀 AI-Adaptive Technology</h3>
              <div className="space-y-2 text-sm text-blue-800">
                <p>• Machine learning algorithms trained on 100,000+ career profiles</p>
                <p>• Dynamic question selection based on personality patterns</p>
                <p>• Predictive career success modeling with 95% accuracy</p>
                <p>• Continuous learning from user feedback and outcomes</p>
                <p>• Integration with live job market data and trends</p>
              </div>
            </div>

            <div className="bg-yellow-50 p-6 rounded-lg border border-yellow-200">
              <h3 className="font-semibold text-yellow-900 mb-3">⚡ What Makes It Special</h3>
              <div className="space-y-2 text-sm text-yellow-800">
                <p>• No two assessments are the same - completely personalized</p>
                <p>• Identifies hidden talents and unconventional career paths</p>
                <p>• Provides future-ready career recommendations</p>
                <p>• Includes emerging careers not found in traditional assessments</p>
              </div>
            </div>
          </div>
        </div>

        {/* Video Demo & Payment */}
        <div>
          <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Experience AI-Adaptive Assessment</h3>
            <div className="aspect-video bg-gradient-to-br from-purple-100 to-blue-100 rounded-lg flex items-center justify-center mb-4">
              <div className="text-center">
                <div className="text-6xl mb-4">🤖</div>
                <p className="text-gray-700 font-semibold">AI-Adaptive Demo</p>
                <p className="text-sm text-gray-600 mt-2 max-w-xs">
                  See how our AI adapts questions in real-time and provides
                  incredibly accurate career recommendations
                </p>
                <button className="mt-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-2 rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all">
                  ▶ Watch AI in Action
                </button>
              </div>
            </div>
            <p className="text-sm text-gray-600">
              This demo showcases our revolutionary AI technology that adapts to your unique personality and provides the most accurate career guidance available.
            </p>
          </div>

          {!showPaymentForm ? (
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Unlock AI-Powered Career Guidance</h3>
              <div className="text-center">
                <div className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-2">₹999</div>
                <p className="text-gray-600 mb-4">One-time payment for 1 month access</p>
                <div className="bg-green-50 p-3 rounded-lg mb-6">
                  <p className="text-sm text-green-800">
                    <strong>Limited Time:</strong> Get 2 months for the price of 1!
                  </p>
                </div>
                <button
                  onClick={() => setShowPaymentForm(true)}
                  className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:from-purple-700 hover:to-blue-700 transition-all"
                >
                  Upgrade to AI-Adaptive
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Payment Details</h3>
              
              <div className="bg-blue-50 p-4 rounded-lg mb-6">
                <h4 className="font-semibold text-blue-900 mb-2">Bank Transfer Details</h4>
                <div className="text-sm text-blue-800 space-y-1">
                  <p><strong>Account Name:</strong> Career Compass Pvt Ltd</p>
                  <p><strong>Account Number:</strong> 1234567890123456</p>
                  <p><strong>IFSC Code:</strong> HDFC0001234</p>
                  <p><strong>Bank:</strong> HDFC Bank, Connaught Place Branch</p>
                  <p><strong>Amount:</strong> ₹999</p>
                </div>
              </div>

              <div className="bg-yellow-50 p-4 rounded-lg mb-6">
                <h4 className="font-semibold text-yellow-900 mb-2">UPI Payment</h4>
                <div className="text-sm text-yellow-800">
                  <p><strong>UPI ID:</strong> careercompass@hdfc</p>
                  <p><strong>Amount:</strong> ₹999</p>
                </div>
              </div>

              <form onSubmit={handleSubmitPayment} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Transaction Reference Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={paymentData.transactionId}
                    onChange={(e) => setPaymentData(prev => ({ ...prev, transactionId: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    placeholder="Enter transaction ID from your bank"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Amount Paid *
                  </label>
                  <input
                    type="number"
                    required
                    value={paymentData.amount}
                    onChange={(e) => setPaymentData(prev => ({ ...prev, amount: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    placeholder="999"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Payment Date & Time *
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={paymentData.paymentTime}
                    onChange={(e) => setPaymentData(prev => ({ ...prev, paymentTime: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Payment Screenshot *
                  </label>
                  <input
                    type="file"
                    required
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Upload screenshot of payment confirmation from your banking app
                  </p>
                </div>

                <div className="flex space-x-4">
                  <button
                    type="button"
                    onClick={() => setShowPaymentForm(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 text-white py-2 px-4 rounded-lg font-semibold hover:from-purple-700 hover:to-blue-700 transition-all"
                  >
                    Submit Payment Proof
                  </button>
                </div>
              </form>

              <div className="mt-4 text-xs text-gray-500">
                <p>• Your AI-Adaptive access will be activated within 24 hours after payment verification</p>
                <p>• You'll receive an email confirmation once your payment is verified</p>
                <p>• For any issues, contact support at support@careercompass.in</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
