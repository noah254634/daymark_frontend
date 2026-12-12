import { useState } from "react";
import { Link } from "react-router-dom";
import { newsletterApi } from "../../features/newsletter/services/newsletterApi.js";
import Button from "../ui/Button.jsx";

export const Footer = () => {
    const [email, setEmail] = useState("");
    const [status, setStatus] = useState(null);

    const handleSubscribe = async (e) => {
        e.preventDefault();
        if (!email) return;

        try {
            await newsletterApi.subscribe(email, "FOOTER");
            setStatus("Interest recorded. Email delivery is not active yet.");
            setEmail("");
        } catch (err) {
            setStatus(err.message || "Subscription failed. Please try again.");
        }
    };

    return (
        <footer className="site-footer text-gray-300 mt-20 border-t-4">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12 pb-12 footer-rule border-b">
                    {/* Brand & Mission */}
                    <div className="md:col-span-2 space-y-4">
                        <h2 className="text-3xl font-serif font-black text-white tracking-tight">
                            DAYMARK
                        </h2>
                        <p className="text-sm text-gray-400 max-w-md leading-relaxed">
                            Independent, high-gravity global reporting and analysis. Connecting African innovations,
                            emerging market economies, and world geopolitics with journalistic depth.
                        </p>
                        <div className="text-xs text-[#d96b27] font-semibold tracking-wider uppercase">
                            Bureaus: Nairobi · London · New York · Johannesburg
                        </div>
                    </div>

                    {/* Navigation Columns */}
                    <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-3">
                            Sections
                        </h3>
                        <ul className="space-y-2 text-xs text-gray-400">
                            <li><Link to="/category/world" className="hover:text-white transition-colors">World Politics</Link></li>
                            <li><Link to="/category/africa" className="hover:text-white transition-colors">Africa & Tech</Link></li>
                            <li><Link to="/category/markets" className="hover:text-white transition-colors">Markets & Trade</Link></li>
                            <li><Link to="/category/climate" className="hover:text-white transition-colors">Climate & Energy</Link></li>
                            <li><Link to="/category/opinion" className="hover:text-white transition-colors">Opinion & Essays</Link></li>
                        </ul>
                    </div>

                    {/* Daily Briefing Newsletter Signup */}
                    <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-3">
                            The Daymark Dispatch
                        </h3>
                        <p className="text-xs text-gray-400 mb-3">
                            Register your interest in Daymark email updates. Delivery is not active yet, so no email will be sent.
                        </p>
                        <form onSubmit={handleSubscribe} className="space-y-2">
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="name@domain.com"
                                required
                                className="w-full px-3 py-2 text-xs bg-white/5 border border-white/20 rounded-xs text-white placeholder-gray-500 focus:outline-hidden focus:border-[#d96b27]"
                            />
                            <Button variant="savanna" size="sm" type="submit" className="w-full">
                                Register interest
                            </Button>
                            {status && <p className="text-[11px] text-[#d96b27] mt-1" role="status">{status}</p>}
                        </form>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="footer-rule pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500 gap-4">
                    <p>© {new Date().getFullYear()} Daymark News Media Ltd. All rights reserved.</p>
                    <div className="flex flex-wrap items-center justify-center gap-4">
                        <Link to="/about" className="hover:text-white transition-colors">About</Link>
                        <Link to="/editorial-policy" className="hover:text-white transition-colors">Editorial Standards</Link>
                        <Link to="/contact" className="hover:text-white transition-colors">Contact</Link>
                        <a href="/rss.xml" className="hover:text-white transition-colors">RSS Feed</a>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
