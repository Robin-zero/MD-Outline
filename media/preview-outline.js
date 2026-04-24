(function () {
  const WRAPPER_ID = "__md-outline-wrapper";
  const TITLE_ID = "__md-outline-title";
  const LIST_ID = "__md-outline-list";
  const LAYOUT_CLASS = "md-outline-visible";
  const HEADING_SELECTOR = "h1, h2, h3, h4, h5, h6";
  let observer = null;

  function hasRenderableHeadings() {
    return document.querySelector(HEADING_SELECTOR) !== null;
  }

  function enableLayoutClass() {
    document.body.classList.add(LAYOUT_CLASS);
  }

  function ensureOutlineContainer() {
    let wrapper = document.getElementById(WRAPPER_ID);
    if (wrapper) {
      return wrapper;
    }

    wrapper = document.createElement("aside");
    wrapper.id = WRAPPER_ID;

    const title = document.createElement("div");
    title.id = TITLE_ID;
    title.textContent = "Markdown Outline";

    const list = document.createElement("ul");
    list.id = LIST_ID;

    wrapper.appendChild(title);
    wrapper.appendChild(list);

    const article = document.querySelector(".markdown-body");
    if (article && article.parentElement) {
      article.parentElement.insertBefore(wrapper, article.nextSibling);
    } else {
      document.body.appendChild(wrapper);
    }

    return wrapper;
  }

  function getHeadingText(heading) {
    return (heading.textContent || "").trim();
  }

  function rebuildOutline() {
    if (observer) {
      observer.disconnect();
    }

    if (!hasRenderableHeadings()) {
      const existing = document.getElementById(WRAPPER_ID);
      if (existing) {
        existing.remove();
      }
      document.body.classList.remove(LAYOUT_CLASS);
      if (observer) {
        observer.observe(document.body, {
          childList: true,
          subtree: true
        });
      }
      return;
    }

    enableLayoutClass();
    const wrapper = ensureOutlineContainer();
    const list = wrapper.querySelector("#" + LIST_ID);
    if (!list) {
      if (observer) {
        observer.observe(document.body, {
          childList: true,
          subtree: true
        });
      }
      return;
    }

    while (list.firstChild) {
      list.removeChild(list.firstChild);
    }

    const headings = Array.from(document.querySelectorAll(HEADING_SELECTOR));
    headings.forEach(function (heading, index) {
      const text = getHeadingText(heading);
      if (!text) {
        return;
      }

      // 为未带 id 的标题生成稳定 id，供目录点击定位。
      if (!heading.id) {
        heading.id = "md-outline-heading-" + index;
      }

      const level = Number(heading.tagName.replace("H", "")) || 1;
      const li = document.createElement("li");
      li.className = "md-outline-item md-outline-level-" + level;
      const button = document.createElement("button");
      button.className = "md-outline-btn";
      button.title = text;

      const badge = document.createElement("span");
      badge.className = "md-outline-badge";
      badge.textContent = "H" + level;

      const label = document.createElement("span");
      label.className = "md-outline-text";
      label.textContent = text;

      button.appendChild(badge);
      button.appendChild(label);
      button.addEventListener("click", function () {
        heading.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      });

      li.appendChild(button);
      list.appendChild(li);
    });

    if (observer) {
      observer.observe(document.body, {
        childList: true,
        subtree: true
      });
    }
  }

  let timer = null;
  function scheduleRebuild() {
    if (timer) {
      clearTimeout(timer);
    }
    timer = setTimeout(function () {
      rebuildOutline();
    }, 120);
  }

  observer = new MutationObserver(function () {
    scheduleRebuild();
  });

  function start() {
    rebuildOutline();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
