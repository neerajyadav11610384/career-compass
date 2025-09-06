import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

interface BlogDetailPageProps {
  slug: string;
  onNavigate: (page: 'home' | 'dashboard' | 'test' | 'results' | 'contact' | 'blog' | 'blog-detail' | 'profile-setup', testId?: string, attemptId?: string, slug?: string) => void;
}

export function BlogDetailPage({ slug, onNavigate }: BlogDetailPageProps) {
  const blogPost = useQuery(api.blog.getBlogPostBySlug, { slug });

  if (!blogPost) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Back Button */}
      <button
        onClick={() => onNavigate('blog')}
        className="flex items-center text-indigo-600 hover:text-indigo-800 mb-8 transition-colors"
      >
        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back to Blog
      </button>

      {/* Article Header */}
      <article className="bg-white rounded-lg shadow-sm border overflow-hidden">
        {/* Featured Image */}
        <div className="h-64 bg-gradient-to-r from-indigo-500 to-purple-600 flex items-center justify-center">
          <div className="text-white text-center">
            <div className="text-6xl mb-4">📚</div>
            <h1 className="text-2xl font-bold">{blogPost.title}</h1>
          </div>
        </div>

        {/* Article Content */}
        <div className="p-8">
          {/* Meta Information */}
          <div className="flex items-center justify-between mb-6 pb-6 border-b">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                  <span className="text-indigo-600 font-semibold text-sm">
                    {blogPost.author.split(' ').map(n => n[0]).join('')}
                  </span>
                </div>
                <div>
                  <p className="font-medium text-gray-900">{blogPost.author}</p>
                  <p className="text-sm text-gray-500">
                    {new Date(blogPost.publishedAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {blogPost.tags.map((tag) => (
                <span 
                  key={tag}
                  className="px-3 py-1 bg-indigo-100 text-indigo-800 text-sm rounded-full"
                >
                  {tag.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </span>
              ))}
            </div>
          </div>

          {/* Article Body */}
          <div 
            className="prose prose-lg max-w-none prose-headings:text-gray-900 prose-p:text-gray-700 prose-strong:text-gray-900 prose-ul:text-gray-700 prose-li:text-gray-700"
            dangerouslySetInnerHTML={{ __html: blogPost.content }}
          />

          {/* Call to Action */}
          <div className="mt-12 p-6 bg-indigo-50 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Ready to Discover Your Career Path?
            </h3>
            <p className="text-gray-600 mb-4">
              Take our scientifically-designed career assessment to get personalized recommendations based on your interests and personality.
            </p>
            <button
              onClick={() => onNavigate('dashboard')}
              className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
            >
              Take Free Assessment
            </button>
          </div>
        </div>
      </article>

      {/* Related Articles */}
      <div className="mt-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Continue Reading</h2>
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="text-center">
              <div className="text-4xl mb-3">🎯</div>
              <h3 className="font-semibold text-gray-900 mb-2">Take Assessment</h3>
              <p className="text-gray-600 text-sm mb-4">
                Discover your ideal career path with our comprehensive assessment
              </p>
              <button
                onClick={() => onNavigate('dashboard')}
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700 transition-colors"
              >
                Get Started
              </button>
            </div>
            <div className="text-center">
              <div className="text-4xl mb-3">💬</div>
              <h3 className="font-semibold text-gray-900 mb-2">Get Guidance</h3>
              <p className="text-gray-600 text-sm mb-4">
                Connect with our career counselors for personalized advice
              </p>
              <button
                onClick={() => onNavigate('contact')}
                className="border border-indigo-600 text-indigo-600 px-4 py-2 rounded-lg text-sm hover:bg-indigo-50 transition-colors"
              >
                Contact Us
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
