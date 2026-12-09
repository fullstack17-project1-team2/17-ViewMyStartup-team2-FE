// 게시글 목록 기본 정렬값
export const DEFAULT_POST_SORT = "createdAt:desc";

// 게시글 목록 정렬 옵션 (value는 "sortBy:order" 형식)
export const POST_SORT_OPTIONS = [
  {
    value: "createdAt:desc",
    label: "최신순",
  },
  {
    value: "createdAt:asc",
    label: "오래된순",
  },
  {
    value: "viewCount:desc",
    label: "조회수 높은순",
  },
  {
    value: "commentCount:desc",
    label: "댓글 많은순",
  },
];
