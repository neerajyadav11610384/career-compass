import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";

interface UpgradePremiumPageProps {
  onNavigate: (page: 'home' | 'dashboard' | 'test' | 'results' | 'contact' | 'blog' | 'blog-detail' | 'profile-setup' | 'upgrade-premium' | 'upgrade-ai', testId?: string, attemptId?: string, slug?: string) => void;
}

export function UpgradePremiumPage({ onNavigate }: UpgradePremiumPageProps) {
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
      // In a real app, you'd upload the file to storage first
      await submitPayment({
        planType: "premium",
        transactionId: paymentData.transactionId,
        amount: parseFloat(paymentData.amount),
        paymentTime: paymentData.paymentTime,
        // screenshot would be uploaded to storage and ID stored
      });
      alert("Payment proof submitted successfully! We'll verify and activate your premium plan within 24 hours.");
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
          <div className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white p-8 rounded-lg mb-8">
            <div className="text-center">
              <div className="text-4xl mb-4">⭐</div>
              <h1 className="text-3xl font-bold mb-2">Premium Plan</h1>
              <p className="text-xl opacity-90">₹499/month</p>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">What You'll Get</h2>
              <ul className="space-y-3">
                <li className="flex items-start">
                  <div className="text-green-500 mr-3 mt-1">✓</div>
                  <div>
                    <strong>Extended 25-Question Assessment</strong>
                    <p className="text-gray-600">More comprehensive personality analysis with deeper insights</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <div className="text-green-500 mr-3 mt-1">✓</div>
                  <div>
                    <strong>Detailed Career Reports</strong>
                    <p className="text-gray-600">In-depth analysis with specific career recommendations and development plans</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <div className="text-green-500 mr-3 mt-1">✓</div>
                  <div>
                    <strong>Industry Insights</strong>
                    <p className="text-gray-600">Current market trends and salary information for recommended careers</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <div className="text-green-500 mr-3 mt-1">✓</div>
                  <div>
                    <strong>Educational Pathway Guidance</strong>
                    <p className="text-gray-600">Specific college and course recommendations for your career goals</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <div className="text-green-500 mr-3 mt-1">✓</div>
                  <div>
                    <strong>Priority Support</strong>
                    <p className="text-gray-600">Direct access to career counselors via email and chat</p>
                  </div>
                </li>
              </ul>
            </div>

            <div className="bg-gray-50 p-6 rounded-lg">
              <h3 className="font-semibold text-gray-900 mb-3">How Premium Assessment Works</h3>
              <div className="space-y-2 text-sm text-gray-600">
                <p>• 25 scientifically designed questions covering personality, aptitude, and interests</p>
                <p>• Advanced scoring algorithm for more accurate results</p>
                <p>• Detailed 8-page PDF report with actionable insights</p>
                <p>• Career compatibility scores with top 10 matches</p>
                <p>• Skills development roadmap for chosen career path</p>
              </div>
            </div>
          </div>
        </div>

        {/* Video Demo & Payment */}
        <div>
          <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">See Premium Features in Action</h3>
            <div className="aspect-video bg-gray-100 rounded-lg flex items-center justify-center mb-4">
              <div className="text-center">
                <div className="text-6xl mb-4">🎥</div>
                <p className="text-gray-600">Premium Assessment Demo</p>
                <p className="text-sm text-gray-500 mt-2">
                  Watch how our premium assessment provides detailed insights
                  <br />and personalized career recommendations
                </p>
                <button className="mt-4 bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition-colors">
                  ▶ Play Demo Video
                </button>
              </div>
            </div>
            <p className="text-sm text-gray-600">
              This demo shows the complete premium assessment experience, including the detailed report generation and career matching process.
            </p>
          </div>

          {!showPaymentForm ? (
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Ready to Upgrade?</h3>
              <div className="text-center">
                <div className="text-3xl font-bold text-indigo-600 mb-2">₹499</div>
                <p className="text-gray-600 mb-6">One-time payment for 1 month access</p>
                <button
                  onClick={() => setShowPaymentForm(true)}
                  className="w-full bg-indigo-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
                >
                  Proceed to Payment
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
                  <p><strong>Amount:</strong> ₹499</p>
                </div>
              </div>

              <div className="bg-yellow-50 p-4 rounded-lg mb-6">
                <h4 className="font-semibold text-yellow-900 mb-2">UPI Payment</h4>
                <div className="text-sm text-yellow-800">
                  <p><strong>UPI ID:</strong> careercompass@hdfc</p>
                  <p><strong>Amount:</strong> ₹499</p>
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
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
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
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="499"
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
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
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
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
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
                    className="flex-1 bg-indigo-600 text-white py-2 px-4 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
                  >
                    Submit Payment Proof
                  </button>
                </div>
              </form>

              <div className="mt-4 text-xs text-gray-500">
                <p>• Your premium access will be activated within 24 hours after payment verification</p>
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
