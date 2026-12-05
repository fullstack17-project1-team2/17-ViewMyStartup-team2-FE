import { useState } from "react";

import CompanyListToolbar from "../components/company/CompanyListToolbar";
import CompanyTable from "../components/company/CompanyTable";
import Pagination from "../components/common/Pagination";
import ListState from "../components/common/ListState";

import { DEFAULT_COMPANY_SORT } from "../constants/companySortOptions";

import useCompanies from "../hooks/useCompanies";

const PAGE_SIZE = 10;

function CompanyListPage() {
  // 1. 페이지 상태 관리
  const [searchInput, setSearchInput] = useState("");
  const [keyword, setKeyword] = useState("");
  const [sort, setSort] = useState(DEFAULT_COMPANY_SORT);
  const [page, setPage] = useState(1);

  // 2. 정렬 조건 분리
  const [sortBy, order] = sort.split(":");

  // 3. 실제 기업 목록 API 조회
  const { companies, totalCount, loading, error, retry } = useCompanies({
    page,
    pageSize: PAGE_SIZE,
    keyword,
    sortBy,
    order,
  });

  // 4. 검색 실행
  const handleSearch = () => {
    const nextKeyword = searchInput.trim();

    setKeyword(nextKeyword);
    setPage(1);
  };

  // 5. 검색어 초기화
  const handleClearSearch = () => {
    setSearchInput("");
    setKeyword("");
    setPage(1);
  };

  // 6. 정렬 기준 변경
  const handleSortChange = (value) => {
    setSort(value);
    setPage(1);
  };

  // 7. 잘못된 API 요청 여부
  const isInvalid = error?.response?.status === 400;

  return (
    <section className="vms-container vms-page">
      {/* 8. 제목, 검색 및 정렬 */}
      <CompanyListToolbar
        searchInput={searchInput}
        onSearchInputChange={setSearchInput}
        onSearch={handleSearch}
        onClearSearch={handleClearSearch}
        sort={sort}
        onSortChange={handleSortChange}
      />

      {/* 9. 기업 목록 상태별 화면 */}
      {loading ? (
        <ListState type="loading" rows={PAGE_SIZE} />
      ) : error ? (
        <ListState type={isInvalid ? "invalid" : "error"} onRetry={retry} />
      ) : companies.length === 0 ? (
        <ListState type="empty" />
      ) : (
        <CompanyTable companies={companies} page={page} pageSize={PAGE_SIZE} />
      )}

      {/* 10. 페이지네이션 */}
      {!loading && !error && (
        <Pagination
          page={page}
          pageSize={PAGE_SIZE}
          totalCount={totalCount}
          onPageChange={setPage}
        />
      )}
    </section>
  );
}

export default CompanyListPage;
