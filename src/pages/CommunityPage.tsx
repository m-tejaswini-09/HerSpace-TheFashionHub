import React, { useEffect, useState } from 'react';
import { Heart, X } from 'lucide-react';
import { apiRequest } from '../services/api';
import { resolveAssetUrl } from '../utils/assetUrl';
import { useStore } from '../context/StoreContext';
import { BackButton } from '../components/common/BackButton';
import type { BeautyArticle, CommunityPost } from '../types';

export const CommunityPage: React.FC = () => {
  const { user, notify, navigate } = useStore();
  const [articles, setArticles] = useState<BeautyArticle[]>([]);
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [reading, setReading] = useState<BeautyArticle | null>(null);

  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Skincare Tips');
  const [newBody, setNewBody] = useState('');
  const [posting, setPosting] = useState(false);

  const load = async () => {
    const params = new URLSearchParams();
    if (category !== 'all') params.set('category', category);
    if (search.trim()) params.set('q', search.trim());
    const res = await apiRequest<{ articles: BeautyArticle[]; posts: CommunityPost[] }>(`/community?${params.toString()}`);
    setArticles(res.articles);
    setPosts(res.posts);
  };

  useEffect(() => {
    load().catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, search]);

  const handleLike = async (id: number) => {
    const res = await apiRequest<{ likesCount: number }>(`/community/posts/${id}/like`, { method: 'POST' });
    setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, likesCount: res.likesCount } : p)));
  };

  const handleSubmitTip = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      notify('Please sign in to share a beauty tip.', 'info');
      navigate({ page: 'auth', mode: 'login' });
      return;
    }
    setPosting(true);
    try {
      await apiRequest('/community/posts', {
        method: 'POST',
        body: JSON.stringify({ title: newTitle, category: newCategory, body: newBody }),
      });
      setNewTitle('');
      setNewBody('');
      notify('Your beauty tip has been shared.');
      await load();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to post tip.', 'error');
    } finally {
      setPosting(false);
    }
  };

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      <BackButton label="Back" currentPageLabel="Beauty Community" />
      <div className="pb-6 border-b border-[#E8E1DC] flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#B78478]">The HerSpace Journal</p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#231C1E] mt-1">Beauty Community</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tutorials or tips..."
            className="px-3 py-2 border border-[#E8E1DC] bg-white text-xs w-56 focus:border-[#6B243B] focus:outline-none"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-2 border border-[#E8E1DC] bg-white text-xs focus:border-[#6B243B] focus:outline-none"
          >
            <option value="all">All Topics</option>
            <option value="skincare">Skincare</option>
            <option value="makeup">Makeup</option>
            <option value="haircare">Haircare</option>
            <option value="fashion">Fashion</option>
          </select>
        </div>
      </div>

      {/* Editorial Guides */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {articles.map((article) => (
          <article
            key={article.id}
            onClick={() => setReading(article)}
            className="group cursor-pointer bg-white border border-[#E8E1DC] flex flex-col"
          >
            <div className="aspect-[4/3] overflow-hidden bg-[#F4F0ED]">
              <img src={resolveAssetUrl(article.coverImageUrl)} alt={article.title} referrerPolicy="no-referrer" className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
            </div>
            <div className="p-5 flex-1 flex flex-col gap-2">
              <p className="text-xs text-[#5C5053]">{article.category} · {article.readTimeMinutes} min</p>
              <h2 className="font-serif text-xl font-semibold text-[#231C1E] group-hover:text-[#6B243B] leading-snug">{article.title}</h2>
              <p className="text-xs text-[#5C5053] line-clamp-2">{article.excerpt}</p>
            </div>
          </article>
        ))}
      </section>

      {/* Member Tips & Composer */}
      <section className="pt-10 border-t border-[#E8E1DC] grid grid-cols-1 lg:grid-cols-12 gap-10">
        <form onSubmit={handleSubmitTip} className="lg:col-span-4 bg-[#F4F0ED] border border-[#E8E1DC] p-6 space-y-4 h-fit">
          <h2 className="font-serif text-2xl font-semibold text-[#231C1E]">Share a Beauty Tip</h2>
          <input
            type="text"
            required
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Tip headline"
            className="w-full px-3 py-2 bg-white border border-[#E8E1DC] text-sm focus:border-[#6B243B] focus:outline-none"
          />
          <select
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            className="w-full px-3 py-2 bg-white border border-[#E8E1DC] text-sm focus:border-[#6B243B] focus:outline-none"
          >
            <option value="Skincare Tips">Skincare Tips</option>
            <option value="Makeup Tutorials">Makeup Tutorials</option>
            <option value="Haircare Guides">Haircare Guides</option>
            <option value="Fashion Inspiration">Fashion Inspiration</option>
          </select>
          <textarea
            required
            rows={4}
            value={newBody}
            onChange={(e) => setNewBody(e.target.value)}
            placeholder="Share what worked for your skin, hair, or wardrobe..."
            className="w-full px-3 py-2 bg-white border border-[#E8E1DC] text-sm focus:border-[#6B243B] focus:outline-none"
          />
          <button
            type="submit"
            disabled={posting}
            className="w-full py-2.5 bg-[#6B243B] text-white text-xs font-medium hover:bg-[#541B2D]"
          >
            {posting ? 'Publishing...' : 'Post to Community'}
          </button>
        </form>

        <div className="lg:col-span-8 space-y-4">
          <h2 className="font-serif text-3xl font-semibold text-[#231C1E]">Member Notes</h2>
          {posts.map((post) => (
            <article key={post.id} className="bg-white border border-[#E8E1DC] p-6 space-y-2">
              <div className="flex items-center justify-between text-xs text-[#5C5053]">
                <span>{post.authorName} · {post.category}</span>
                <button
                  type="button"
                  onClick={() => handleLike(post.id)}
                  className="inline-flex items-center gap-1 hover:text-[#6B243B] tabular-nums"
                >
                  <Heart className="w-3.5 h-3.5" />
                  <span>{post.likesCount}</span>
                </button>
              </div>
              <h3 className="font-serif text-2xl font-semibold text-[#231C1E]">{post.title}</h3>
              <p className="text-sm text-[#5C5053] leading-relaxed">{post.body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Article Reader Modal */}
      {reading && (
        <div className="fixed inset-0 z-50 bg-[#231C1E]/50 flex items-center justify-center p-4">
          <div className="bg-[#FCFBF9] border border-[#E8E1DC] max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-8 space-y-5 relative">
            <button
              type="button"
              onClick={() => setReading(null)}
              aria-label="Close article"
              className="absolute top-4 right-4 p-2 text-[#5C5053] hover:text-[#231C1E]"
            >
              <X className="w-5 h-5" />
            </button>
            <p className="text-xs text-[#B78478]">{reading.category} · {reading.readTimeMinutes} min read</p>
            <h2 className="font-serif text-3xl font-semibold text-[#231C1E] leading-tight pr-6">{reading.title}</h2>
            <p className="text-xs text-[#5C5053]">By {reading.authorName}</p>
            <img src={resolveAssetUrl(reading.coverImageUrl)} alt={reading.title} referrerPolicy="no-referrer" className="w-full aspect-[16/9] object-cover bg-[#F4F0ED]" />
            <p className="text-sm text-[#231C1E] leading-relaxed whitespace-pre-line">{reading.body}</p>
          </div>
        </div>
      )}
    </div>
  );
};
