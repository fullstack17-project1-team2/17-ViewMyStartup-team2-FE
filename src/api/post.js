import axiosInstance from "./axiosInstance";

// 게시글 목록 조회
export async function getPosts(params = {}, signal) {
  const response = await axiosInstance.get("/posts", {
    params,
    signal,
  });

  // 공통 응답 규약: success가 true가 아니면 오류로 처리
  if (response.data?.success !== true) {
    throw new Error("게시글 목록 응답이 성공 응답이 아닙니다.");
  }

  return response.data.data;
}
