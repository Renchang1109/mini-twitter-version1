const SUPABASE_URL = "https://kemgxfwtjfgjilmqlihx.supabase.co";
const SUPABASE_KEY = "sb_publishable_ACWUQsV2qZ80uWqw3FomAA_lHhWveYk";
const CLASS_CODE = "2026-final";

const client = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const postsList = document.querySelector("#posts-list");
const loadingMessage = document.querySelector("#loading-message");
const errorMessage = document.querySelector("#error-message");
const postCount = document.querySelector("#post-count");

function friendlyTime(dateText) {
  if (!dateText) {
    return "Unknown time";
  }

  const date = new Date(dateText);
  if (Number.isNaN(date.getTime())) {
    return "Unknown time";
  }

  const secondsAgo = Math.floor((Date.now() - date.getTime()) / 1000);
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

  if (secondsAgo < 60) return "just now";
  if (secondsAgo < 3600) return rtf.format(-Math.floor(secondsAgo / 60), "minute");
  if (secondsAgo < 86400) return rtf.format(-Math.floor(secondsAgo / 3600), "hour");
  if (secondsAgo < 604800) return rtf.format(-Math.floor(secondsAgo / 86400), "day");

  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: date.getFullYear() === new Date().getFullYear() ? undefined : "numeric",
  });
}

function makePostCard(post) {
  const card = document.createElement("article");
  card.className = "post-card";

  const meta = document.createElement("div");
  meta.className = "post-meta";

  const author = document.createElement("span");
  author.className = "post-author";
  author.textContent = post.author || "Anonymous";

  const time = document.createElement("time");
  time.className = "post-time";
  time.dateTime = post.created_at || "";
  time.textContent = friendlyTime(post.created_at);

  const body = document.createElement("p");
  body.className = "post-body";
  body.textContent = post.body || "";

  meta.append(author, time);
  card.append(meta, body);

  return card;
}

function showError(message) {
  loadingMessage.hidden = true;
  errorMessage.hidden = false;
  errorMessage.textContent = message;
  postCount.textContent = "Could not load";
}

async function loadPosts() {
  const { data, error } = await client
    .from("posts")
    .select("author, body, created_at")
    .eq("class_code", CLASS_CODE)
    .order("created_at", { ascending: false })
    .limit(30);

  if (error) {
    showError(`Loading failed: ${error.message}`);
    return;
  }

  loadingMessage.hidden = true;
  postCount.textContent = `${data.length} post${data.length === 1 ? "" : "s"}`;

  if (data.length === 0) {
    postsList.innerHTML = '<p class="message">No posts yet for this class.</p>';
    return;
  }

  postsList.replaceChildren(...data.map(makePostCard));
}

loadPosts().catch((error) => {
  showError(`Loading failed: ${error.message}`);
});
