import { Link } from "react-router-dom";
import { Star } from "lucide-react";

// 1. 작성일 표시 형식 (브라우저 시간대와 관계없이 한국 시간)
const KST_FORMATTER = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

// 2. YYYY.MM.DD HH:mm 형식으로 변환
function formatCreatedAt(createdAt) {
  const parts = Object.fromEntries(
    KST_FORMATTER.formatToParts(new Date(createdAt)).map(({ type, value }) => [
      type,
      value,
    ]),
  );

  return `${parts.year}.${parts.month}.${parts.day} ${parts.hour}:${parts.minute}`;
}

function PostTable({ posts, popularIds = [] }) {
  return (
    <div
      role="region"
      aria-label="자유게시판 목록 표"
      tabIndex={0}
      className="overflow-x-auto rounded-xl border border-border"
    >
      <table className="w-full min-w-180 table-fixed border-separate border-spacing-0 text-sm">
        {/* 3. 컬럼 너비 */}
        <colgroup>
          <col className="w-[50%]" />
          <col className="w-[16%]" />
          <col className="w-[21%]" />
          <col className="w-[13%]" />
        </colgroup>

        {/* 4. 테이블 제목 */}
        <thead className="bg-card text-foreground">
          <tr className="h-12 [&>th]:border-b [&>th]:border-border">
            <th scope="col" className="pr-3 pl-8 text-left font-semibold">
              제목
            </th>
            <th scope="col" className="px-2 font-semibold">
              작성자
            </th>
            <th scope="col" className="px-2 font-semibold">
              작성일
            </th>
            <th scope="col" className="pr-8 pl-2 text-right font-semibold">
              조회수
            </th>
          </tr>
        </thead>

        {/* 5. 게시글 목록 (서버가 보내준 순서 그대로 표시) */}
        <tbody className="text-text-secondary">
          {posts.map((post) => (
            <tr
              key={post.id}
              className="h-12 transition-colors hover:bg-card [&>td]:relative [&>td]:after:absolute [&>td]:after:inset-x-0 [&>td]:after:bottom-0 [&>td]:after:h-px [&>td]:after:bg-border [&>td:first-child]:after:left-8 [&>td:last-child]:after:right-8 last:[&>td]:after:hidden"
            >
              {/* 게시글 상세 */}
              <td className="pr-3 pl-8">
                <Link
                  to={`/posts/${post.id}`}
                  title={post.title}
                  className="block truncate text-foreground hover:text-primary focus-visible:underline"
                >
                  {popularIds.includes(post.id) && (
                    <Star size={15} aria-label="인기글" className="mr-2 inline-block fill-primary text-primary" />
                  )}
                  {post.title}
                </Link>
              </td>

              {/* 5-2. 작성자 */}
              <td className="px-2 text-center">
                <span title={post.authorName} className="block truncate">
                  {post.authorName}
                </span>
              </td>

              {/* 5-3. 작성일 */}
              <td className="px-2 text-center whitespace-nowrap">
                <time dateTime={post.createdAt}>
                  {formatCreatedAt(post.createdAt)}
                </time>
              </td>

              {/* 5-4. 조회수 */}
              <td className="pr-8 pl-2 text-right whitespace-nowrap">
                {post.viewCount.toLocaleString("ko-KR")}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default PostTable;


