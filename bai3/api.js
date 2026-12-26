const URL = "https://jsonplaceholder.typicode.com/posts";
const HEADERS = { "Content-Type": "application/json; charset=UTF-8" };

async function request(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) throw new Error(`Lỗi ${response.status}`);
  return response.json();
}

export async function getPosts(page, limit) {
  return request(`${URL}?_page=${page}&_limit=${limit}`);
}

export async function createPost(data) {
  return request(URL, { method: "POST", headers: HEADERS, body: JSON.stringify(data) });
}

export async function updatePost(id, data) {
  return request(`${URL}/${id}`, { method: "PATCH", headers: HEADERS, body: JSON.stringify(data) });
}

export async function deletePost(id) {
  return request(`${URL}/${id}`, { method: "DELETE" });
}