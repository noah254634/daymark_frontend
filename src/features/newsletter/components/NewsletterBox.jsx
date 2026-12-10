import { useState } from 'react';
import { subscribeToNewsletter } from '../services/newsletterApi';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import { Mail, CheckCircle } from 'lucide-react';

/** Mid-article or standalone newsletter subscription box */
export default function NewsletterBox({ variant = 'inline' }) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState('idle'); // idle | loading | success | error

  const validate = () => {
    if (!email.trim()) return 'Email is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Enter a valid email address.';
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validate();
    if (err) { setError(err); return; }

    setStatus('loading');
    try {
      await subscribeToNewsletter({ email: email.trim(), source: 'article_inline' });
      setStatus('success');
    } catch (err) {
      setError(err?.response?.data?.message || 'Could not subscribe. Try again.');
      setStatus('error');
    }
  };

  if (status === 'success') {
    return (
      <div className={containerClass(variant)}>
        <div className="flex flex-col items-center text-center gap-3 py-2">
          <CheckCircle size={32} className="text-green-500" />
          <div>
            <p className="font-serif text-lg font-semibold text-[var(--color-ink)]">
              You&apos;re subscribed!
            </p>
            <p className="text-sm text-gray-500 mt-1">
              Check your inbox to confirm your subscription.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={containerClass(variant)}>
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-[var(--color-savanna)]/10 rounded-xs">
          <Mail size={20} className="text-[var(--color-savanna)]" />
        </div>
        <div>
          <p className="font-serif text-base font-semibold text-[var(--color-ink)]">
            Stay informed. Get Daymark Daily.
          </p>
          <p className="text-xs text-gray-500">
            Africa&apos;s stories, global context — in your inbox every morning.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <Input
            id="newsletter-email"
            type="email"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setError(''); }}
            placeholder="your@email.com"
            error={status === 'error' ? error : errors(error)}
            aria-label="Email address for newsletter"
          />
        </div>
        <Button
          type="submit"
          variant="savanna"
          disabled={status === 'loading'}
          className="shrink-0"
        >
          {status === 'loading' ? 'Subscribing…' : 'Subscribe free'}
        </Button>
      </form>

      {error && status !== 'error' && (
        <p className="mt-1 text-xs text-red-600" role="alert">{error}</p>
      )}
    </div>
  );
}

function containerClass(variant) {
  return variant === 'card'
    ? 'bg-white border border-gray-200 rounded-sm shadow-sm p-6'
    : 'bg-[var(--color-savanna)]/5 border border-[var(--color-savanna)]/20 rounded-xs p-6 my-10';
}

function errors(err) {
  return err || undefined;
}
