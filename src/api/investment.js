import axiosInstance from "./axiosInstance";

export async function postInvestment(companyId, data) {
  const response = await axiosInstance.post(
    `/companies/${companyId}/investments`,
    data,
  );
  return { ...response.data, status: response.status };
}
