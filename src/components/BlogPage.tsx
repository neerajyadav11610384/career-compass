import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useState } from "react";

interface BlogPageProps {
  onNavigate: (page: 'home' | 'dashboard' | 'test' | 'results' | 'contact' | 'blog' | 'blog-detail' | 'profile-setup', testId?: string, attemptId?: string, slug?: string) => void;
}

export function BlogPage({ onNavigate }: BlogPageProps) {
  const [selectedTag, setSelectedTag] = useState<string | undefined>(undefined);
  const blogPosts = useQuery(api.blog.getBlogPosts, { 
    limit: 10,
    tag: selectedTag 
  });

  const allTags = ["career-guidance", "class-10", "stream-selection", "emerging-careers", "technology", "future-jobs", "psychometric-testing", "career-assessment", "student-guidance"];

  if (!blogPosts) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  const handleReadMore = (slug: string) => {
    onNavigate('blog-detail', undefined, undefined, slug);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Career Guidance Blog</h1>
        <p className="text-lg text-gray-600">
          Expert insights, tips, and guides to help you navigate your career journey
        </p>
      </div>

      {/* Tag Filter */}
      <div className="mb-8">
        <div className="flex flex-wrap gap-2 justify-center">
          <button
            onClick={() => setSelectedTag(undefined)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              !selectedTag 
                ? 'bg-indigo-600 text-white' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All Posts
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              onClick={() => setSelectedTag(tag)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                selectedTag === tag 
                  ? 'bg-indigo-600 text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {tag.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
            </button>
          ))}
        </div>
      </div>

      {/* Blog Posts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {blogPosts.map((post) => (
          <article key={post._id} className="bg-white rounded-lg shadow-sm border overflow-hidden hover:shadow-md transition-shadow cursor-pointer">
            <div 
              onClick={() => handleReadMore(post.slug)}
              className="h-48 bg-gradient-to-r from-indigo-500 to-purple-600 flex items-center justify-center"
            >
              <div className="text-white text-center">
                <div className="text-4xl mb-2">📚</div>
                <p className="text-sm opacity-90">Click to read</p>
              </div>
            </div>
            
            <div className="p-6">
              <div className="flex flex-wrap gap-2 mb-3">
                {post.tags.slice(0, 2).map((tag) => (
                  <span 
                    key={tag}
                    className="px-2 py-1 bg-indigo-100 text-indigo-800 text-xs rounded-full"
                  >
                    {tag.replace(/-/g, ' ')}
                  </span>
                ))}
              </div>
              
              <h2 
                onClick={() => handleReadMore(post.slug)}
                className="text-xl font-semibold text-gray-900 mb-3 line-clamp-2 cursor-pointer hover:text-indigo-600 transition-colors"
              >
                {post.title}
              </h2>
              
              <p className="text-gray-600 mb-4 line-clamp-3">
                {post.excerpt}
              </p>
              
              <div className="flex justify-between items-center">
                <div className="text-sm text-gray-500">
                  <span>By {post.author}</span>
                  <span className="mx-2">•</span>
                  <span>{new Date(post.publishedAt).toLocaleDateString()}</span>
                </div>
                <button
                  onClick={() => handleReadMore(post.slug)}
                  className="text-indigo-600 hover:text-indigo-800 text-sm font-medium transition-colors"
                >
                  Read More →
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {blogPosts.length === 0 && (
        <div className="text-center py-12">
          <div className="text-4xl mb-4">📝</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No posts found</h3>
          <p className="text-gray-600">Try selecting a different tag or check back later for new content.</p>
        </div>
      )}

      {/* CTA Section */}
      <div className="mt-16 bg-indigo-50 rounded-lg p-8 text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Ready to Discover Your Career Path?
        </h2>
        <p className="text-gray-600 mb-6">
          Take our scientifically-designed career assessment to get personalized recommendations.
        </p>
        <button
          onClick={() => onNavigate('dashboard')}
          className="bg-indigo-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
        >
          Take Assessment
        </button>
      </div>
    </div>
  );
}
