import { Fragment, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Flame } from "lucide-react";
import { articleApi } from "../../features/articles/services/articleApi.js";

export const Ticker = () => {
    const [breakingNews, setBreakingNews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [hasError, setHasError] = useState(false);

    useEffect(() => {
        let isCurrent = true;
        articleApi.getBreakingNews(4)
            .then((items) => {
                if (isCurrent) setBreakingNews(items || []);
            })
            .catch((error) => {
                console.error("Could not load breaking news.", error);
                if (isCurrent) setHasError(true);
            })
            .finally(() => {
                if (isCurrent) setLoading(false);
            });

        return () => {
            isCurrent = false;
        };
    }, []);

    const tickerItems = breakingNews.length > 0
        ? breakingNews
        : [{
            title: loading
                ? "Loading breaking news..."
                : hasError
                    ? "Breaking news is temporarily unavailable."
                    : "No breaking stories right now."
        }];

    const renderTickerContent = (isDuplicate = false) => (
        <div className="ticker-segment" aria-hidden={isDuplicate || undefined}>
            {tickerItems.map((item, index) => (
                <Fragment key={item._id || `status-${index}`}>
                    {item.slug ? (
                        <Link
                            to={`/article/${item.slug}`}
                            className="hover:text-white transition-colors"
                            tabIndex={isDuplicate ? -1 : undefined}
                        >
                            {item.title}
                        </Link>
                    ) : (
                        <span className="text-gray-400" role={isDuplicate ? undefined : "status"}>
                            {item.title}
                        </span>
                    )}
                    {index < tickerItems.length - 1 && <span aria-hidden="true">·</span>}
                </Fragment>
            ))}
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
                    <div className={`ticker-track${breakingNews.length > 1 ? "" : " ticker-track-static"}`}>
                        {renderTickerContent()}
                        {breakingNews.length > 1 && renderTickerContent(true)}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Ticker;
