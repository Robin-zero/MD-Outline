(() => {
	const WRAPPER_ID = "__md-outline-wrapper";
	const HEADER_ID = "__md-outline-header";
	const TITLE_ID = "__md-outline-title";
	const TOGGLE_ID = "__md-outline-toggle";
	const RESIZER_ID = "__md-outline-resizer";
	const LIST_ID = "__md-outline-list";
	const LAYOUT_CLASS = "md-outline-visible";
	const COLLAPSED_CLASS = "md-outline-collapsed";
	const HEADING_SELECTOR = "h1, h2, h3, h4, h5, h6";
	const STORAGE_KEY_WIDTH = "md-outline-width";
	const STORAGE_KEY_COLLAPSED = "md-outline-collapsed";
	const DEFAULT_WIDTH = 320;
	const MIN_WIDTH = 220;
	const MAX_WIDTH = 560;
	// 首次打开时默认收起：分屏预览下默认展开会明显挤占阅读区。
	// 用户点击折叠按钮后的选择会被记忆，后续预览沿用该选择。
	const DEFAULT_COLLAPSED = true;
	const MESSAGES = {
		en: {
			title: "Markdown Outline",
			collapse: "Collapse outline panel",
			expand: "Expand outline panel",
			resize: "Drag to resize outline width",
		},
		zh: {
			title: "Markdown 大纲",
			collapse: "收起大纲面板",
			expand: "展开大纲面板",
			resize: "拖动调整大纲宽度",
		},
	};

	let observer = null;
	let resizeState = null;
	const message = MESSAGES[resolveLocale()];

	function resolveLocale() {
		const candidates = [];
		if (document.documentElement && document.documentElement.lang) {
			candidates.push(document.documentElement.lang);
		}
		if (typeof navigator !== "undefined" && navigator.language) {
			candidates.push(navigator.language);
		}
		if (
			typeof navigator !== "undefined" &&
			Array.isArray(navigator.languages)
		) {
			candidates.push.apply(candidates, navigator.languages);
		}

		const hasChinese = candidates.some((locale) =>
			/^zh(?:[-_]|$)/i.test(String(locale || "").trim()),
		);

		return hasChinese ? "zh" : "en";
	}

	function hasRenderableHeadings() {
		return document.querySelector(HEADING_SELECTOR) !== null;
	}

	function parseStoredWidth() {
		const raw = localStorage.getItem(STORAGE_KEY_WIDTH);
		const parsed = raw ? Number(raw) : DEFAULT_WIDTH;
		if (!Number.isFinite(parsed)) {
			return DEFAULT_WIDTH;
		}
		return Math.max(MIN_WIDTH, Math.min(MAX_WIDTH, parsed));
	}

	function isCollapsed() {
		const stored = localStorage.getItem(STORAGE_KEY_COLLAPSED);
		if (stored === null) {
			return DEFAULT_COLLAPSED;
		}
		return stored === "1";
	}

	function setCollapsed(collapsed) {
		if (collapsed) {
			localStorage.setItem(STORAGE_KEY_COLLAPSED, "1");
			document.body.classList.add(COLLAPSED_CLASS);
		} else {
			localStorage.setItem(STORAGE_KEY_COLLAPSED, "0");
			document.body.classList.remove(COLLAPSED_CLASS);
		}
		updateToggleLabel();
	}

	function updateToggleLabel() {
		const button = document.getElementById(TOGGLE_ID);
		if (!button) {
			return;
		}

		const collapsed = document.body.classList.contains(COLLAPSED_CLASS);
		button.textContent = collapsed ? "«" : "»";
		button.title = collapsed ? message.expand : message.collapse;
		button.setAttribute(
			"aria-label",
			collapsed ? message.expand : message.collapse,
		);
		button.setAttribute("aria-expanded", collapsed ? "false" : "true");
	}

	function setOutlineWidth(width) {
		const clamped = Math.max(MIN_WIDTH, Math.min(MAX_WIDTH, width));
		document.documentElement.style.setProperty(
			"--md-outline-width",
			clamped + "px",
		);
		localStorage.setItem(STORAGE_KEY_WIDTH, String(clamped));
	}

	function createHeader() {
		const header = document.createElement("div");
		header.id = HEADER_ID;

		const title = document.createElement("div");
		title.id = TITLE_ID;
		title.textContent = message.title;

		const toggle = document.createElement("button");
		toggle.id = TOGGLE_ID;
		toggle.type = "button";
		toggle.addEventListener("click", () => {
			setCollapsed(!document.body.classList.contains(COLLAPSED_CLASS));
		});

		header.appendChild(title);
		header.appendChild(toggle);
		return header;
	}

	function createResizer() {
		const resizer = document.createElement("div");
		resizer.id = RESIZER_ID;
		resizer.title = message.resize;
		resizer.addEventListener("mousedown", handleResizeStart);
		return resizer;
	}

	function ensureOutlineContainer() {
		let wrapper = document.getElementById(WRAPPER_ID);
		if (wrapper) {
			return wrapper;
		}

		wrapper = document.createElement("aside");
		wrapper.id = WRAPPER_ID;

		const header = createHeader();
		const list = document.createElement("ul");
		list.id = LIST_ID;

		wrapper.appendChild(createResizer());
		wrapper.appendChild(header);
		wrapper.appendChild(list);
		document.body.appendChild(wrapper);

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
			document.body.classList.remove(COLLAPSED_CLASS);
			if (observer) {
				observer.observe(document.body, {
					childList: true,
					subtree: true,
				});
			}
			return;
		}

		document.body.classList.add(LAYOUT_CLASS);
		const wrapper = ensureOutlineContainer();
		const list = wrapper.querySelector("#" + LIST_ID);
		if (!list) {
			if (observer) {
				observer.observe(document.body, {
					childList: true,
					subtree: true,
				});
			}
			return;
		}

		while (list.firstChild) {
			list.removeChild(list.firstChild);
		}

		const headings = Array.from(document.querySelectorAll(HEADING_SELECTOR));
		headings.forEach((heading, index) => {
			const text = getHeadingText(heading);
			if (!text) {
				return;
			}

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
			button.addEventListener("click", () => {
				heading.scrollIntoView({
					behavior: "smooth",
					block: "start",
				});
			});

			li.appendChild(button);
			list.appendChild(li);
		});

		updateToggleLabel();
		if (observer) {
			observer.observe(document.body, {
				childList: true,
				subtree: true,
			});
		}
	}

	function handleResizeStart(event) {
		if (event.button !== 0) {
			return;
		}
		event.preventDefault();

		const wrapper = document.getElementById(WRAPPER_ID);
		if (!wrapper) {
			return;
		}

		const rect = wrapper.getBoundingClientRect();
		resizeState = {
			startX: event.clientX,
			startWidth: rect.width,
		};

		document.body.classList.add("md-outline-resizing");
		window.addEventListener("mousemove", handleResizeMove);
		window.addEventListener("mouseup", handleResizeEnd);
	}

	function handleResizeMove(event) {
		if (!resizeState) {
			return;
		}
		const delta = resizeState.startX - event.clientX;
		setOutlineWidth(resizeState.startWidth + delta);
	}

	function handleResizeEnd() {
		resizeState = null;
		document.body.classList.remove("md-outline-resizing");
		window.removeEventListener("mousemove", handleResizeMove);
		window.removeEventListener("mouseup", handleResizeEnd);
	}

	let timer = null;
	function scheduleRebuild() {
		if (timer) {
			clearTimeout(timer);
		}
		timer = setTimeout(() => {
			rebuildOutline();
		}, 120);
	}

	function initializeState() {
		setOutlineWidth(parseStoredWidth());
		if (isCollapsed()) {
			document.body.classList.add(COLLAPSED_CLASS);
		} else {
			document.body.classList.remove(COLLAPSED_CLASS);
		}
	}

	observer = new MutationObserver(() => {
		scheduleRebuild();
	});

	function start() {
		initializeState();
		rebuildOutline();
	}

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", start, { once: true });
	} else {
		start();
	}
})();
