import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";

interface ResultDashboardProps {
  attemptId: string;
  onNavigate: (page: 'home' | 'dashboard' | 'test' | 'results' | 'contact' | 'blog') => void;
}

export function ResultDashboard({ attemptId, onNavigate }: ResultDashboardProps) {
  const testHistory = useQuery(api.tests.getUserTestHistory);
  
  const attempt = testHistory?.find(h => h._id === attemptId);
  
  if (!attempt || !attempt.recommendations) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  const { recommendations } = attempt.recommendations;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Your Career Assessment Results</h1>
        <p className="text-gray-600">Based on your responses to {attempt.testTitle}</p>
        <div className="mt-4 inline-flex items-center space-x-4 text-sm text-gray-500">
          <span>Score: {attempt.score}</span>
          <span>•</span>
          <span>Completed: {new Date(attempt.completedAt).toLocaleDateString()}</span>
          <span>•</span>
          <span>Time: {attempt.timeSpent} minutes</span>
        </div>
      </div>

      {/* Personality Overview */}
      <div className="bg-white rounded-lg shadow-sm border p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Personality Overview</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <h3 className="font-medium text-gray-900 mb-2">Personality Type</h3>
            <div className="bg-indigo-100 text-indigo-800 px-3 py-2 rounded-lg text-center font-semibold">
              {attempt.recommendations.personalityType}
            </div>
          </div>
          
          <div>
            <h3 className="font-medium text-gray-900 mb-2">Key Strengths</h3>
            <div className="space-y-1">
              {attempt.recommendations.strengths.map((strength, index) => (
                <div key={index} className="bg-green-100 text-green-800 px-2 py-1 rounded text-sm">
                  {strength}
                </div>
              ))}
            </div>
          </div>
          
          <div>
            <h3 className="font-medium text-gray-900 mb-2">Areas to Develop</h3>
            <div className="space-y-1">
              {attempt.recommendations.areasOfImprovement.map((area, index) => (
                <div key={index} className="bg-orange-100 text-orange-800 px-2 py-1 rounded text-sm">
                  {area}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Career Recommendations */}
      <div className="mb-8">
        <h2 className="text-2xl font-semibold text-gray-900 mb-6">Recommended Career Paths</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {recommendations.map((career, index) => (
            <div key={index} className="bg-white rounded-lg shadow-sm border p-6">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-lg font-semibold text-gray-900">{career.careerPath}</h3>
                <div className="bg-indigo-100 text-indigo-800 px-2 py-1 rounded text-sm font-medium">
                  {career.compatibilityScore}% Match
                </div>
              </div>
              
              <p className="text-gray-600 mb-4">{career.description}</p>
              
              <div className="space-y-3">
                <div>
                  <h4 className="font-medium text-gray-900 text-sm mb-1">Required Skills</h4>
                  <div className="flex flex-wrap gap-1">
                    {career.requiredSkills.map((skill, skillIndex) => (
                      <span key={skillIndex} className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900 text-sm mb-1">Education Path</h4>
                  <p className="text-sm text-gray-600">{career.educationPath}</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-1">Average Salary</h4>
                    <p className="text-green-600 font-semibold">{career.averageSalary}</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 mb-1">Job Prospects</h4>
                    <p className="text-gray-600">{career.jobProspects}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="text-center space-x-4">
        <button
          onClick={() => onNavigate('dashboard')}
          className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
        >
          Back to Dashboard
        </button>
        <button
          onClick={() => onNavigate('contact')}
          className="border border-indigo-600 text-indigo-600 px-6 py-3 rounded-lg font-semibold hover:bg-indigo-50 transition-colors"
        >
          Get Career Counseling
        </button>
      </div>
    </div>
  );
}
