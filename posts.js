// ===== API URLs =====
const POSTS_API = "https://dummyjson.com/posts";
const USERS_API = "https://dummyjson.com/users";
const COMMENTS_API = "https://dummyjson.com/comments";

// ===== DOM elements =====
const postsContainer = document.getElementById("posts-container");
const userModal = document.getElementById("userModal");
const closeModal = document.getElementById("closeModal");
const userDetails = document.getElementById("userDetails");

// ===== Variables for infinite scroll =====
let limit = 5;
let skip = 0;
let loading = false;
let totalPosts = 0;

// ===== Load Posts =====
async function loadPosts() {
  if (loading) return;
  loading = true;

  try {
    const response = await fetch(`${POSTS_API}?limit=${limit}&skip=${skip}`);
    const data = await response.json();
    totalPosts = data.total;

    // Handle no posts
    if (!data.posts || data.posts.length === 0) {
      if (skip === 0) postsContainer.innerHTML = "<p>No posts available.</p>";
      loading = false;
      return;
    }

    for (const post of data.posts) {
      const postElement = await createPostElement(post);
      postsContainer.appendChild(postElement);
    }

    skip += limit;
  } catch (error) {
    postsContainer.innerHTML = "<p>Error loading posts. Please try again later.</p>";
  } finally {
    loading = false;
  }
}

// ===== Create Post Card =====
async function createPostElement(post) {
  try {
    // Fetch user who created the post
    const userRes = await fetch(`${USERS_API}/${post.userId}`);
    const user = await userRes.json();

    // Fetch comments
    const commentsRes = await fetch(`${COMMENTS_API}/post/${post.id}`);
    const commentsData = await commentsRes.json();

    // Create post container
    const postDiv = document.createElement("div");
    postDiv.classList.add("post");

    // Title
    const title = document.createElement("h3");
    title.textContent = post.title;

    // Username (post author)
    const username = document.createElement("span");
    username.classList.add("username");
    username.textContent = user.username;
    username.setAttribute("data-id", user.id);

    // Body
    const body = document.createElement("p");
    body.classList.add("body");
    body.textContent = post.body;

    // Tags
    const tags = document.createElement("div");
    tags.classList.add("tags");

    if (post.tags && post.tags.length > 0) {
      post.tags.forEach(tag => {
        const tagSpan = document.createElement("span");
        tagSpan.textContent = `#${tag}`;
        tags.appendChild(tagSpan);
      });
    } else {
      const noTag = document.createElement("span");
      noTag.textContent = "No tags";
      tags.appendChild(noTag);
    }

    // Reactions
    const reactions = document.createElement("p");
    reactions.classList.add("reactions");
    const reactionCount =
      typeof post.reactions === "number"
        ? post.reactions
        : (post.reactions?.likes ?? post.reactions?.total ?? 0);
    reactions.textContent = `❤️ ${reactionCount}`;

    // Append main post elements
    postDiv.appendChild(title);
    postDiv.appendChild(username);
    postDiv.appendChild(body);
    postDiv.appendChild(tags);
    postDiv.appendChild(reactions);

    // Comments
    if (!commentsData.comments || commentsData.comments.length === 0) {
      const noComments = document.createElement("p");
      noComments.textContent = "No comments available.";
      postDiv.appendChild(noComments);
    } else {
      commentsData.comments.forEach((comment) => {
        const commentDiv = document.createElement("div");
        commentDiv.classList.add("comment");

        const commentUser = document.createElement("span");
        commentUser.classList.add("comment-username");
        commentUser.textContent = comment.user.username;
        commentUser.setAttribute("data-id", comment.user.id); // make clickable

        const commentBody = document.createElement("p");
        commentBody.classList.add("comment-body");
        commentBody.textContent = comment.body;

        const userIdText = document.createElement("span");
        userIdText.classList.add("post-id");
        userIdText.textContent = `User ID: ${comment.user.id}`;

        commentDiv.appendChild(commentUser);
        commentDiv.appendChild(commentBody);
        commentDiv.appendChild(userIdText);
        postDiv.appendChild(commentDiv);
      });
    }

    return postDiv;
  } catch (error) {
    const errorDiv = document.createElement("div");
    errorDiv.textContent = "Error loading post.";
    return errorDiv;
  }
}

// ===== Infinite Scroll =====
window.addEventListener("scroll", () => {
  if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 100) {
    if (skip < totalPosts) {
      loadPosts();
    }
  }
});

// ===== User Profile Modal (works for all usernames) =====
document.addEventListener("click", async (e) => {
  if (e.target.classList.contains("username") || e.target.classList.contains("comment-username")) {
    const userId = e.target.dataset.id;
    await openUserProfile(userId);
  }
});

closeModal.addEventListener("click", () => {
  userModal.style.display = "none";
});

async function openUserProfile(userId) {
  try {
    const res = await fetch(`${USERS_API}/${userId}`);
    const user = await res.json();

    // Store user data
    const userData = {
      name: `${user.firstName} ${user.lastName}`,
      email: user.email,
      address: `${user.address.city}, ${user.address.country}`,
      company: user.company.name,
    };

    // Display in modal
    userDetails.innerHTML = `
      <h3>${userData.name}</h3>
      <p><strong>Email:</strong> ${userData.email}</p>
      <p><strong>Address:</strong> ${userData.address}</p>
      <p><strong>Company:</strong> ${userData.company}</p>
    `;

    userModal.style.display = "flex";
  } catch (error) {
    userDetails.innerHTML = "<p>Error loading user profile.</p>";
    userModal.style.display = "flex";
  }
}


// ===== Initial Load =====
loadPosts();
