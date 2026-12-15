
import HeroSection from "../components/home/HeroSection.jsx";
import StatisticsSection from "../components/home/StatisticsSection.jsx";
import TopStartupsSection from "../components/home/TopStartupsSection.jsx";
import NewsSection from "../components/news/NewsSection.jsx";
import HowItWorksSection from "../components/home/HowItWorksSection.jsx";

import { useHome } from "../hooks/useHome.js";

function HomePage() {
  // 1. 랜딩페이지 통합 데이터 조회
  const {
    statistics,
    topStartups,
    loading,
    error,
  } = useHome();

  return (
    <div>
      {/* 01. 메인 Hero 영역 */}
      <HeroSection />

      {/* 기존 콘텐츠 컨테이너 */}
      <div className="vms-container vms-page space-y-10 md:space-y-12">
        {/* 02. 주요 서비스 통계 */}
        <StatisticsSection
          statistics={statistics}
          loading={loading}
          error={error}
        />

        {/* 03. 주목받는 스타트업 TOP 3 */}
        <TopStartupsSection
          topStartups={topStartups}
          loading={loading}
          error={error}
        />

        {/* 04. 스타트업 뉴스 */}
        <NewsSection />

        {/* 05. 서비스 이용 방법 */}
        <HowItWorksSection />
      </div>
    </div>
  );
}

export default HomePage;
