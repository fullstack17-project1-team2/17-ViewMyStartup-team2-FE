import { useState } from "react";

import CompanyListToolbar from "../components/company/CompanyListToolbar";
import CompanyTable from "../components/company/CompanyTable";
import Pagination from "../components/common/Pagination";

import { DEFAULT_COMPANY_SORT } from "../constants/companySortOptions";
import { MOCK_COMPANIES } from "../constants/mockCompanies";
import ListState from "../components/common/ListState";

const PAGE_SIZE = 10;

function CompanyListPage() {
  // 1. 페이지 상태 관리
  const [keyword, setKeyword] = useState("");
  const [sort, setSort] = useState(DEFAULT_COMPANY_SORT);
  const [page, setPage] = useState(1);

  // 2. 검색어 변경
  const handleKeywordChange = (value) => {
    setKeyword(value);
    setPage(1);
  };

  // 3. 정렬 기준 변경
  const handleSortChange = (value) => {
    setSort(value);
    setPage(1);
  };

  // 4. 임시 데이터 검색
  // STEP 08에서 Backend API 요청으로 교체 예정
  const searchKeyword = keyword.trim().toLowerCase();

  const filteredCompanies = MOCK_COMPANIES.filter(
    (company) =>
      company.name.toLowerCase().includes(searchKeyword) ||
      company.category.toLowerCase().includes(searchKeyword),
  );

  // 5. 임시 데이터 정렬
  const [sortBy, order] = sort.split(":");

  const sortedCompanies = [...filteredCompanies].sort((a, b) => {
    const first = BigInt(a[sortBy]);
    const second = BigInt(b[sortBy]);

    if (first === second) {
      return a.id - b.id;
    }

    const result = first > second ? 1 : -1;

    return order === "asc" ? result : -result;
  });

  // 6. 임시 페이지네이션
  const totalCount = sortedCompanies.length;
  const startIndex = (page - 1) * PAGE_SIZE;

  const companies = sortedCompanies.slice(startIndex, startIndex + PAGE_SIZE);

  return (
    <section className="vms-container vms-page">
      {/* 7. 제목, 검색 및 정렬 */}
      <CompanyListToolbar
        keyword={keyword}
        onKeywordChange={handleKeywordChange}
        sort={sort}
        onSortChange={handleSortChange}
      />

      {/* 8. 기업 목록 테이블 */}
      {companies.length > 0 ? (
        <CompanyTable companies={companies} page={page} pageSize={PAGE_SIZE} />
      ) : (
        <ListState type="empty" />
      )}

      {/* 9. 페이지네이션 */}
      <Pagination
        page={page}
        pageSize={PAGE_SIZE}
        totalCount={totalCount}
        onPageChange={setPage}
      />
    </section>
  );
}

export default CompanyListPage;
