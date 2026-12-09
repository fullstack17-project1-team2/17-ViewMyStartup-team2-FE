// 게시글 목록 기본 정렬값
export const DEFAULT_POST_SORT = "createdAt:desc";

// 자유게시판 화면의 정렬 옵션
export const POST_SORT_OPTIONS = [
  { value: "createdAt:desc", label: "최신순" },
  { value: "viewCount:desc", label: "조회순" },
];
