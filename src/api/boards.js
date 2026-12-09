import axiosInstance from "./axiosInstance";

const dataOf = (response) => {
  if (response.data?.success !== true) {
    throw new Error(response.data?.message || "게시판 요청에 실패했습니다.");
  }
  return response.data.data;
};

export async function getPost(postId) {
  return dataOf(await axiosInstance.get(`/posts/${postId}`));
}

export async function createPost(body) {
  return dataOf(await axiosInstance.post("/posts", body));
}

export async function updatePost(postId, body) {
  return dataOf(await axiosInstance.patch(`/posts/${postId}`, body));
}

export async function deletePost(postId, password) {
  return dataOf(await axiosInstance.delete(`/posts/${postId}`, { data: { password } }));
}

export async function getComments(postId, params = { page: 1, size: 100 }) {
  const result = dataOf(await axiosInstance.get(`/posts/${postId}/comments`, { params }));
  return result;
}

export async function createComment(postId, body) {
  return dataOf(await axiosInstance.post(`/posts/${postId}/comments`, body));
}

export async function updateComment(commentId, body) {
  return dataOf(await axiosInstance.patch(`/comments/${commentId}`, body));
}

export async function deleteComment(commentId, password) {
  return dataOf(await axiosInstance.delete(`/comments/${commentId}`, { data: { password } }));
}
