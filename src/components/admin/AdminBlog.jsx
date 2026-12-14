import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../lib/referralApi';
import { POST_STATUS } from './blogStatus';

const smallButton = 'rounded-lg px-2.5 py-1.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-30';

export default function AdminBlog() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () =>
    adminApi.blogPosts()
      .then((data) => setPosts(data.posts || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const move = async (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= posts.length) return;
    const next = [...posts];
    [next[index], next[target]] = [next[target], next[index]];
    setPosts(next);
    try {
      await adminApi.reorderBlogPosts(next.map((post) => post.id));
    } catch (err) {
      setError(err.message);
      load();
    }
  };

  const remove = async (post) => {
    if (!window.confirm(`Delete "${post.title}"? This cannot be undone. To take it offline but keep it, set it to Draft instead.`)) return;
    setError('');
    try {
      await adminApi.deleteBlogPost(post.id);
      setPosts((current) => current.filter((item) => item.id !== post.id));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">Blog</h2>
          <p className="text-slate-500">Write, publish and order guides. Published posts appear on /blog in this order.</p>
        </div>
        <Link
          to="/admin/blog/new"
          className="rounded-lg bg-indigo-600 hover:bg-indigo-700 px-4 py-2 text-sm font-medium text-white shadow-sm transition"
        >
          New post
        </Link>
      </div>

      {error && <p className="mb-4 rounded-lg bg-red-50 p-3 text-red-600">{error}</p>}
      {loading ? (
        <p className="text-slate-500">Loading posts...</p>
      ) : posts.length === 0 ? (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-5 text-amber-800">
          <p className="font-semibold">No posts in the database yet</p>
          <p className="mt-1 text-sm">
            The site is showing its built-in posts. Run <code className="font-semibold">npm run seed:blog</code> in the server folder to manage them here,
            or create a new post.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-3 py-2">Post</th>
                <th>Category</th>
                <th>Status</th>
                <th>Date</th>
                <th className="pr-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post, index) => (
                <tr key={post.id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="rounded-l-lg px-3 py-2.5">
                    <span className="mr-2 text-xl">{post.icon}</span>
                    <span className="font-semibold">{post.title}</span>
                    <span className="block font-mono text-xs text-slate-500">/blog/{post.slug}</span>
                  </td>
                  <td>{post.category}</td>
                  <td>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${POST_STATUS[post.status].tone}`} title={POST_STATUS[post.status].hint}>
                      {POST_STATUS[post.status].label}
                    </span>
                  </td>
                  <td className="whitespace-nowrap">{post.published_on}</td>
                  <td className="rounded-r-lg pr-3">
                    <div className="flex justify-end gap-1.5">
                      <button type="button" disabled={index === 0} onClick={() => move(index, -1)} className={`${smallButton} bg-white text-slate-700`} aria-label={`Move ${post.title} up`}>↑</button>
                      <button type="button" disabled={index === posts.length - 1} onClick={() => move(index, 1)} className={`${smallButton} bg-white text-slate-700`} aria-label={`Move ${post.title} down`}>↓</button>
                      <Link to={`/admin/blog/${post.id}`} className={`${smallButton} bg-amber-50 text-amber-600`}>Edit</Link>
                      {post.status !== 'draft' && (
                        <a href={`/blog/${post.slug}`} target="_blank" rel="noreferrer" className={`${smallButton} bg-indigo-50 text-indigo-600`}>View</a>
                      )}
                      <button type="button" onClick={() => remove(post)} className={`${smallButton} bg-red-50 text-red-600`}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
