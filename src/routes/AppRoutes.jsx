import { Routes, Route } from "react-router-dom";

import MainLayout from "../layouts/MainLayout";

import HomePage from "../pages/HomePage";
import CompanyListPage from "../pages/CompanyListPage";
import CompanyDetailPage from "../pages/CompanyDetailPage";
import ComparePage from "../pages/ComparePage";
import ComparisonResultPage from "../pages/CompareResultPage";
import ComparisonStatusPage from "../pages/ComparisonStatusPage";
import InvestmentStatusPage from "../pages/InvestmentStatusPage";
import PostListPage from "../pages/PostListPage";
import PostDetailPage from "../pages/PostDetailPage";
import NotFoundPage from "../pages/NotFoundPage";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        {/* 1. 랜딩페이지 */}
        <Route index element={<HomePage />} />

        {/* 2. 전체 기업 목록 페이지 */}
        <Route path="companies" element={<CompanyListPage />} />

        {/* 3. 기업 상세 페이지 */}
        <Route path="companies/:id" element={<CompanyDetailPage />} />

        {/* 4. 기업 비교 페이지 */}
        <Route path="compare" element={<ComparePage />} />

        {/* 4-1. 나의 기업 비교 결과 페이지 <- NEW!   */}
        <Route path="compare/result" element={<ComparisonResultPage />} />

        {/* 5. 기업 비교 현황 페이지 */}
        <Route path="comparison-status" element={<ComparisonStatusPage />} />

        {/* 6. 기업 투자 현황 페이지 */}
        <Route path="investment-status" element={<InvestmentStatusPage />} />

        {/* 6-1. 자유게시판 목록 페이지 */}
        <Route path="posts" element={<PostListPage />} />
        <Route path="posts/:id" element={<PostDetailPage />} />

        {/* 7. 존재하지 않는 페이지 */}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default AppRoutes;
