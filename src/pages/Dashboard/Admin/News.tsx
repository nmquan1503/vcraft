import { useCallback, useEffect, useState } from 'react';
import { newsApi } from '@/api';
import type { News, NewsType } from '@/types';

import AdminNav from './sections/AdminNav';
import Footer from '@/components/layout/Footer';

const TYPE_LABEL: Record<NewsType, string> = {
  PRICE: 'Giá nguyên liệu',
  SCHEDULE: 'Lịch lò / Điện',
  POLICY: 'Chính sách BQL',
};

const inputCls =
  'w-full bg-transparent border-b border-[#1f1b18]/20 py-2 text-sm placeholder:text-[#1f1b18]/30 focus:outline-none focus:border-[#b45f3c] transition-colors';
const labelCls =
  'block text-[10px] uppercase tracking-[0.25em] text-[#1f1b18]/50 mb-2';

export default function AdminNews() {
  const [items, setItems] = useState<News[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [type, setType] = useState<NewsType>('POLICY');
  const [content, setContent] = useState('');

  const loadNews = useCallback(async () => {
    setLoading(true);
    try {
      const res = await newsApi.list({ page: 1, limit: 50 });
      setItems(res.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNews();
  }, [loadNews]);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setType('POLICY');
    setContent('');
  };

  const handleEdit = (item: News) => {
    setEditingId(item.id);
    setTitle(item.title);
    setType(item.type);
    setContent(item.content);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!title.trim() || !content.trim()) {
      setError('Vui lòng nhập đầy đủ tiêu đề và nội dung.');
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        const updated = await newsApi.update(editingId, {
          title: title.trim(),
          type,
          content: content.trim(),
        });
        setItems((prev) => prev.map((n) => (n.id === editingId ? updated : n)));
      } else {
        const created = await newsApi.create({
          title: title.trim(),
          type,
          content: content.trim(),
        });
        setItems((prev) => [created, ...prev]);
      }
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không lưu được bài viết.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setError(null);
    try {
      await newsApi.delete(id);
      setItems((prev) => prev.filter((n) => n.id !== id));
      if (editingId === id) resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không xóa được bài viết.');
    }
  };

  return (
    <main className="bg-[#f6f1ea] text-[#1f1b18] min-h-screen">
      <section className="max-w-6xl mx-auto px-6 pt-24 md:pt-32 pb-8">
        <p className="text-[11px] uppercase tracking-[0.3em] text-[#b45f3c] mb-4">
          Ban quản lý làng nghề
        </p>
        <h1 className="font-serif text-[clamp(2.2rem,4.5vw,3.5rem)] leading-[0.95] tracking-tight">
          Quản lý <em className="italic text-[#b45f3c]">tin tức</em>.
        </h1>
      </section>

      <AdminNav />

      <section className="max-w-6xl mx-auto px-6 py-12 pb-24 grid gap-12 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 border border-[#1f1b18]/15 p-6 self-start space-y-5"
        >
          <p className="font-serif text-2xl">
            {editingId ? 'Chỉnh sửa bản tin' : 'Đăng bản tin mới'}
          </p>

          {error && (
            <p className="text-xs text-red-700 bg-red-600/5 border border-red-600/20 px-3 py-2">
              {error}
            </p>
          )}

          <div>
            <label className={labelCls}>Tiêu đề *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ví dụ: Lịch bảo trì lưới điện Thôn Giang Cao"
              className={inputCls}
              disabled={saving}
            />
          </div>

          <div>
            <label className={labelCls}>Phân loại</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as NewsType)}
              className={`${inputCls} cursor-pointer`}
              disabled={saving}
            >
              <option value="POLICY">{TYPE_LABEL.POLICY}</option>
              <option value="PRICE">{TYPE_LABEL.PRICE}</option>
              <option value="SCHEDULE">{TYPE_LABEL.SCHEDULE}</option>
            </select>
          </div>

          <div>
            <label className={labelCls}>Nội dung *</label>
            <textarea
              rows={5}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Nội dung thông báo gửi tới cộng đồng làng nghề…"
              className={inputCls}
              disabled={saving}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="bg-[#1f1b18] text-[#f6f1ea] rounded-full px-6 py-2.5 text-[10px] uppercase tracking-widest hover:bg-[#b45f3c] disabled:opacity-50 transition-colors"
            >
              {saving ? 'Đang lưu…' : editingId ? 'Cập nhật' : 'Đăng tin'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="border border-[#1f1b18]/20 rounded-full px-5 py-2.5 text-[10px] uppercase tracking-widest hover:border-[#1f1b18]"
              >
                Huỷ sửa
              </button>
            )}
          </div>
        </form>

        <div className="lg:col-span-7 space-y-4">
          <p className="text-[10px] uppercase tracking-[0.25em] text-[#1f1b18]/45">
            Danh sách bản tin ({items.length})
          </p>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-28 border border-[#1f1b18]/10 bg-[#1f1b18]/[0.03] animate-pulse"
                />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="border border-[#1f1b18]/10 p-10 text-center text-sm text-[#1f1b18]/50">
              Chưa có bản tin nào.
            </div>
          ) : (
            items.map((item) => (
              <article
                key={item.id}
                className="border border-[#1f1b18]/10 p-5 flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="text-[10px] uppercase tracking-widest text-[#b45f3c]">
                      {TYPE_LABEL[item.type] ?? item.type}
                    </span>
                    <h3 className="font-serif text-xl mt-1">{item.title}</h3>
                  </div>
                  <span className="text-[10px] text-[#1f1b18]/40 shrink-0">
                    {new Date(item.publishedAt).toLocaleDateString('vi-VN')}
                  </span>
                </div>

                <p className="text-sm text-[#1f1b18]/65 line-clamp-3 leading-relaxed">
                  {item.content}
                </p>

                <div className="flex gap-4 pt-1 text-[10px] uppercase tracking-widest">
                  <button
                    type="button"
                    onClick={() => handleEdit(item)}
                    className="text-[#1f1b18]/70 hover:text-[#b45f3c]"
                  >
                    Sửa
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="text-red-700 hover:underline"
                  >
                    Xoá
                  </button>
                </div>
              </article>
            ))
          )}
        </div>
      </section>

      <Footer />
    </main>
  );
}
