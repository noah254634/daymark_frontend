import { Link } from "react-router-dom";
import { Clock, Eye } from "lucide-react";
import Badge from "../../../components/ui/Badge.jsx";
import { formatRelativeTime } from "../../../utils/formatDate.js";

export const HeroStory = ({ article }) => {
    if (!article) return null;

    const { title, slug, excerpt, byline, category, featuredImage, publishedAt, readingTimeMinutes, viewCount, isBreaking } = article;

    return (
        <article className="site-hero group">
            <Link to={`/article/${slug}`}>
                {/* Featured Image */}
                <div className="hero-media relative overflow-hidden aspect-[16/9]">
                    {featuredImage?.publicUrl ? (
                        <img
                            src={featuredImage.publicUrl}
                            alt={featuredImage.altText || title}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                    ) : (
                        <div className="w-full h-full bg-gradient-to-br from-[#111827] to-[#1e293b] flex items-center justify-center">
                            <span className="text-6xl font-serif font-black text-white/10">D</span>
                        </div>
                    )}

                    {isBreaking && (
                        <div className="absolute top-4 left-4">
                            <Badge variant="breaking">Breaking</Badge>
                        </div>
                    )}

                    {category?.name && (
                        <div className="absolute bottom-4 left-4">
                            <Badge variant="savanna">{category.name}</Badge>
                        </div>
                    )}
                </div>

                {/* Content */}
                <div className="hero-content space-y-3">
                    <h2 className="hero-title font-serif text-[#111827] group-hover:text-[#d96b27] transition-colors">
                        {title}
                    </h2>

                    <p className="hero-excerpt line-clamp-3">
                        {excerpt}
                    </p>
                </div>
            </Link>

            {/* Meta */}
            <div className="hero-meta mt-4 flex flex-wrap items-center gap-3 text-xs">
                {byline && (
                    <span className="font-semibold text-[#111827]">
                        {byline}
                    </span>
                )}

                <span className="text-gray-300">·</span>
                <span>{formatRelativeTime(publishedAt)}</span>

                {readingTimeMinutes > 0 && (
                    <>
                        <span className="text-gray-300">·</span>
                        <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {readingTimeMinutes} min read
                        </span>
                    </>
                )}

                {viewCount > 0 && (
                    <>
                        <span className="text-gray-300">·</span>
                        <span className="inline-flex items-center gap-1">
                            <Eye className="w-3 h-3" /> {viewCount.toLocaleString()}
                        </span>
                    </>
                )}
            </div>

            {/* Divider Rule */}
            <div className="hero-divider mt-6 border-b" />
        </article>
    );
};

export default HeroStory;
