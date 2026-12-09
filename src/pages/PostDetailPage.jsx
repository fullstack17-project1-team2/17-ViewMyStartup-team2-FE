import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import PostFormModal from "@/components/board/PostFormModal";
import CommentFormModal from "@/components/board/CommentFormModal";
import DeleteConfirmModal from "@/components/board/DeleteConfirmModal";
import {
  getPost,
  getComments,
  deletePost,
  deleteComment,
} from "@/api/boards";
import { formatDateTime } from "@/lib/boardValidation";

// 자유게시판 상세 페이지: 게시글 + 댓글 + 모달 6종
const COMMENT_PAGE_SIZE = 5;

function PostDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentTotalCount, setCommentTotalCount] = useState(0);
  const [commentPage, setCommentPage] = useState(1);
  const [isLoadingMoreComments, setIsLoadingMoreComments] = useState(false);
  const [commentError, setCommentError] = useState("");
  const commentRequestVersion = useRef(0);
  const [status, setStatus] = useState("loading"); // loading | done | error | notfound

  // 지금 열려 있는 모달: { type, target?, key }
  // type: postEdit | postDelete | commentCreate | commentEdit | commentDelete
  const [modal, setModal] = useState(null);
  const openModal = (type, target) =>
    setModal({ type, target, key: Date.now() });
  const closeModal = (open) => {
    if (!open) setModal(null);
  };

  // 게시글은 처음 한 번만 불러옵니다. (불러올 때마다 조회수가 오르기 때문)
  useEffect(() => {
    let ignore = false;
    commentRequestVersion.current += 1;
    setStatus("loading");
    setComments([]);
    setCommentTotalCount(0);
    setCommentPage(1);
    setIsLoadingMoreComments(false);
    setCommentError("");
    (async () => {
      try {
        const [postResult, commentResult] = await Promise.all([
          getPost(id),
          getComments(id, { page: 1, size: COMMENT_PAGE_SIZE }),
        ]);
        if (ignore) return;
        setPost(postResult);
        setComments(commentResult.list);
        setCommentTotalCount(commentResult.totalCount);
        setCommentPage(1);
        setStatus("done");
      } catch (error) {
        if (ignore) return;
        setStatus(error?.response?.status === 404 ? "notfound" : "error");
      }
    })();
    return () => {
      ignore = true;
      commentRequestVersion.current += 1;
    };
  }, [id]);

  // 댓글만 다시 불러오기
  const reloadComments = useCallback(async () => {
    const requestVersion = ++commentRequestVersion.current;
    setIsLoadingMoreComments(false);
    try {
      const result = await getComments(id, { page: 1, size: COMMENT_PAGE_SIZE });
      if (requestVersion !== commentRequestVersion.current) return;
      setComments(result.list);
      setCommentTotalCount(result.totalCount);
      setCommentPage(1);
      setCommentError("");
    } catch {
      if (requestVersion === commentRequestVersion.current) {
        setCommentError("댓글을 새로 불러오지 못했습니다.");
      }
    }
  }, [id]);

  const handleLoadMoreComments = async () => {
    if (isLoadingMoreComments || comments.length >= commentTotalCount) return;

    const nextPage = commentPage + 1;
    const requestVersion = commentRequestVersion.current;
    setIsLoadingMoreComments(true);
    setCommentError("");

    try {
      const result = await getComments(id, {
        page: nextPage,
        size: COMMENT_PAGE_SIZE,
      });
      if (requestVersion !== commentRequestVersion.current) return;
      setComments((current) => {
        const loadedIds = new Set(current.map((comment) => comment.id));
        return [...current, ...result.list.filter((comment) => !loadedIds.has(comment.id))];
      });
      setCommentTotalCount(result.totalCount);
      setCommentPage(nextPage);
    } catch {
      if (requestVersion === commentRequestVersion.current) {
        setCommentError("댓글을 더 불러오지 못했습니다.");
      }
    } finally {
      if (requestVersion === commentRequestVersion.current) {
        setIsLoadingMoreComments(false);
      }
    }
  };

  if (status === "loading") {
    return (
      <main className="vms-container py-10">
        <p role="status" className="flex min-h-80 items-center justify-center text-sm text-muted-foreground">
          로딩중..
        </p>
      </main>
    );
  }

  if (status !== "done") {
    return (
      <main className="vms-container py-10">
        <div role="alert" className="flex min-h-60 flex-col items-center justify-center gap-3 rounded-lg bg-card text-center">
          <p className="font-semibold">
            {status === "notfound" ? "존재하지 않는 게시글입니다." : "게시글을 불러오지 못했습니다."}
          </p>
          <Button onClick={() => navigate("/posts")} className="mt-2 h-10 px-5">
            목록으로
          </Button>
        </div>
      </main>
    );
  }

  return (
    <main className="vms-container max-w-5xl py-8 md:py-10">
      <Link
        to="/posts"
        className="mb-4 inline-flex items-center gap-1.5 text-sm transition-colors hover:text-primary"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        목록으로
      </Link>

      {/* 게시글 카드 */}
      <article className="rounded-2xl border border-border bg-card p-5 md:px-8 md:py-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <h1 className="text-xl font-bold break-words md:text-2xl">{post.title}</h1>

          <div className="flex shrink-0 gap-2">
            <Button variant="outline" onClick={() => openModal("postEdit")} className="h-9 rounded-lg border-foreground/70 px-4 text-sm">
              수정하기
            </Button>
            <Button variant="outline" onClick={() => openModal("postDelete")} className="h-9 rounded-lg border-primary px-4 text-sm text-primary hover:text-primary">
              삭제하기
            </Button>
          </div>
        </div>

        <dl className="mt-3 flex flex-wrap items-center gap-y-1 border-b border-border pb-4 text-sm text-text-secondary">
          <div className="flex gap-2 pr-4"><dt>작성자</dt><dd className="text-foreground">{post.authorName}</dd></div>
          <div className="flex gap-2 border-l border-border px-4"><dt>작성일</dt><dd className="text-foreground">{formatDateTime(post.createdAt)}</dd></div>
          <div className="flex gap-2 border-l border-border pl-4"><dt>조회수</dt><dd className="text-foreground">{post.viewCount.toLocaleString()}</dd></div>
        </dl>

        <p className="mt-4 text-sm leading-7 whitespace-pre-wrap break-words md:text-base">
          {post.content}
        </p>

      </article>

      {/* 댓글 카드 */}
      <section aria-label="댓글" className="mt-5 rounded-2xl border border-border bg-card px-5 py-5 md:px-8">
        <h2 className="border-b border-border pb-3 text-lg font-bold">
          댓글 {commentTotalCount}개
        </h2>

        {commentError && (
          <p role="alert" className="py-3 text-sm text-destructive">
            {commentError}
          </p>
        )}

        {commentTotalCount === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            첫 댓글을 남겨 보세요.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {comments.map((comment) => (
              <li key={comment.id} className="flex items-start justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p>
                    <span className="font-bold">{comment.authorName}</span>
                    <span className="ml-3 text-sm text-text-secondary">
                      {formatDateTime(comment.createdAt)}
                    </span>
                  </p>
                  <p className="mt-1 text-sm leading-6 whitespace-pre-wrap break-words md:text-base">
                    {comment.content}
                  </p>
                </div>

                <div className="flex shrink-0 gap-2">
                  <Button variant="outline" onClick={() => openModal("commentEdit", comment)} className="h-8 rounded-md border-foreground/50 px-3 text-xs">
                    수정
                  </Button>
                  <Button variant="outline" onClick={() => openModal("commentDelete", comment)} className="h-8 rounded-md border-foreground/50 px-3 text-xs">
                    삭제
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}

        {comments.length < commentTotalCount && (
          <div className="mt-4 flex justify-center">
            <Button
              variant="outline"
              onClick={handleLoadMoreComments}
              disabled={isLoadingMoreComments}
              className="h-10 rounded-lg px-5"
            >
              {isLoadingMoreComments ? "불러오는 중..." : "댓글 더보기"}
            </Button>
          </div>
        )}

        <div className="mt-4 flex justify-end">
          <Button onClick={() => openModal("commentCreate")} className="h-11 rounded-xl px-5 text-sm font-semibold md:text-base">
            댓글 작성하기
          </Button>
        </div>
      </section>

      {/* 모달: 게시글 수정/삭제 + 댓글 작성/수정/삭제 (게시글 작성은 목록 페이지에 있음) */}
      {modal?.type === "postEdit" && (
        <PostFormModal key={modal.key} open onOpenChange={closeModal} mode="edit" post={post}
          onDone={(updated) => setPost((prev) => ({ ...prev, ...updated }))} />
      )}
      {modal?.type === "postDelete" && (
        <DeleteConfirmModal key={modal.key} open onOpenChange={closeModal}
          title="게시글 삭제하기" kind="게시글"
          infoRows={[{ label: "작성자", value: post.authorName }, { label: "제목", value: post.title }]}
          onDelete={(pw) => deletePost(post.id, pw)} onDone={() => navigate("/posts")} />
      )}
      {modal?.type === "commentCreate" && (
        <CommentFormModal key={modal.key} open onOpenChange={closeModal} mode="create" postId={post.id}
          onDone={reloadComments} />
      )}
      {modal?.type === "commentEdit" && (
        <CommentFormModal key={modal.key} open onOpenChange={closeModal} mode="edit" comment={modal.target}
          onDone={reloadComments} />
      )}
      {modal?.type === "commentDelete" && (
        <DeleteConfirmModal key={modal.key} open onOpenChange={closeModal}
          title="댓글 삭제하기" kind="댓글"
          infoRows={[{ label: "작성자", value: modal.target.authorName }, { label: "댓글", value: modal.target.content }]}
          onDelete={(pw) => deleteComment(modal.target.id, pw)} onDone={reloadComments} />
      )}
    </main>
  );
}

export default PostDetailPage;

