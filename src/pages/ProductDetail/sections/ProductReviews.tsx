import { useState } from 'react';
import { motion } from 'framer-motion';
import { reviewApi } from '@/api';
import { useAuth } from '@/context/AuthContext';
import type { ReviewListResponse } from '@/types';

interface Props {
  data: ReviewListResponse | null;
  loading: boolean;
  productId?: string;
  onSubmitted?: () => void;
}

const EASE = [0.22, 1, 0.36, 1] as const;

const formatDate = (iso: string) => {
  try {
    return new Date(iso).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
};

function Stars({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'lg' }) {
  const filled = Math.round(rating);
  const textSize = size === 'lg' ? 'text-base md:text-lg' : 'text-sm';
  return (
    <span
      className={`tracking-wider ${textSize}`}
      aria-label={`${filled} trên 5 sao`}
    >
      <span className="text-[#b45f3c]">{'★'.repeat(filled)}</span>
      <span className="text-[#1f1b18]/15">{'★'.repeat(5 - filled)}</span>
    </span>
  );
}

export default function ProductReviews({
  data,
  loading,
  productId,
  onSubmitted,
}: Props) {
  const { isAuthenticated } = useAuth();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const reviews = data?.reviews.data ?? [];
  const avg = data?.avgRating ?? 0;
  const total = data?.reviews.totalElements ?? 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productId) return;
    setMsg(null);
    setSubmitting(true);
    try {
      await reviewApi.createProduct(productId, {
        rating,
        comment: comment.trim() || undefined,
      });
      setComment('');
      setRating(5);
      setMsg({ type: 'ok', text: 'Cảm ơn bạn đã gửi đánh giá!' });
      onSubmitted?.();
    } catch (err) {
      setMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Không gửi được đánh giá.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="max-w-6xl mx-auto px-6 pb-20 md:pb-24">
      <div className="relative pt-16 md:pt-20">
        <div
          className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#1f1b18]/10 to-transparent"
          aria-hidden="true"
        />

        <div className="flex flex-wrap items-end justify-between gap-4 mb-10 md:mb-12">
          <div>
            <p className="text-[11px] uppercase tracking-[0.3em] text-[#b45f3c] mb-3">
              Đánh giá
            </p>
            <h2 className="font-serif text-3xl md:text-4xl leading-tight">
              Khách hàng nói gì.
            </h2>
          </div>

          {!loading && total > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ duration: 0.5, ease: EASE }}
              className="flex items-baseline gap-3"
            >
              <Stars rating={avg} size="lg" />
              <span className="text-sm text-[#1f1b18]/55 tabular-nums">
                {avg.toFixed(1)} · {total} đánh giá
              </span>
            </motion.div>
          )}
        </div>

        {loading ? (
          <div className="space-y-8 animate-pulse" aria-busy="true">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i}>
                <div className="flex items-center justify-between mb-3">
                  <div className="h-3 w-32 bg-[#1f1b18]/10 rounded-sm" />
                  <div className="h-3 w-20 bg-[#1f1b18]/10 rounded-sm" />
                </div>
                <div className="h-3 w-full bg-[#1f1b18]/10 rounded-sm mb-2" />
                <div className="h-3 w-2/3 bg-[#1f1b18]/10 rounded-sm" />
              </div>
            ))}
            <span className="sr-only">Đang tải đánh giá…</span>
          </div>
        ) : reviews.length === 0 ? (
          <div className="text-center py-12 md:py-16">
            <div className="inline-flex items-center justify-center w-14 h-14 md:w-16 md:h-16 rounded-full bg-[#1f1b18]/5 mb-5">
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                className="text-[#1f1b18]/30"
                aria-hidden="true"
              >
                <path
                  d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <p className="font-serif text-xl md:text-2xl text-[#1f1b18]/60">
              Chưa có đánh giá nào
            </p>
            <p className="mt-2 text-sm text-[#1f1b18]/40 max-w-md mx-auto">
              Hãy là người đầu tiên chia sẻ cảm nhận về sản phẩm này.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#1f1b18]/10">
            {reviews.map((r, i) => (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.5, delay: i * 0.06, ease: EASE }}
                className="py-8 first:pt-0"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <Stars rating={r.rating} />
                    <span className="text-[10px] uppercase tracking-widest text-[#1f1b18]/45 inline-flex items-center gap-1">
                      <span
                        className="w-1 h-1 rounded-full bg-green-600"
                        aria-hidden="true"
                      />
                      Đã xác thực
                    </span>
                  </div>
                  <span className="text-[10px] uppercase tracking-widest text-[#1f1b18]/35 tabular-nums">
                    {formatDate(r.createdAt)}
                  </span>
                </div>
                {r.comment && (
                  <p className="text-sm md:text-base text-[#1f1b18]/70 leading-relaxed max-w-3xl">
                    {r.comment}
                  </p>
                )}
              </motion.div>
            ))}
          </div>
        )}

        {isAuthenticated && productId && (
          <form
            onSubmit={handleSubmit}
            className="mt-12 border border-[#1f1b18]/15 p-6 max-w-2xl space-y-4"
          >
            <p className="text-[11px] uppercase tracking-[0.25em] text-[#b45f3c]">
              Viết đánh giá của bạn
            </p>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className={`text-2xl leading-none transition-colors ${
                    star <= rating ? 'text-[#b45f3c]' : 'text-[#1f1b18]/20'
                  }`}
                  aria-label={`${star} sao`}
                >
                  ★
                </button>
              ))}
              <span className="ml-2 text-xs text-[#1f1b18]/50">
                {rating}/5 sao
              </span>
            </div>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Chia sẻ cảm nhận về chất men, đường nét vẽ tay và đóng gói…"
              className="w-full bg-transparent border-b border-[#1f1b18]/20 py-2 text-sm placeholder:text-[#1f1b18]/30 focus:outline-none focus:border-[#b45f3c]"
              disabled={submitting}
            />
            {msg && (
              <p
                className={`text-xs ${
                  msg.type === 'ok' ? 'text-green-800' : 'text-red-700'
                }`}
              >
                {msg.text}
              </p>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="bg-[#1f1b18] text-[#f6f1ea] rounded-full px-6 py-2 text-[10px] uppercase tracking-widest hover:bg-[#b45f3c] disabled:opacity-50 transition-colors"
            >
              {submitting ? 'Đang gửi…' : 'Gửi đánh giá'}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}