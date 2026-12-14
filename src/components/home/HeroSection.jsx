
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";

function HeroSection() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="hero"
    >
      {/* 1. Hero 대표 이미지 */}
      <img
        src="/images/home/landingPage_img.webp"
        alt=""
        width={1536}
        height={864}
        fetchPriority="high"
      />

      {/* 2. 메인 문구 및 이동 버튼 */}
      <div className="hero-content">
        <h1
          id="hero-heading"
          className="home-hero-title text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl"
        >
          <span className="text-primary">스타트업</span>의 가능성을
          <br />
          발견하세요.
        </h1>

        <Link
          to="/companies"
          className="mt-7 inline-flex items-center gap-2 rounded-full bg-primary px-8 py-4 text-2xl font-bold text-white transition-colors hover:bg-primary-hover"
        >
          기업 둘러보기
          <ChevronRight size={30} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

export default HeroSection;
