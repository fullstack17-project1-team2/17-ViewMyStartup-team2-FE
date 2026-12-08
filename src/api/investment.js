import axiosInstance from "./axiosInstance";

export async function getCompanyDetail(companyId) {
  const response = await axiosInstance.get(`/companies/${companyId}`);
  return response.data.data;
}

export async function getCompanyInvestments(companyId, params = {}) {
  const response = await axiosInstance.get(
    `/companies/${companyId}/investments`,
    { params },
  );
  return response.data.data;
}

export async function postInvestment(companyId, data) {
  const response = await axiosInstance.post(
    `/companies/${companyId}/investments`,
    data,
  );
  return { ...response.data, status: response.status };
}

export async function patchInvestment(investmentId, data) {
  const response = await axiosInstance.patch(
    `/investments/${investmentId}`,
    data,
  );
  return { ...response.data, status: response.status };
}

export async function deleteInvestment(investmentId, password) {
  const response = await axiosInstance.delete(`/investments/${investmentId}`, {
    data: { password },
  });
  return { ...response.data, status: response.status };
}
