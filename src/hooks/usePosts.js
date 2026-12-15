import { useEffect, useState } from "react";

import { getPosts } from "../api/post";

const MAX_ID = 2147483647;

// ISO 8601 date-time (초와 소수점은 생략 가능, 시간대는 Z 또는 +09:00 형식)
const DATE_TIME_PATTERN =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(?:Z|[+-](\d{2}):(\d{2}))$/;

// 1. 실제로 존재하는 날짜·시간인지 확인
function isValidDateTime(value) {
  if (typeof value !== "string") {
    return false;
  }

  const match = DATE_TIME_PATTERN.exec(value);

  if (!match) {
    return false;
  }

  const [year, month, day, hour, minute] = match.slice(1, 6).map(Number);
  const second = match[6] === undefined ? 0 : Number(match[6]);

  // 2026-02-30 같은 날짜는 Date가 3월 2일로 바꿔 버리므로 다시 비교
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);

  const isExistingDate =
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day;

  const isValidOffset =
    match[7] === undefined ||
    (Number(match[7]) <= 23 && Number(match[8]) <= 59);

  return (
    isExistingDate &&
    hour <= 23 &&
    minute <= 59 &&
    second <= 59 &&
    isValidOffset &&
    !Number.isNaN(new Date(value).getTime())
  );
}

// 2. 0 이상의 안전한 정수인지 확인
function isCount(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

// 3. 공백만 있지 않고 길이 제한을 지키는 문자열인지 확인
function isValidText(value, maxLength) {
  if (typeof value !== "string" || value.includes("\u0000")) {
    return false;
  }

  const length = value.trim().length;

  return length >= 1 && length <= maxLength;
}

// 4. 게시글 1개가 API 명세서의 목록 응답 형식인지 확인
function isValidPost(post) {
  return (
    post !== null &&
    typeof post === "object" &&
    !Array.isArray(post) &&
    Number.isInteger(post.id) &&
    post.id >= 1 &&
    post.id <= MAX_ID &&
    isValidText(post.title, 50) &&
    isValidText(post.authorName, 100) &&
    isCount(post.viewCount) &&
    isCount(post.commentCount) &&
    isValidDateTime(post.createdAt) &&
    isValidDateTime(post.updatedAt)
  );
}

// 5. 목록 응답 전체 확인 (게시글이 하나라도 잘못되면 전체를 오류로 처리)
function isValidListData(data, size) {
  if (
    data === null ||
    typeof data !== "object" ||
    !Array.isArray(data.list) ||
    !isCount(data.totalCount) ||
    !data.list.every(isValidPost)
  ) {
    return false;
  }

  // 응답 데이터끼리 모순되지 않는지 확인
  // (요청한 size보다 많음 / 전체 건수보다 많음 / 같은 id가 중복됨)
  return (
    data.list.length <= size &&
    data.list.length <= data.totalCount &&
    new Set(data.list.map((post) => post.id)).size === data.list.length
  );
}

function usePosts({ page, size, keyword, sortBy, order, enabled }) {
  // 1. 조회 결과 (어떤 조건으로 조회한 결과인지 함께 저장)
  const [result, setResult] = useState(null);

  // 2. 현재 조회 조건
  const filterKey = JSON.stringify([size, keyword, sortBy, order]);
  const requestKey = JSON.stringify([enabled, page, filterKey]);

  // 3. 조회 조건이 바뀌면 이전 결과 비우기
  const [prevRequestKey, setPrevRequestKey] = useState(requestKey);

  if (prevRequestKey !== requestKey) {
    setPrevRequestKey(requestKey);

    // 전체 0개를 확인한 뒤 1페이지로 정리한 경우에는 결과를 그대로 사용
    const canReuseEmptyResult =
      enabled &&
      page === 1 &&
      result?.filterKey === filterKey &&
      result.page > 1 &&
      result.totalCount === 0 &&
      !result.error;

    setResult(canReuseEmptyResult ? { ...result, page: 1 } : null);
  }

  // 4. 현재 조건에 해당하는 결과가 있는지 확인
  const hasResult =
    enabled && result?.page === page && result.filterKey === filterKey;

  // 5. 게시글 목록 조회
  useEffect(() => {
    // 잘못된 조건이거나 이미 결과가 있으면 요청하지 않음
    if (!enabled || hasResult) {
      return undefined;
    }

    const controller = new AbortController();

    async function fetchPosts() {
      try {
        // 5-1. API 요청 조건
        const params = { page, size, sortBy, order };

        if (keyword) {
          params.keyword = keyword;
        }

        // 5-2. API 요청
        const data = await getPosts(params, controller.signal);

        if (controller.signal.aborted) {
          return;
        }

        // 5-3. 약속한 형식이 아닌 응답은 오류 처리
        if (!isValidListData(data, size)) {
          throw new Error("게시글 목록 응답 형식이 올바르지 않습니다.");
        }

        setResult({
          page,
          filterKey,
          posts: data.list,
          totalCount: data.totalCount,
          error: null,
        });
      } catch (err) {
        // 5-4. 취소된 요청은 오류 처리하지 않음
        if (controller.signal.aborted) {
          return;
        }

        setResult({
          page,
          filterKey,
          posts: [],
          totalCount: 0,
          error: err,
        });
      }
    }

    fetchPosts();

    // 6. 조건 변경 및 화면 이탈 시 이전 요청 취소
    return () => {
      controller.abort();
    };
  }, [enabled, hasResult, page, size, keyword, sortBy, order, filterKey]);

  // 7. 조회 결과 반환
  return {
    posts: hasResult ? result.posts : [],
    totalCount: hasResult ? result.totalCount : 0,
    isLoading: enabled && !hasResult,
    error: hasResult ? result.error : null,
  };
}

export default usePosts;
