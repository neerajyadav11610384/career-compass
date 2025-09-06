import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useState, useEffect } from "react";
import { toast } from "sonner";

interface StudentDashboardProps {
  onNavigate: (page: 'home' | 'dashboard' | 'test' | 'results' | 'contact' | 'blog', testId?: string, attemptId?: string) => void;
}

export function StudentDashboard({ onNavigate }: StudentDashboardProps) {
  const [isInitializing, setIsInitializing] = useState(false);
  
  const userProfile = useQuery(api.users.getCurrentUserProfile);
  const availableTests = useQuery(api.tests.getAvailableTests);
  const testHistory = useQuery(api.tests.getUserTestHistory);
  const leaderboard = useQuery(api.users.getLeaderboard, { 
    period: "all_time",
    school: userProfile?.profile?.school 
  });

  const initializeData = useMutation(api.initialization.initializeAllData);

  // Initialize data if no tests are available
  useEffect(() => {
    if (availableTests !== undefined && availableTests.length === 0 && !isInitializing) {
      setIsInitializing(true);
      initializeData({})
        .then(() => {
          toast.success("Sample tests loaded successfully!");
        })
        .catch((error) => {
          toast.error("Failed to load sample tests");
          console.error(error);
        })
        .finally(() => {
          setIsInitializing(false);
        });
    }
  }, [availableTests, initializeData, isInitializing]);

  if (!userProfile?.profile) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  const { profile } = userProfile;

  const handleStartTest = (testId: string) => {
    onNavigate('test', testId);
  };

  const handleViewResults = (attemptId: string) => {
    onNavigate('results', undefined, attemptId);
  };

  const getSubscriptionBadge = (tier: string) => {
    switch (tier) {
      case 'premium':
        return <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-xs font-medium">Premium</span>;
      case 'ai_adaptive':
        return <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded-full text-xs font-medium">AI Adaptive</span>;
      default:
        return <span className="bg-gray-100 text-gray-800 px-2 py-1 rounded-full text-xs font-medium">Free</span>;
    }
  };

  const getTestTypeBadge = (type: string) => {
    switch (type) {
      case 'premium':
        return <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded text-xs font-medium">Premium</span>;
      case 'ai_adaptive':
        return <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded text-xs font-medium">AI Adaptive</span>;
      default:
        return <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-medium">Free</span>;
    }
  };

  const canTakeTest = (testType: string) => {
    if (testType === 'free') return true;
    if (testType === 'premium' && profile.subscriptionTier !== 'free') return true;
    if (testType === 'ai_adaptive' && profile.subscriptionTier === 'ai_adaptive') return true;
    return false;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome Header */}
      <div className="bg-white rounded-lg shadow-sm border p-6 mb-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Welcome back, {profile.fullName}! 👋
            </h1>
            <p className="text-gray-600 mb-4">
              {profile.grade && `Grade ${profile.grade} • `}
              {profile.school || 'Student'}
            </p>
            <div className="flex items-center space-x-4">
              {getSubscriptionBadge(profile.subscriptionTier)}
              <div className="flex items-center space-x-2">
                <span className="text-2xl">🔥</span>
                <span className="text-sm font-medium text-gray-700">
                  {profile.streakCount} day streak
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-2xl">⭐</span>
                <span className="text-sm font-medium text-gray-700">
                  {profile.totalPoints} points
                </span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-500 mb-2">Badges Earned</div>
            <div className="flex space-x-1">
              {profile.badges.slice(0, 3).map((badge, index) => (
                <span key={index} className="text-2xl" title={badge}>
                  🏆
                </span>
              ))}
              {profile.badges.length > 3 && (
                <span className="text-sm text-gray-500">+{profile.badges.length - 3} more</span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Available Tests */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-sm border p-6 mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Available Career Assessments</h2>
            
            {isInitializing && (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Loading sample tests...</p>
              </div>
            )}

            {!isInitializing && availableTests && availableTests.length === 0 && (
              <div className="text-center py-8">
                <div className="text-4xl mb-4">📝</div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No tests available</h3>
                <p className="text-gray-600">Check back later for new assessments.</p>
              </div>
            )}

            <div className="space-y-4">
              {availableTests?.map((test) => (
                <div key={test._id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <h3 className="font-semibold text-gray-900">{test.title}</h3>
                        {getTestTypeBadge(test.type)}
                      </div>
                      <p className="text-gray-600 text-sm mb-3">{test.description}</p>
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <span>⏱️ {test.duration} minutes</span>
                        <span>❓ {test.questions.length} questions</span>
                      </div>
                    </div>
                    <div className="ml-4">
                      {canTakeTest(test.type) ? (
                        <button
                          onClick={() => handleStartTest(test._id)}
                          className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
                        >
                          Start Test
                        </button>
                      ) : (
                        <div className="text-center">
                          <button
                            disabled
                            className="bg-gray-300 text-gray-500 px-4 py-2 rounded-lg text-sm font-medium cursor-not-allowed"
                          >
                            Upgrade Required
                          </button>
                          <p className="text-xs text-gray-500 mt-1">
                            {test.type === 'premium' ? 'Premium' : 'AI Adaptive'} subscription needed
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Test History */}
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Your Test History</h2>
            
            {testHistory && testHistory.length === 0 ? (
              <div className="text-center py-8">
                <div className="text-4xl mb-4">📊</div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No completed tests yet</h3>
                <p className="text-gray-600">Take your first assessment to see your results here.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {testHistory?.slice(0, 5).map((attempt) => (
                  <div key={attempt._id} className="border rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h3 className="font-medium text-gray-900">{attempt.testTitle}</h3>
                          {getTestTypeBadge(attempt.testType || 'free')}
                        </div>
                        <div className="flex items-center space-x-4 text-sm text-gray-500 mb-2">
                          <span>📊 Score: {attempt.score}</span>
                          <span>⏱️ {attempt.timeSpent} minutes</span>
                          <span>📅 {new Date(attempt.completedAt).toLocaleDateString()}</span>
                        </div>
                        {attempt.recommendations && (
                          <p className="text-sm text-gray-600">
                            Personality: {attempt.recommendations.personalityType}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => handleViewResults(attempt._id)}
                        className="bg-gray-100 text-gray-700 px-3 py-1 rounded text-sm hover:bg-gray-200 transition-colors"
                      >
                        View Results
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Stats */}
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Quick Stats</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Tests Completed</span>
                <span className="font-medium">{testHistory?.length || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Current Streak</span>
                <span className="font-medium">{profile.streakCount} days</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Total Points</span>
                <span className="font-medium">{profile.totalPoints}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Badges Earned</span>
                <span className="font-medium">{profile.badges.length}</span>
              </div>
            </div>
          </div>

          {/* Leaderboard */}
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="font-semibold text-gray-900 mb-4">
              {profile.school ? `${profile.school} Leaderboard` : 'Global Leaderboard'}
            </h3>
            {leaderboard && leaderboard.length > 0 ? (
              <div className="space-y-2">
                {leaderboard.slice(0, 5).map((entry, index) => (
                  <div key={entry._id} className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-medium text-gray-500">#{index + 1}</span>
                      <span className="text-sm text-gray-900">{entry.fullName}</span>
                      {entry.grade && (
                        <span className="text-xs text-gray-500">({entry.grade})</span>
                      )}
                    </div>
                    <span className="text-sm font-medium text-indigo-600">{entry.totalPoints}pts</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">No leaderboard data available yet.</p>
            )}
          </div>

          {/* Upgrade Prompt */}
          {profile.subscriptionTier === 'free' && (
            <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg p-6 text-white">
              <h3 className="font-semibold mb-2">Unlock Premium Features</h3>
              <p className="text-sm text-indigo-100 mb-4">
                Get detailed personality analysis, advanced career recommendations, and priority support.
              </p>
              <button
                onClick={() => onNavigate('contact')}
                className="bg-white text-indigo-600 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-100 transition-colors"
              >
                Learn More
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
