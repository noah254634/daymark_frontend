import { Link } from "react-router-dom";
import { Clock } from "lucide-react";
import Badge from "../../../components/ui/Badge.jsx";
import { formatRelativeTime } from "../../../utils/formatDate.js";

export const ArticleCard = ({ article, layout = "vertical", showImage = true, rank = null }) => {
    if (!article) return null;

    const { title, slug, excerpt, byline, category, featuredImage, publishedAt, readingTimeMinutes, isBreaking } = article;

    if (layout === "horizontal") {
        return (
            <article className="story-card flex gap-4 group">
                {rank !== null && (
                    <div className="text-4xl font-serif font-black text-[#111827]/10 leading-none w-8 shrink-0 pt-1">
                        {rank}
                    </div>
                )}

                {showImage && featuredImage?.publicUrl && (
                    <Link to={`/article/${slug}`} className="shrink-0">
                        <div className="w-24 h-20 overflow-hidden bg-gray-100">
                            <img
                                src={featuredImage.publicUrl}
                                alt={featuredImage.altText || title}
                                loading="lazy"
                                decoding="async"
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                        </div>
                    </Link>
                )}

                <div className="flex flex-col justify-center min-w-0 space-y-1">
                    {category?.name && (
                        <span className="text-[10px] font-bold uppercase tracking-widest text-[#d96b27]">
                            {category.name}
                        </span>
                    )}
                    <Link to={`/article/${slug}`}>
                        <h3 className="text-sm font-serif font-bold text-[#111827] leading-snug line-clamp-2 group-hover:text-[#d96b27] transition-colors">
                            {title}
                        </h3>
                    </Link>
                    <div className="flex items-center gap-2 text-[11px] text-gray-500">
                        {byline && (
                            <span className="font-semibold text-[#111827]/70">{byline}</span>
                        )}
                        <span className="text-gray-300">·</span>
                        <span>{formatRelativeTime(publishedAt)}</span>
                        {readingTimeMinutes > 0 && (
                            <>
                                <span className="text-gray-300">·</span>
                                <span className="inline-flex items-center gap-0.5">
                                    <Clock className="w-3 h-3" /> {readingTimeMinutes}m
                                </span>
                            </>
                        )}
                    </div>
                </div>
            </article>
        );
    }

    return (
        <article className="story-card group flex flex-col">
            {showImage && (
                <Link to={`/article/${slug}`} className="story-image block overflow-hidden aspect-[16/10] mb-3 relative">
                    {featuredImage?.publicUrl ? (
                        <img
                            src={featuredImage.publicUrl}
                            alt={featuredImage.altText || title}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                    ) : (
                        <div className="w-full h-full bg-gradient-to-br from-[#111827] to-[#1e293b]" />
                    )}
                    {isBreaking && (
                        <div className="absolute top-2 left-2">
                            <Badge variant="breaking">Breaking</Badge>
                        </div>
                    )}
                </Link>
            )}

            <div className="flex-1 flex flex-col space-y-2">
                {category?.name && (
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#d96b27]">
                        {category.name}
                    </span>
                )}

                <Link to={`/article/${slug}`}>
                    <h3 className="story-title font-serif font-bold text-[#111827] line-clamp-3 group-hover:text-[#d96b27] transition-colors">
                        {title}
                    </h3>
                </Link>

                {excerpt && (
                    <p className="story-excerpt text-xs line-clamp-2">{excerpt}</p>
                )}

                <div className="story-meta pt-2 mt-auto flex items-center gap-2 text-[11px]">
                    {byline && (
                        <span className="font-semibold text-[#111827]/80">
                            {byline}
                        </span>
                    )}
                    <span className="text-gray-300">·</span>
                    <span>{formatRelativeTime(publishedAt)}</span>
                    {readingTimeMinutes > 0 && (
                        <>
                            <span className="text-gray-300">·</span>
                            <span className="inline-flex items-center gap-0.5">
                                <Clock className="w-3 h-3" /> {readingTimeMinutes}m
                            </span>
                        </>
                    )}
                </div>
            </div>
        </article>
    );
};

export default ArticleCard;
