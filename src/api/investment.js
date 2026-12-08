import axiosInstance from "./axiosInstance";

export async function postInvestment(companyId, data) {
  const response = await axiosInstance.post(
    `/companies/${companyId}/investments`,
    data,
  );
  return { ...response.data, status: response.status };
}

// 전체 기업 투자 현황 조회
export async function getInvestments(params = {}, signal) {
  const response = await axiosInstance.get("/investments", {
    params,
    signal,
  });

  return response.data.data;
}
