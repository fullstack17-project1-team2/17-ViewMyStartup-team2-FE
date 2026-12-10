// 1. 상태별 안내 문구
const STATE_MESSAGES = {
  loading: "로딩중..",
  empty: "자유게시글이 없습니다",
  error: "오류가 발생했습니다.",
};

// 2. 게시글 목록 상태 컴포넌트
function PostListState({ type }) {
  return (
    <div
      role={type === "error" ? "alert" : "status"}
      className="flex min-h-80 items-center justify-center rounded-xl bg-card px-5 text-center text-muted-foreground"
    >
      <p>{STATE_MESSAGES[type]}</p>
    </div>
  );
}

export default PostListState;
