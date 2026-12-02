import { NavLink, Link } from "react-router-dom";

const navigation = [
  { to: "/companies", label: "스타트업 목록" },
  { to: "/compare", label: "기업 비교" },
  { to: "/comparison-status", label: "비교 현황" },
  { to: "/investment-status", label: "투자 현황" },
];

function Header() {
  return (
    <header className="border-b border-white/10 bg-[#0b0b0d] text-white">
      <div className="mx-auto flex min-h-18 max-w-7xl flex-wrap items-center gap-x-12 gap-y-3 px-5 py-4 sm:px-8">
        <Link to="/" className="shrink-0 leading-[0.9]" aria-label="View My Startup 홈">
          <span className="block font-serif text-lg">view</span>
          <span className="block text-lg font-semibold tracking-tight">my startup</span>
        </Link>
        <nav aria-label="주요 메뉴" className="flex flex-wrap items-center gap-x-7 gap-y-2">
          {navigation.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `text-sm transition-colors hover:text-white ${isActive ? "text-white" : "text-zinc-400"}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}

export default Header;
