import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { TrendingUp, Flame } from "lucide-react";
import { articleApi } from "../../features/articles/services/articleApi.js";

export const Ticker = () => {
    const [breakingNews, setBreakingNews] = useState([]);

    useEffect(() => {
        const fetchBreaking = async () => {
            try {
                const items = await articleApi.getBreakingNews(4);
                setBreakingNews(items || []);
            } catch {
                // Silently fallback if offline
            }
        };

        fetchBreaking();
    }, []);

    const marketTickers = [
        { label: "USD/KES", val: "129.40", change: "-0.15%" },
        { label: "EUR/USD", val: "1.085", change: "+0.22%" },
        { label: "BRENT CRUDE", val: "$74.10", change: "+0.85%" },
        { label: "GOLD", val: "$2,680", change: "+0.45%" }
    ];

    const renderTickerContent = (isDuplicate = false) => (
        <div className="ticker-segment" aria-hidden={isDuplicate || undefined}>
            {breakingNews.length > 0 ? (
                <Link
                    to={`/article/${breakingNews[0].slug}`}
                    className="hover:text-white transition-colors"
                    tabIndex={isDuplicate ? -1 : undefined}
                >
                    {breakingNews[0].title}
                </Link>
            ) : (
                <span className="text-gray-400">
                    Nairobi Climate Tech Summit announces $1.2B green industrial corridor
                </span>
            )}

            <div className="hidden md:flex items-center gap-4 text-[11px] shrink-0 text-gray-400">
                <span className="inline-flex items-center gap-1 font-medium text-gray-500">
                    <TrendingUp className="w-3 h-3" /> MARKETS:
                </span>
                {marketTickers.map((ticker) => (
                    <div key={ticker.label} className="flex items-center gap-1.5">
                        <span className="text-gray-300">{ticker.label}</span>
                        <span className="text-white font-mono">{ticker.val}</span>
                        <span
                            className={ticker.change.startsWith("+") ? "text-emerald-400" : "text-rose-400"}
                        >
                            {ticker.change}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );

    return (
        <div className="news-ticker text-gray-300 text-xs border-b">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center gap-3">
                <div className="flex items-center gap-2 shrink-0">
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-red-600 text-white font-bold text-[10px] uppercase tracking-wider rounded-xs shrink-0">
                        <Flame className="w-3 h-3 animate-pulse" />
                        Breaking
                    </span>
                </div>

                <div className="ticker-viewport">
                    <div className="ticker-track">
                        {renderTickerContent()}
                        {renderTickerContent(true)}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Ticker;
