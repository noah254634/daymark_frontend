import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import { formatLocalDateTime } from "../../utils/formatDate.js";

export const Masthead = () => {
    const now = new Date();
    const today = now.toLocaleDateString("en-US", {
        weekday: "long",
        month: "short",
        day: "numeric",
        year: "numeric"
    });

    return (
        <header className="site-masthead border-b">
            <div className="masthead-topline max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <Link to="/" className="masthead-brand group" aria-label="Daymark home">
                    <Compass className="masthead-mark" aria-hidden="true" />
                    <span className="masthead-wordmark">DAYMARK</span>
                    <span className="masthead-tagline">News with perspective</span>
                </Link>
                <div className="masthead-edition">
                    <span className="masthead-edition-label">Global edition</span>
                    <time dateTime={formatLocalDateTime(now)}>{today}</time>
                </div>
            </div>
        </header>
    );
};

export default Masthead;
