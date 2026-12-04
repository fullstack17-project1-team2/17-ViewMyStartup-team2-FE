import axiosInstance from "./axiosInstance";

export async function postInvestment(companyId, data) {
  const response = await axiosInstance.post(
    "/companies/${companyId}/investments",
    { params: { companyId, data } },
  );
  return response.data;
}
