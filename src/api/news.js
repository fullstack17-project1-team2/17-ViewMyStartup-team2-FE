import axiosInstance from "./axiosInstance.js";
import { DEFAULT_NEWS_CATEGORY } from "../constants/newsCategories.js";

// 1. 최신 스타트업 뉴스 조회
export async function getNews(
  category = DEFAULT_NEWS_CATEGORY,
  signal,
) {
  const response = await axiosInstance.get("/news", {
    params: {
      category,
    },
    signal,
  });

  return response.data.data;
}