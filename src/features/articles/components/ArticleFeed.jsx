import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { articleApi } from "../services/articleApi.js";
import HeroStory from "../components/HeroStory.jsx";
import ArticleCard from "../components/ArticleCard.jsx";
import TrendingRadar from "../components/TrendingRadar.jsx";

const toArticleList = (response) =>
    Array.isArray(response) ? response : response?.articles ?? [];

export const ArticleFeed = () => {
    const [featured, setFeatured] = useState([]);
    const [trending, setTrending] = useState([]);
    const [latest, setLatest] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let isCurrent = true;

        const fetchFeed = async () => {
            try {
                const [featuredRes, latestRes, trendingRes] = await Promise.all([
                    articleApi.getFeaturedArticles(6),
                    articleApi.getArticles({ limit: 12 }),
                    articleApi.getArticles({ limit: 5, sortBy: "viewCount", order: "desc" })
                ]);

                if (!isCurrent) return;
                setFeatured(toArticleList(featuredRes));
                setLatest(toArticleList(latestRes));
                setTrending(toArticleList(trendingRes));
            } catch (err) {
                if (isCurrent) {
                    setError(err?.message || "We couldn't load the latest stories.");
                }
            } finally {
                if (isCurrent) setLoading(false);
            }
        };

        fetchFeed();
        return () => {
            isCurrent = false;
        };
    }, []);

    const leadStory = featured[0] || latest[0];
    const latestStories = latest
        .filter((article) => article._id !== leadStory?._id)
        .slice(0, 8);
    const today = new Date().toLocaleDateString("en", {
        weekday: "long",
        month: "long",
        day: "numeric"
    });

    return (
        <div className="home-feed max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <section className="hub-intro" aria-labelledby="hub-title">
                <div>
                    <p className="hub-kicker">The Daymark briefing</p>
                    <h1 id="hub-title">See the whole story.</h1>
                    <p className="hub-intro-copy">
                        Independent reporting from Africa and around the world, with the context that matters.
                    </p>
                </div>
                <div className="hub-date" aria-label={`Today's edition: ${today}`}>
                    <span>Today&apos;s edition</span>
                    <time dateTime={new Date().toISOString().slice(0, 10)}>{today}</time>
                </div>
            </section>

            {error && (
                <p className="hub-error" role="status">
                    {error}
                </p>
            )}

            <div className="hub-content-grid">
                <section className="hub-lead" aria-labelledby="focus-title" aria-busy={loading}>
                    <div className="hub-section-heading">
                        <div>
                            <p className="hub-kicker">Selected by Daymark</p>
                            <h2 id="focus-title">In focus</h2>
                        </div>
                    </div>

                    {loading ? (
                        <div className="space-y-4" aria-hidden="true">
                            <div className="aspect-[16/10] animate-pulse rounded-lg bg-[#e8e4da]" />
                            <div className="h-7 w-4/5 animate-pulse rounded bg-[#e8e4da]" />
                            <div className="h-4 w-2/3 animate-pulse rounded bg-[#e8e4da]" />
                        </div>
                    ) : leadStory ? (
                        <HeroStory article={leadStory} />
                    ) : (
                        <p className="hub-empty">No stories are available right now. Please check back soon.</p>
                    )}
                </section>

                <aside className="hub-aside" aria-label="More ways to explore">
                    <TrendingRadar articles={trending} />
                    <div className="hub-discover-card">
                        <p className="hub-kicker">Go deeper</p>
                        <h2>More than headlines.</h2>
                        <p>Explore the people, ideas and events shaping Africa and the wider world.</p>
                        <Link to="/category/africa">
                            Explore Africa <ArrowRight size={16} aria-hidden="true" />
                        </Link>
                    </div>
                </aside>
            </div>

            <section className="hub-latest" aria-labelledby="latest-title" aria-busy={loading}>
                <div className="hub-section-heading">
                    <div>
                        <p className="hub-kicker">Fresh from our newsroom</p>
                        <h2 id="latest-title">Latest stories</h2>
                    </div>
                    <Link to="/search" className="hub-view-all">
                        Explore all <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                </div>

                {loading ? (
                    <div className="hub-story-grid" aria-hidden="true">
                        {[...Array(4)].map((_, index) => (
                            <div key={index} className="space-y-3">
                                <div className="aspect-[16/10] animate-pulse rounded-lg bg-[#e8e4da]" />
                                <div className="h-5 w-4/5 animate-pulse rounded bg-[#e8e4da]" />
                                <div className="h-4 w-2/3 animate-pulse rounded bg-[#e8e4da]" />
                            </div>
                        ))}
                    </div>
                ) : latestStories.length > 0 ? (
                    <div className="hub-story-grid">
                        {latestStories.map((article) => (
                            <ArticleCard key={article._id} article={article} layout="vertical" />
                        ))}
                    </div>
                ) : (
                    !error && (
                        <p className="hub-empty">
                            {leadStory
                                ? "You're all caught up. Check back soon for more."
                                : "New stories will appear here as they are published."}
                        </p>
                    )
                )}
            </section>
        </div>
    );
};

export default ArticleFeed;
