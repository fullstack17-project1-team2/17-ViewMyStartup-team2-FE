import axiosInstance from "./axiosInstance";

export async function getCompanies(params = {}, signal) {
  const response = await axiosInstance.get("/companies", {
    params,
    signal,
  });

  return response.data.data;
}

export async function confirmComparison(payload) {
  const response = await axiosInstance.post("/comparisons", payload);
  return response.data.data;
}

export async function getComparisonStatus(params = {}) {
  const response = await axiosInstance.get("/companies/comparison-status", {
    params,
  });
  return response.data.data;
}
