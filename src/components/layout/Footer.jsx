// 공통 Footer 컴포넌트

function Footer() {
  return (
    <footer className="shrink-0 border-t border-border bg-background">
      {/* 1. 공통 Footer 콘텐츠 영역 */}
      <div className="vms-container flex min-h-16 items-center justify-between gap-4 py-3">
        {/* 2. 서비스명 */}
        <span className="text-xs text-muted-foreground md:text-sm">
          @ViewMyStartup
        </span>

        {/* 3. 코드잇 홈페이지 연결 */}
        <a
          href="https://www.codeit.kr/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="코드잇 홈페이지 (새 탭에서 열기)"
          className="shrink-0 transition-opacity hover:opacity-80"
        >
          <img
            src="/images/logos/codeit-logo.png"
            alt="codeit;"
            className="h-6 w-auto object-contain md:h-8"
          />
        </a>
      </div>
    </footer>
  );
}

export default Footer;
