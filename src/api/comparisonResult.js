import axiosInstance from "./axiosInstance";

export async function getComparisonResult(myCompanyId, targetCompanyIds) {
  const response = await axiosInstance.get("/comparisons/result", {
    params: { myCompanyId, targetCompanyIds },
    // 배열을 targetCompanyIds=2&targetCompanyIds=3 형태(같은 키 반복)로 보냅니다.
    paramsSerializer: { indexes: null },
  });
  return response.data.data;
}
