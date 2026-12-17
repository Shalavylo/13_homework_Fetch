const form = document.getElementById("search-form");
const loginInput = document.getElementById("login-input");
const statusMessage = document.getElementById("status-message");
const profileView = document.getElementById("profile-view");

const avatarEl = document.getElementById("avatar");
const nameEl = document.getElementById("name");
const loginEl = document.getElementById("login");
const htmlUrlEl = document.getElementById("html-url");
const blogUrlEl = document.getElementById("blog-url");
const blogEmptyEl = document.getElementById("blog-empty");
const locationEl = document.getElementById("location");
const emailEl = document.getElementById("email");
const followersEl = document.getElementById("followers");
const followingEl = document.getElementById("following");

function normalizeBlogUrl(blog) {
  if (!blog || !blog.trim()) return null;
  const trimmed = blog.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function renderUser(user) {
  avatarEl.src = user.avatar_url;
  avatarEl.alt = `${user.login} avatar`;

  nameEl.textContent = user.name || "No Name";
  loginEl.textContent = user.login;

  htmlUrlEl.href = user.html_url;
  htmlUrlEl.textContent = user.html_url;

  const formattedBlog = normalizeBlogUrl(user.blog);
  if (formattedBlog) {
    blogUrlEl.href = formattedBlog;
    blogUrlEl.textContent = user.blog.trim();
    blogUrlEl.classList.remove("hidden");
    blogEmptyEl.classList.add("hidden");
  } else {
    blogUrlEl.classList.add("hidden");
    blogEmptyEl.classList.remove("hidden");
  }

  locationEl.textContent = user.location || "Not specified";
  emailEl.textContent = user.email || "No Email";
  followersEl.textContent = user.followers;
  followingEl.textContent = user.following;

  profileView.classList.remove("hidden");
}

async function fetchGitHubUser(username) {
  statusMessage.textContent = "Loading...";
  statusMessage.classList.remove("error");
  profileView.classList.add("hidden");

  try {
    const response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}`,
      {
        headers: {
          Accept: "application/vnd.github+json"
        }
      }
    );

    if (response.status === 404) {
      throw new Error(`User "${username}" not found.`);
    }

    if (response.status === 403) {
      throw new Error("GitHub API rate limit exceeded. Please try again later.");
    }

    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}.`);
    }

    const data = await response.json();
    renderUser(data);
    statusMessage.textContent = "";
  } catch (err) {
    statusMessage.textContent = err.message || "Error loading user data.";
    statusMessage.classList.add("error");
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const username = loginInput.value.trim();
  if (!username) return;
  fetchGitHubUser(username);
});

fetchGitHubUser("mojombo");