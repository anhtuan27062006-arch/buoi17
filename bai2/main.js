const BASE_URL = "https://jsonplaceholder.typicode.com";
const $ = (id) => document.getElementById(id);

let users = [];
let lastAction;     // thao tác sẽ gọi lại khi bấm "Thử lại"
let requestId = 0;  // để bỏ qua kết quả của yêu cầu cũ

async function getJSON(path) {
  const response = await fetch(BASE_URL + path);
  if (!response.ok) throw new Error(`Lỗi ${response.status} khi gọi ${path}`);
  return response.json();
}

function createElement(tag, text) {
  const element = document.createElement(tag);
  element.textContent = text; // an toàn hơn innerHTML
  return element;
}

// Xử lý chung: loading, lỗi và thử lại
async function load(action) {
  const id = ++requestId;
  lastAction = action;
  $("loading").hidden = false;
  $("error").hidden = true;
  try {
    const render = await action();
    if (id === requestId) render();
  } catch (error) {
    if (id !== requestId) return;
    $("error-text").textContent = error.message;
    $("error").hidden = false;
  } finally {
    if (id === requestId) $("loading").hidden = true;
  }
}

async function fetchUsers() {
  const data = await getJSON("/users");
  return () => {
    users = data;
    renderUsers();
  };
}

function renderUsers() {
  const keyword = $("search").value.trim().toLowerCase();
  const items = users
    .filter((user) => user.name.toLowerCase().includes(keyword))
    .map((user) => {
      const button = createElement("button", "");
      button.className = "user";
      button.append(
        createElement("strong", user.name),
        createElement("div", user.email),
        createElement("div", `${user.address.city}, ${user.company.name}`)
      );
      button.addEventListener("click", () => showDetail(user.id));
      const li = document.createElement("li");
      li.append(button);
      return li;
    });
  $("users").replaceChildren(...items);
}

function showDetail(userId) {
  $("detail").replaceChildren();
  load(async () => {
    const [user, posts, todos] = await Promise.all([
      getJSON(`/users/${userId}`),
      getJSON(`/posts?userId=${userId}`),
      getJSON(`/todos?userId=${userId}`),
    ]);
    return () => {
      const list = document.createElement("ol");
      list.append(...posts.slice(0, 5).map((post) => createElement("li", post.title)));
      const done = todos.filter((todo) => todo.completed).length;
      $("detail").replaceChildren(
        createElement("h2", user.name),
        createElement("p", `Điện thoại: ${user.phone}`),
        createElement("p", `Website: ${user.website}`),
        createElement("h3", "5 bài viết đầu tiên"),
        list,
        createElement("p", `Công việc đã hoàn thành: ${done}/${todos.length}`)
      );
    };
  });
}

$("search").addEventListener("input", renderUsers);
$("retry").addEventListener("click", () => load(lastAction));
load(fetchUsers);