import { NavLink, Link } from "react-router-dom";

const navigation = [
  { to: "/compare", label: "나의 기업 비교" },
  { to: "/comparison-status", label: "비교 현황" },
  { to: "/investment-status", label: "투자 현황" },
  { to: "/companies", label: "스타트업 목록" },
];

function Header() {
  return (
    <header className="h-[60px] border-b border-white/10 bg-[#111111] text-white">
      <div className="mx-auto flex h-full max-w-[1200px] items-center gap-x-14 px-5 sm:px-0">
        <Link to="/" className="shrink-0 leading-[0.9]" aria-label="View My Startup 홈">
          <span className="block font-serif text-lg">view</span>
          <span className="block text-lg font-semibold tracking-tight">my startup</span>
        </Link>
        <nav aria-label="주요 메뉴" className="flex min-w-0 items-center gap-x-8 overflow-x-auto">
          {navigation.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `whitespace-nowrap text-sm transition-colors hover:text-white ${isActive ? "font-semibold text-white" : "text-zinc-400"}`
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
