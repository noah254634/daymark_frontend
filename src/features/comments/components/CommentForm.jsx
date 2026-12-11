import { useState } from 'react';
import { useAuth } from '../../auth/context/AuthContext';
import { commentApi } from '../services/commentApi';
import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';

/**
 * Post a new comment or reply.
 * @param {string} articleId
 * @param {string|null} parentCommentId - set for replies
 * @param {function} onSuccess - called with new comment object
 * @param {function} onCancel - called when reply form is dismissed
 */
export default function CommentForm({ articleId, parentCommentId = null, onSuccess, onCancel }) {
  const { isAuthenticated, user } = useAuth();

  const [fields, setFields] = useState({
    body: '',
    guestName: '',
    guestEmail: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setFields((p) => ({ ...p, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) setErrors((p) => ({ ...p, [e.target.name]: '' }));
    setServerError('');
    setSubmitted(false);
  };

  const validate = () => {
    const errs = {};
    if (!fields.body.trim() || fields.body.trim().length < 3)
      errs.body = 'Comment must be at least 3 characters.';
    if (!isAuthenticated) {
      if (!fields.guestName.trim()) errs.guestName = 'Name is required.';
      if (!fields.guestEmail.trim()) errs.guestEmail = 'Email is required.';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.guestEmail))
        errs.guestEmail = 'Enter a valid email.';
    }
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    try {
      const payload = {
        article: articleId,
        body: fields.body.trim(),
        ...(parentCommentId && { parentComment: parentCommentId }),
        ...(!isAuthenticated && {
          guestName: fields.guestName.trim(),
          guestEmail: fields.guestEmail.trim(),
        }),
      };
      const result = await commentApi.createComment(payload);
      setFields({ body: '', guestName: '', guestEmail: '' });
      onSuccess?.(result);
      setSubmitted(true);
    } catch (err) {
      setServerError(err?.message || 'Could not post comment. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {!isAuthenticated && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Your name"
            name="guestName"
            value={fields.guestName}
            onChange={handleChange}
            error={errors.guestName}
            placeholder="Your name"
          />
          <Input
            label="Your email"
            name="guestEmail"
            type="email"
            value={fields.guestEmail}
            onChange={handleChange}
            error={errors.guestEmail}
            placeholder="you@example.com"
            helperText="Won't be published."
          />
        </div>
      )}

      {isAuthenticated && (
        <p className="text-sm text-gray-500">
          Commenting as <strong className="text-[var(--color-ink)]">{user?.name || 'you'}</strong>
        </p>
      )}

      <div>
        <label className="text-sm font-medium text-[var(--color-ink)]" htmlFor="comment-body">
          {parentCommentId ? 'Your reply' : 'Leave a comment'}
        </label>
        <textarea
          id="comment-body"
          name="body"
          rows={4}
          value={fields.body}
          onChange={handleChange}
          placeholder="Share your thoughts…"
          className={[
            'mt-1 w-full rounded-xs border px-3 py-2 text-sm text-[var(--color-ink)]',
            'focus:outline-hidden focus:ring-2 focus:ring-[var(--color-savanna)] focus:border-transparent',
            'resize-y transition-colors',
            errors.body ? 'border-red-500' : 'border-gray-300',
          ].join(' ')}
          aria-invalid={!!errors.body}
        />
        {errors.body && (
          <p className="mt-1 text-xs text-red-600" role="alert">{errors.body}</p>
        )}
      </div>

      {serverError && (
        <p className="text-sm text-red-600" role="alert">{serverError}</p>
      )}
      {submitted && (
        <p className="text-sm text-green-700" role="status">
          Comment submitted. It will appear after editorial approval.
        </p>
      )}

      <div className="flex items-center gap-3">
        <Button type="submit" variant="savanna" disabled={loading}>
          {loading ? 'Posting…' : parentCommentId ? 'Post reply' : 'Post comment'}
        </Button>
        {onCancel && (
          <Button type="button" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>

      <p className="text-xs text-gray-400">
        Comments are reviewed before they appear publicly. Please keep the conversation respectful.
      </p>
    </form>
  );
}
