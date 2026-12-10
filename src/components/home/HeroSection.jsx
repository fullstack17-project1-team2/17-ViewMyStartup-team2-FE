import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";

function HeroSection() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="mx-auto grid w-[95%] items-center gap-5 md:grid-cols-2 md:gap-6 "
    >
      {/* 1. 메인 문구 및 이동 버튼 */}
      <div>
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

      {/* 2. Hero 대표 이미지 */}
      <div className="flex items-center justify-center md:justify-start">
        <img
          src="/images/home/hero.png"
          alt="스타트업의 성장과 기업 비교 및 가상 투자를 표현한 예시 그래픽"
          className="w-full max-w-121.5 object-contain"
          fetchPriority="high"
        />
      </div>
    </section>
  );
}

export default HeroSection;