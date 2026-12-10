import { useEffect, useState } from "react";
import {
  useLocation,
  useNavigationType,
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import PostListToolbar from "../components/board/PostListToolbar";
import PostTable from "../components/board/PostTable";
import PostListState from "../components/board/PostListState";
import Pagination from "../components/common/Pagination";

import {
  DEFAULT_POST_SORT,
  POST_SORT_OPTIONS,
} from "../constants/postSortOptions";

import usePosts from "../hooks/usePosts";
import PostFormModal from "../components/board/PostFormModal";
import { getPosts } from "../api/post";

const DEFAULT_PAGE = 1;
const DEFAULT_SIZE = 10;
const MAX_SIZE = 100;
const MAX_SKIP = 2147483647;
const QUERY_KEYS = ["page", "size", "keyword", "sortBy", "order"];

// 1. 숫자 파라미터 변환 (생략하면 기본값, 숫자가 아니면 NaN)
function parseNumberParam(value, defaultValue) {
  if (value === null) {
    return defaultValue;
  }

  // "1.5", "-1", "1e3", "" 같은 값은 Number()에 맡기지 않고 거절
  return /^\d+$/.test(value) ? Number(value) : NaN;
}

// 2. URL에서 조회 조건 읽기 및 유효성 검증
function parseQuery(searchParams) {
  const [defaultSortBy, defaultOrder] = DEFAULT_POST_SORT.split(":");

  const page = parseNumberParam(searchParams.get("page"), DEFAULT_PAGE);
  const size = parseNumberParam(searchParams.get("size"), DEFAULT_SIZE);
  const rawKeyword = searchParams.get("keyword") ?? "";
  const sortBy = searchParams.get("sortBy") ?? defaultSortBy;
  const order = searchParams.get("order") ?? defaultOrder;
  const sort = `${sortBy}:${order}`;
  const skip = (page - 1) * size;

  const hasDuplicate = QUERY_KEYS.some(
    (key) => searchParams.getAll(key).length > 1,
  );

  const isValid =
    !hasDuplicate &&
    Number.isSafeInteger(page) &&
    page >= 1 &&
    size >= 1 &&
    size <= MAX_SIZE &&
    !rawKeyword.includes("\u0000") &&
    POST_SORT_OPTIONS.some((option) => option.value === sort) &&
    Number.isSafeInteger(skip) &&
    skip <= MAX_SKIP;

  return {
    page,
    size,
    keyword: rawKeyword.trim(),
    sortBy,
    order,
    sort,
    isValid,
  };
}

// 3. 페이지 번호를 URL에 반영 (1페이지는 생략)
function setPageParam(params, page) {
  if (page === DEFAULT_PAGE) {
    params.delete("page");
  } else {
    params.set("page", String(page));
  }
}

function PostListPage() {
  const navigate = useNavigate();
  const [writeOpen, setWriteOpen] = useState(false);
  const [writeKey, setWriteKey] = useState(0);
  const [popularIds, setPopularIds] = useState([]);
  // 4. 실제 조회 조건은 URL에서 관리
  const [searchParams, setSearchParams] = useSearchParams();
  const { page, size, keyword, sortBy, order, sort, isValid } =
    parseQuery(searchParams);

  // 4-1. size가 생략된 유효한 URL에는 현재 적용된 size를 명시
  // (조회 조건은 그대로이므로 API는 다시 호출되지 않고, 방문 기록도 남기지 않음)
  const hasSizeParam = searchParams.has("size");

  useEffect(() => {
    if (!isValid || hasSizeParam) {
      return;
    }

    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("size", String(size));
    setSearchParams(nextParams, { replace: true });
  }, [isValid, hasSizeParam, size, searchParams, setSearchParams]);

  // 5. 검색창에 입력 중인 값은 별도 상태로 관리
  const [searchInput, setSearchInput] = useState(keyword);

  // 6. URL이 바뀌면 검색창 동기화
  const location = useLocation();
  const navigationType = useNavigationType();
  const [synced, setSynced] = useState({ key: location.key, keyword });

  if (synced.key !== location.key) {
    setSynced({ key: location.key, keyword });

    // 뒤로가기·앞으로가기이거나, 실제 검색어가 입력값과 다르게 바뀐 경우
    // (정렬·페이지 변경은 검색어가 그대로라서 입력 중인 값이 유지됨)
    const isKeywordChanged =
      synced.keyword !== keyword && searchInput.trim() !== keyword;

    if (navigationType === "POP" || isKeywordChanged) {
      setSearchInput(keyword);
    }
  }

  // 7. 게시글 목록 조회
  const { posts, totalCount, isLoading, error } = usePosts({
    page,
    size,
    keyword,
    sortBy,
    order,
    enabled: isValid,
  });

  useEffect(() => {
    let active = true;
    getPosts({ page: 1, size: 5, sortBy: "viewCount", order: "desc" })
      .then((data) => {
        if (active && Array.isArray(data?.list)) {
          setPopularIds(data.list.map((post) => post.id));
        }
      })
      .catch(() => {
        if (active) setPopularIds([]);
      });
    return () => {
      active = false;
    };
  }, []);

  // 8. 마지막 페이지를 초과한 경우 마지막 페이지로 이동
  const lastPage = Math.max(1, Math.ceil(totalCount / size));
  const isOutOfRange = isValid && !isLoading && !error && page > lastPage;

  useEffect(() => {
    if (!isOutOfRange) {
      return;
    }

    const nextParams = new URLSearchParams(searchParams);
    setPageParam(nextParams, lastPage);

    // 잘못된 페이지가 방문 기록에 남지 않도록 replace
    setSearchParams(nextParams, { replace: true });
  }, [isOutOfRange, lastPage, searchParams, setSearchParams]);

  // 9. 검색어와 페이지를 한 번에 URL에 반영
  const applyKeyword = (nextKeyword) => {
    // 조회 조건이 같으면 URL을 바꾸지 않음
    if (nextKeyword === keyword && page === DEFAULT_PAGE) {
      return;
    }

    const nextParams = new URLSearchParams(searchParams);

    if (nextKeyword) {
      nextParams.set("keyword", nextKeyword);
    } else {
      nextParams.delete("keyword");
    }

    setPageParam(nextParams, DEFAULT_PAGE);
    setSearchParams(nextParams);
  };

  // 10. 검색 실행
  const handleSearch = () => {
    applyKeyword(searchInput.trim());
  };

  // 11. 검색어 초기화
  const handleClearSearch = () => {
    setSearchInput("");
    applyKeyword("");
  };

  // 12. 정렬 기준 변경
  const handleSortChange = (value) => {
    if (value === sort) {
      return;
    }

    const [nextSortBy, nextOrder] = value.split(":");
    const nextParams = new URLSearchParams(searchParams);

    nextParams.set("sortBy", nextSortBy);
    nextParams.set("order", nextOrder);
    setPageParam(nextParams, DEFAULT_PAGE);
    setSearchParams(nextParams);
  };

  // 13. 페이지 변경
  const handlePageChange = (nextPage) => {
    if (nextPage === page) {
      return;
    }

    const nextParams = new URLSearchParams(searchParams);
    setPageParam(nextParams, nextPage);
    setSearchParams(nextParams);
  };

  const openWriteModal = () => {
    setWriteKey((key) => key + 1);
    setWriteOpen(true);
  };

  // 14. 화면 상태 결정 (null이면 정상 목록)
  let status = null;

  if (!isValid || error) {
    status = "error";
  } else if (isLoading || isOutOfRange) {
    status = "loading";
  } else if (posts.length === 0) {
    status = "empty";
  }

  return (
    <section className="vms-container vms-page">
      <PostListToolbar
        searchInput={searchInput}
        onSearchInputChange={setSearchInput}
        onSearch={handleSearch}
        onClearSearch={handleClearSearch}
        sort={sort}
        onSortChange={handleSortChange}
        onCreatePost={openWriteModal}
        showControls={status === null || status === "empty"}
      />

      {status ? (
        <PostListState type={status} />
      ) : (
        <PostTable posts={posts} popularIds={popularIds} />
      )}

      {status === null && (
        <Pagination
          page={page}
          pageSize={size}
          totalCount={totalCount}
          onPageChange={handlePageChange}
        />
      )}

      <PostFormModal
        key={writeKey}
        open={writeOpen}
        onOpenChange={setWriteOpen}
        mode="create"
        onDone={(created) =>
          navigate(created?.id ? `/posts/${created.id}` : "/posts")
        }
      />
    </section>
  );
}

export default PostListPage;
