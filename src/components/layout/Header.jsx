import { NavLink, Link } from "react-router-dom";

const navigation = [
  { to: "/compare", label: "나의 기업 비교" },
  { to: "/comparison-status", label: "비교 현황" },
  { to: "/investment-status", label: "투자 현황" },
  { to: "/companies", label: "스타트업 목록" },
];

function Header() {
  return (
    <header className="h-[56px] border-b border-white/10 bg-[#111111] text-white min-[745px]:h-[60px]">
      <div className="mx-auto flex h-full max-w-[1200px] items-center gap-2 px-4 min-[376px]:gap-x-4 min-[376px]:px-[22px] min-[745px]:gap-x-14 min-[745px]:px-0">
        <Link to="/" className="shrink-0 leading-[0.9]" aria-label="View My Startup 홈">
          <span className="block font-serif text-lg">view</span>
          <span className="block text-lg font-semibold tracking-tight">my startup</span>
        </Link>
        <nav aria-label="주요 메뉴" className="ml-1 grid min-w-0 flex-1 grid-cols-4 items-center gap-x-1 overflow-x-auto min-[376px]:ml-0 min-[376px]:flex min-[376px]:w-auto min-[376px]:flex-none min-[376px]:gap-x-[clamp(8px,2.4vw,24px)] min-[745px]:gap-x-8">
          {navigation.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `whitespace-nowrap text-center text-[10px] transition-colors hover:text-white min-[376px]:text-left min-[376px]:text-[clamp(8px,1.9vw,14px)] min-[745px]:text-sm ${isActive ? "font-semibold text-white" : "text-zinc-400"}`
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
