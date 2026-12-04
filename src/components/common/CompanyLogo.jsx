import { useState } from "react";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
).replace(/\/$/, "");

// sizeClassName으로 로고 크기를 바꿀 수 있습니다. 생략하면 28px(h-7 w-7)입니다.
export default function CompanyLogo({
  name,
  logoUrl,
  sizeClassName = "h-7 w-7",
}) {
  const [imgError, setImgError] = useState(false);

  if (logoUrl && !imgError) {
    // 서버가 "/images/..." 같은 상대 경로를 주면 API 주소를 앞에 붙입니다.
    const src = logoUrl.startsWith("http")
      ? logoUrl
      : `${API_BASE_URL}${logoUrl}`;

    return (
      <img
        src={src}
        alt={`${name} 로고`}
        onError={() => setImgError(true)}
        className={`${sizeClassName} shrink-0 rounded-full border border-zinc-700 bg-white object-contain`}
      />
    );
  }

  return (
    <span
      className={`${sizeClassName} flex shrink-0 items-center justify-center rounded-full border border-violet-500/30 bg-violet-500/15 text-xs font-bold text-violet-300`}
    >
      {name?.slice(0, 1) || "?"}
    </span>
  );
}
