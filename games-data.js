// Threads 互動網站與遊戲收集站 — 資料與互動渲染
// 之後想新增收錄，直接在 COLLECTION 陣列加入新物件即可。

const CATEGORY_LABELS = {
  game: "互動遊戲",
  tool: "工具／圖鑑",
  other: "測驗／其他",
};

const COLLECTION = [
  {
    id: "rail-island",
    title: "軌島",
    category: "tool",
    subTag: "知識／圖鑑",
    isNonGame: true,
    emblem: "軌",
    coverImage: "",
    description:
      "互動式鐵道與路線探索工具／圖鑑網站，方便在瀏覽器直接查閱與整理相關資訊。",
    author: "原創團隊",
    url: "", // 補上軌島原出處網址後即可啟用連結
    keywords: ["軌島", "鐵道", "交通", "地圖", "圖鑑", "工具", "非遊戲"],
  },
];

function escapeHtml(text) {
  return String(text ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function buildCardHtml(item) {
  const categoryLabel = CATEGORY_LABELS[item.category] || "其他";
  const coverHtml = item.coverImage
    ? `<div class="card-cover">
         <img src="${escapeHtml(item.coverImage)}" alt="${escapeHtml(item.title)} 封面" loading="lazy" />
       </div>`
    : `<div class="card-cover card-cover--default" aria-hidden="true">
         <span class="cover-emblem">${escapeHtml(item.emblem || item.title.charAt(0) || "站")}</span>
       </div>`;

  const subTagHtml = item.subTag
    ? `<span class="tag tag--sub">${escapeHtml(item.subTag)}</span>`
    : "";

  const nonGameHtml = item.isNonGame
    ? `<span class="tag tag--note">非遊戲</span>`
    : "";

  const safeUrl = item.url && /^https?:\/\//i.test(item.url.trim()) ? item.url.trim() : "";
  const linkHtml = safeUrl
    ? `<a class="card-link" href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer">前往原出處 →</a>`
    : `<span class="card-author">待補原出處連結</span>`;

  return `
    <article class="item-card" data-category="${escapeHtml(item.category)}">
      ${coverHtml}
      <div class="card-body">
        <div class="card-tags">
          <span class="tag tag--category">${escapeHtml(categoryLabel)}</span>
          ${subTagHtml}
          ${nonGameHtml}
        </div>
        <h2 class="card-title">${escapeHtml(item.title)}</h2>
        <p class="card-desc">${escapeHtml(item.description)}</p>
        <div class="card-footer">
          <span class="card-author">作者：${escapeHtml(item.author)}</span>
          ${linkHtml}
        </div>
      </div>
    </article>
  `;
}

document.addEventListener("DOMContentLoaded", () => {
  const cardGrid = document.getElementById("cardGrid");
  const resultMeta = document.getElementById("resultMeta");
  const emptyState = document.getElementById("emptyState");
  const searchInput = document.getElementById("searchInput");
  const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));

  if (!cardGrid || !resultMeta || !emptyState || !searchInput) return;

  let activeCategory = "all";
  let keyword = "";

  function render() {
    const q = keyword.trim().toLowerCase();

    const filtered = COLLECTION.filter((item) => {
      const matchCategory =
        activeCategory === "all" || item.category === activeCategory;
      if (!matchCategory) return false;

      if (!q) return true;

      const haystack = [
        item.title,
        item.description,
        item.author,
        item.subTag,
        CATEGORY_LABELS[item.category] || "",
        item.isNonGame ? "非遊戲" : "",
        ...(Array.isArray(item.keywords) ? item.keywords : []),
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(q);
    });

    cardGrid.innerHTML = filtered.map(buildCardHtml).join("");
    resultMeta.textContent = `顯示 ${filtered.length} / ${COLLECTION.length} 個項目`;
    emptyState.hidden = filtered.length > 0;
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCategory = btn.dataset.category || "all";
      filterButtons.forEach((b) =>
        b.classList.toggle("is-active", b === btn)
      );
      render();
    });
  });

  searchInput.addEventListener("input", (event) => {
    keyword = event.target.value;
    render();
  });

  render();
});
