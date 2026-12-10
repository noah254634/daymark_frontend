import { useState } from 'react';
import Avatar from '../../../components/ui/Avatar';
import Badge from '../../../components/ui/Badge';
import { formatRelativeTime } from '../../../utils/formatDate';
import CommentForm from './CommentForm';

export default function CommentItem({ comment, articleId, onReplyPosted, isReply = false }) {
  const [showReply, setShowReply] = useState(false);

  const authorName = comment.user
    ? comment.user.name || 'Daymark reader'
    : comment.guestName || 'Anonymous';

  const isStaff = !!comment.user;

  return (
    <div className="flex gap-3">
      <Avatar name={authorName} src={comment.user?.profileImage} size="sm" />

      <div className="flex-1">
        {/* Header */}
        <div className="flex items-center gap-2 flex-wrap mb-1">
          <span className="text-sm font-semibold text-[var(--color-ink)]">{authorName}</span>
          {isStaff && <Badge variant="savanna" className="text-xs">Staff</Badge>}
          <span className="text-xs text-gray-400">
            {formatRelativeTime(comment.createdAt)}
          </span>
          {comment.isEdited && (
            <span className="text-xs text-gray-400 italic">(edited)</span>
          )}
        </div>

        {/* Body */}
        <p className="text-sm text-gray-700 leading-relaxed">{comment.body}</p>

        {/* Reply toggle */}
        {!isReply && (
          <button
            onClick={() => setShowReply((p) => !p)}
            className="mt-1 text-xs text-gray-400 hover:text-[var(--color-savanna)] transition-colors"
          >
            {showReply ? 'Cancel' : 'Reply'}
          </button>
        )}

        {/* Inline reply form */}
        {showReply && !isReply && (
          <div className="mt-3 pl-4 border-l-2 border-gray-100">
            <CommentForm
              articleId={articleId}
              parentCommentId={comment._id}
              onSuccess={(reply) => {
                setShowReply(false);
                onReplyPosted?.(reply);
              }}
              onCancel={() => setShowReply(false)}
            />
          </div>
        )}

        {/* Nested replies */}
        {comment.replies && comment.replies.length > 0 && (
          <div className="mt-4 pl-4 border-l-2 border-gray-100 space-y-4">
            {comment.replies.map((reply) => (
              <CommentItem
                key={reply._id}
                comment={reply}
                articleId={articleId}
                onReplyPosted={onReplyPosted}
                isReply
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
