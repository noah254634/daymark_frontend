import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { Search, X } from "lucide-react";

const NAV_ITEMS = [
    { label: "Top Stories", path: "/" },
    { label: "World", path: "/category/world" },
    { label: "Africa", path: "/category/africa" },
    { label: "Tech & AI", path: "/category/tech" },
    { label: "Markets & Economy", path: "/category/markets" },
    { label: "Climate & Energy", path: "/category/climate" },
    { label: "Opinion", path: "/category/opinion" }
];

export const Navbar = () => {
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const navigate = useNavigate();

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
            setSearchOpen(false);
            setSearchQuery("");
        }
    };

    return (
        <nav className="site-nav sticky top-0 z-40 backdrop-blur-md border-b">
            <div className="site-nav-inner max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-3">
                <div className="site-nav-links flex min-w-0 flex-1 items-center overflow-x-auto py-2">
                    {NAV_ITEMS.map((item) => (
                        <NavLink
                            key={item.label}
                            to={item.path}
                            className={({ isActive }) =>
                                `site-nav-link shrink-0 text-xs font-semibold transition-colors ${
                                    isActive ? "is-active" : ""
                                }`
                            }
                        >
                            {item.label}
                        </NavLink>
                    ))}
                </div>

                <div className="site-search shrink-0">
                    {searchOpen ? (
                        <form onSubmit={handleSearch} className="flex items-center gap-2">
                            <input
                                type="search"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search stories"
                                aria-label="Search stories"
                                autoFocus
                                className="w-32 sm:w-48 px-2 py-1.5 text-xs border border-gray-300 rounded-sm focus:outline-hidden focus:border-[#d96b27]"
                            />
                            <button
                                type="submit"
                                className="text-xs font-semibold text-[#d96b27]"
                            >
                                Search
                            </button>
                            <button
                                type="button"
                                aria-label="Close search"
                                onClick={() => setSearchOpen(false)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </form>
                    ) : (
                        <button
                            type="button"
                            aria-label="Search stories"
                            onClick={() => setSearchOpen(true)}
                            className="inline-flex items-center gap-1.5 text-xs text-[#111827]/70 hover:text-[#111827] transition-colors"
                        >
                            <Search className="w-4 h-4" />
                            <span className="hidden sm:inline">Search</span>
                        </button>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
