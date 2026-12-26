import { getPosts, createPost, updatePost, deletePost } from "./api.js";

const LIMIT = 10;
const TOTAL_PAGES = 100 / LIMIT;
const $ = (id) => document.getElementById(id);

let posts = [];
let page = 1;
let editing = null; // bài viết đang sửa
let timer;

function showMessage(text, isError = false) {
  const message = $("message");
  message.textContent = text;
  message.className = isError ? "error" : "";
  message.hidden = false;
  clearTimeout(timer); // tránh bộ đếm cũ ẩn thông báo mới
  timer = setTimeout(() => (message.hidden = true), 3000);
}

function createElement(tag, text, onClick) {
  const element = document.createElement(tag);
  element.textContent = text;
  if (onClick) element.addEventListener("click", onClick);
  return element;
}

function renderPosts() {
  const items = posts.map((post) => {
    const li = document.createElement("li");
    li.append(
      createElement("h3", post.title),
      createElement("p", post.body),
      createElement("button", "Sửa", () => startEdit(post)),
      createElement("button", "Xóa", (event) => removePost(post, event.target))
    );
    return li;
  });
  $("posts").replaceChildren(...items);
}

function resetForm() {
  editing = null;
  $("form").reset();
  $("submit").textContent = "Thêm bài viết";
  $("cancel").hidden = true;
}

function startEdit(post) {
  if ($("submit").disabled) return; // đang lưu thì không đổi bài
  editing = post;
  $("title").value = post.title;
  $("body").value = post.body;
  $("submit").textContent = "Lưu thay đổi";
  $("cancel").hidden = false;
  $("title").focus();
}

async function loadPage(newPage) {
  $("prev").disabled = $("next").disabled = true;
  $("page-info").textContent = "Đang tải...";
  try {
    posts = await getPosts(newPage, LIMIT);
    page = newPage;
    resetForm();
    renderPosts();
  } catch (error) {
    showMessage(`Tải bài viết thất bại: ${error.message}`, true);
  } finally {
    $("page-info").textContent = `Trang ${page}/${TOTAL_PAGES}`;
    $("prev").disabled = page === 1;
    $("next").disabled = page === TOTAL_PAGES;
  }
}

async function handleSubmit(event) {
  event.preventDefault();
  const data = { title: $("title").value.trim(), body: $("body").value.trim() };
  if (!data.title || !data.body) {
    showMessage("Vui lòng nhập đủ tiêu đề và nội dung", true);
    return;
  }

  const target = editing;
  $("submit").disabled = true;
  try {
    if (target) {
      const updated = await updatePost(target.id, data);
      Object.assign(target, updated);
      showMessage("Đã lưu thay đổi");
    } else {
      const created = await createPost({ ...data, userId: 1 });
      posts.unshift(created);
      showMessage("Đã thêm bài viết");
    }
    resetForm();
    renderPosts();
  } catch (error) {
    showMessage(`Lưu bài viết thất bại: ${error.message}`, true);
  } finally {
    $("submit").disabled = false;
  }
}

async function removePost(post, button) {
  if (!confirm(`Xóa bài viết "${post.title}"?`)) return;
  button.disabled = true;
  try {
    await deletePost(post.id);
    posts = posts.filter((item) => item !== post);
    if (editing === post) resetForm();
    renderPosts();
    showMessage("Đã xóa bài viết");
  } catch (error) {
    button.disabled = false;
    showMessage(`Xóa thất bại: ${error.message}`, true);
  }
}

$("form").addEventListener("submit", handleSubmit);
$("cancel").addEventListener("click", resetForm);
$("prev").addEventListener("click", () => loadPage(page - 1));
$("next").addEventListener("click", () => loadPage(page + 1));
loadPage(1);