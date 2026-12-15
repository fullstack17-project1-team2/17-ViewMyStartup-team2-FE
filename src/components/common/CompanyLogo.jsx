import { useState } from "react";

import DefaultCompanyLogo from "./DefaultCompanyLogo";

// 1. 기업 이미지 주소 처리
function getLogoUrl(logoUrl) {
  if (!logoUrl) {
    return null;
  }

  // 외부 이미지 주소
  if (/^https?:\/\//i.test(logoUrl)) {
    return logoUrl;
  }

  // Backend 이미지 주소
  const baseUrl = (
    import.meta.env.VITE_API_URL || "http://localhost:3000"
  ).replace(/\/$/, "");

  return `${baseUrl}/${logoUrl.replace(/^\/+/, "")}`;
}

function CompanyLogo({ logoUrl, name, sizeClassName = "size-10" }) {
  // 2. 이미지 로딩 실패 주소 관리
  const [failedUrl, setFailedUrl] = useState(null);

  const imageUrl = getLogoUrl(logoUrl);

  // 3. 이미지가 없거나 로딩에 실패한 경우
  if (!imageUrl || failedUrl === imageUrl) {
    return <DefaultCompanyLogo className={`${sizeClassName} shrink-0`} />;
  }

  // 4. 정상적인 기업 이미지
  return (
    <img
      src={imageUrl}
      alt={`${name} 로고`}
      loading="lazy"
      className={`${sizeClassName} shrink-0 rounded-full bg-secondary object-cover`}
      onError={() => setFailedUrl(imageUrl)}
    />
  );
}

export default CompanyLogo;
