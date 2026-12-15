import axiosInstance from "./axiosInstance.js";

// 1. 랜딩페이지 통합 데이터 조회
export async function getHomeSummary(signal) {
  const response = await axiosInstance.get("/home/summary", {
    signal,
  });

  return response.data.data;
}