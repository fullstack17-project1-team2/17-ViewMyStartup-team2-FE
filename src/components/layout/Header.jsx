import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, X } from "lucide-react";

// 1. Header 메뉴 정보
const navigation = [
  { to: "/companies", label: "스타트업 목록" },
  { to: "/compare", label: "나의 기업 비교" },
  { to: "/comparison-status", label: "비교 현황" },
  { to: "/investment-status", label: "투자 현황" },
  { to: "/posts", label: "자유게시판" },
];

function Header() {
  // 2. 모바일 메뉴 열림 및 닫힘 상태
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // 3. 모바일 메뉴 상태 전환
  const toggleMenu = () => {
    setIsMenuOpen((prev) => !prev);
  };

  // 4. 모바일 메뉴 닫기
  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  return (
    <header
      className="shrink-0 border-b border-border bg-background"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          closeMenu();
        }
      }}
    >
      {/* 5. 공통 Header 콘텐츠 영역 */}
      <div className="vms-container flex h-(--header-height) items-center justify-between md:justify-start md:gap-8 lg:gap-14">
        {/* 6. View My Startup 로고 */}
        <Link
          to="/"
          onClick={closeMenu}
          aria-label="View My Startup 홈"
          className="shrink-0 text-foreground"
        >
          <span className="block font-serif text-lg leading-none tracking-tight">
            view
          </span>

          <span className="block text-lg font-semibold leading-none tracking-tight">
            my startup
          </span>
        </Link>

        {/* 7. Desktop · Tablet 메뉴 */}
        <nav
          aria-label="주요 메뉴"
          className="hidden min-w-0 items-center gap-5 md:flex lg:gap-8"
        >
          {navigation.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={closeMenu}
              className={({ isActive }) =>
                `whitespace-nowrap text-center text-[10px] transition-colors hover:text-white min-[376px]:text-left min-[376px]:text-[clamp(8px,1.9vw,14px)] min-[745px]:text-sm ${isActive ? "font-semibold text-white" : "text-zinc-400"}`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        {/* 8. Mobile 햄버거 메뉴 버튼 */}
        <button
          type="button"
          onClick={toggleMenu}
          aria-label={isMenuOpen ? "메뉴 닫기" : "메뉴 열기"}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-navigation"
          className="flex size-11 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-secondary md:hidden"
        >
          {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* 9. Mobile 메뉴 목록 */}
      <nav
        id="mobile-navigation"
        aria-label="모바일 주요 메뉴"
        hidden={!isMenuOpen}
        className="border-t border-border bg-card md:hidden"
      >
        <div className="vms-container flex flex-col gap-1 py-3">
          {navigation.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={closeMenu}
              className={({ isActive }) =>
                `rounded-lg px-3 py-3 text-sm transition-colors hover:bg-secondary hover:text-foreground ${
                  isActive
                    ? "bg-secondary font-semibold text-foreground"
                    : "text-muted-foreground"
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </div>
      </nav>
    </header>
  );
}

export default Header;
