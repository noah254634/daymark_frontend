import { TrendingUp } from "lucide-react";
import ArticleCard from "./ArticleCard.jsx";

export const TrendingRadar = ({ articles = [] }) => {
    if (!articles.length) return null;

    return (
        <div className="radar-panel border p-5">
            {/* Header */}
            <div className="radar-heading flex items-center gap-2 pb-4 mb-4 border-b">
                <div className="w-1 h-5 bg-[#d96b27]" />
                <TrendingUp className="w-4 h-4 text-[#d96b27]" />
                <h2 className="text-xs font-black uppercase tracking-widest text-[#111827]">
                    Most read
                </h2>
            </div>

            {/* Ranked Articles */}
            <div className="space-y-5">
                {articles.slice(0, 5).map((article, index) => (
                    <div className="radar-story" key={article._id}>
                        <ArticleCard
                            article={article}
                            layout="horizontal"
                            showImage={false}
                            rank={index + 1}
                        />
                        {index < Math.min(articles.length, 5) - 1 && (
                            <div className="mt-5 border-b border-[#111827]/5" />
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default TrendingRadar;
