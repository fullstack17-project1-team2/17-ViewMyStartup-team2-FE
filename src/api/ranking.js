import axiosInstance from "./axiosInstance";

export async function getCompanyRankings(companyId, params = {}) {
  const response = await axiosInstance.get(`/companies/${companyId}/rankings`, {
    params,
  });
  return response.data.data;
}
