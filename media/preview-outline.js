(() => {
	const WRAPPER_ID = "__md-outline-wrapper";
	const HEADER_ID = "__md-outline-header";
	const TITLE_ID = "__md-outline-title";
	const SHORTCUT_ID = "__md-outline-shortcut";
	const TOGGLE_ID = "__md-outline-toggle";
	const RESIZER_ID = "__md-outline-resizer";
	const LIST_ID = "__md-outline-list";
	const HEADING_TOOLTIP_ID = "__md-outline-heading-tooltip";
	const LAYOUT_CLASS = "md-outline-visible";
	const COLLAPSED_CLASS = "md-outline-collapsed";
	const ACTIVE_CLASS = "md-outline-active";
	const HEADING_SELECTOR = "h1, h2, h3, h4, h5, h6";
	const STORAGE_KEY_WIDTH = "md-outline-width";
	const SETTINGS_ID = "__md-outline-settings";
	const DEFAULT_WIDTH = 320;
	const MIN_WIDTH = 220;
	const MAX_WIDTH = 560;
	// 判断「当前章节」的参考线：视口顶部向下 25%，最多 120px
	const ACTIVE_THRESHOLD_RATIO = 0.25;
	const ACTIVE_THRESHOLD_MAX = 120;
	// 点击大纲项后高亮锁定时长（毫秒），需覆盖平滑滚动过程
	const ACTIVE_PIN_MS = 700;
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
	// 大纲项与标题元素的对应关系，用于滚动时计算当前章节
	let outlineEntries = [];
	let activeEntry = null;
	let activeFrame = 0;
	let pinnedEntry = null;
	let pinnedUntil = 0;
	let pinTimer = null;
	let collapsed = false;
	let defaultExpanded;
	let shortcutAnimation;
	let headingTooltip;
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

	function toggleCollapsed() {
		hideHeadingTooltip();
		collapsed = !collapsed;
		document.body.classList.toggle(COLLAPSED_CLASS, collapsed);
		updateToggleLabel();
		shortcutAnimation?.cancel();
		if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
			shortcutAnimation = document.getElementById(SHORTCUT_ID).animate(
				[
					{ opacity: 0.3, transform: collapsed ? "translateY(-4px)" : "translateX(4px)" },
					{ opacity: 1, transform: "none" },
				],
				{ duration: 150, easing: "ease-out" },
			);
		}
		// 收起时列表不可见，展开后需要重新计算当前章节高亮
		scheduleActiveUpdate();
	}

	function updateToggleLabel() {
		const button = document.getElementById(TOGGLE_ID);
		if (!button) {
			return;
		}

		button.textContent = collapsed ? "«" : "»";
		button.title = (collapsed ? message.expand : message.collapse) + " (Esc)";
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
		toggle.setAttribute("aria-keyshortcuts", "Escape");
		toggle.addEventListener("click", toggleCollapsed);

		const shortcut = document.createElement("kbd");
		shortcut.id = SHORTCUT_ID;
		shortcut.textContent = "Esc";
		shortcut.setAttribute("aria-hidden", "true");

		header.appendChild(title);
		header.appendChild(shortcut);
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

	function showHeadingTooltip(button, text) {
		// 原生 title 由宿主绘制，改在 Webview 内显示以避开侧栏裁剪。
		headingTooltip.firstChild.data = text;
		headingTooltip.hidden = false;

		const anchor = button.getBoundingClientRect();
		const { width, height } = headingTooltip.getBoundingClientRect();
		const inset = 8;
		const gap = 4;
		const below = anchor.bottom + gap;
		const top = below + height <= window.innerHeight - inset
			? below
			: anchor.top - height - gap;
		headingTooltip.style.left = Math.max(
			inset, Math.min(anchor.left, document.documentElement.clientWidth - width - inset),
		) + "px";
		headingTooltip.style.top = Math.max(inset, top) + "px";
	}

	function hideHeadingTooltip() {
		headingTooltip.hidden = true;
	}

	function rebuildOutline() {
		hideHeadingTooltip();
		if (observer) {
			observer.disconnect();
		}

		// 内置预览可能在脚本启动后才插入渲染内容和配置。
		const previewDefault = document.querySelector(".markdown-body > #" + SETTINGS_ID)
			?.dataset.defaultExpanded;
		if (previewDefault !== undefined && previewDefault !== defaultExpanded) {
			defaultExpanded = previewDefault;
			collapsed = defaultExpanded === "false";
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
					attributeFilter: ["data-default-expanded"],
				});
			}
			return;
		}

		document.body.classList.add(LAYOUT_CLASS);
		document.body.classList.toggle(COLLAPSED_CLASS, collapsed);
		const wrapper = ensureOutlineContainer();
		const list = wrapper.querySelector("#" + LIST_ID);
		if (!list) {
			if (observer) {
				observer.observe(document.body, {
					childList: true,
					subtree: true,
					attributeFilter: ["data-default-expanded"],
				});
			}
			return;
		}

		while (list.firstChild) {
			list.removeChild(list.firstChild);
		}

		outlineEntries = [];
		activeEntry = null;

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
			button.type = "button";

			const badge = document.createElement("span");
			badge.className = "md-outline-badge";
			badge.textContent = "H";
			const badgeLevel = document.createElement("sub");
			badgeLevel.textContent = String(level);
			badge.appendChild(badgeLevel);

			const label = document.createElement("span");
			label.className = "md-outline-text";
			label.textContent = text;

			const entry = { heading, item: li };

			button.appendChild(badge);
			button.appendChild(label);
			button.addEventListener("mouseenter", () => showHeadingTooltip(button, text));
			button.addEventListener("mouseleave", hideHeadingTooltip);
			button.addEventListener("focus", () => {
				if (button.matches(":focus-visible")) {
					showHeadingTooltip(button, text);
				}
			});
			button.addEventListener("blur", hideHeadingTooltip);
			button.addEventListener("click", () => {
				hideHeadingTooltip();
				heading.scrollIntoView({
					behavior: "smooth",
					block: "start",
				});
				// 平滑滚动期间锁定高亮：短章节下标题会很快越过参考线，
				// 不锁定会导致刚点击的高亮立刻跳到下一节。
				pinActiveEntry(entry);
			});

			li.appendChild(button);
			list.appendChild(li);

			outlineEntries.push(entry);
		});

		updateToggleLabel();
		scheduleActiveUpdate();
		if (observer) {
			observer.observe(document.body, {
				childList: true,
				subtree: true,
				attributeFilter: ["data-default-expanded"],
			});
		}
	}

	// 计算「当前章节」：最后一个越过参考线的标题；标题按文档顺序排列，因此可提前结束
	function findActiveEntry() {
		if (outlineEntries.length === 0) {
			return null;
		}

		const threshold = Math.min(
			window.innerHeight * ACTIVE_THRESHOLD_RATIO,
			ACTIVE_THRESHOLD_MAX,
		);
		let active = outlineEntries[0];

		for (const entry of outlineEntries) {
			if (entry.heading.getBoundingClientRect().top > threshold) {
				break;
			}
			active = entry;
		}

		return active;
	}

	// 高亮项超出可视区时滚动大纲列表；顶部边界取粘性表头下沿，避免被表头遮住
	function ensureActiveVisible(item) {
		const wrapper = document.getElementById(WRAPPER_ID);
		if (!wrapper || wrapper.scrollHeight <= wrapper.clientHeight) {
			return;
		}

		const itemRect = item.getBoundingClientRect();
		const wrapperRect = wrapper.getBoundingClientRect();
		const header = document.getElementById(HEADER_ID);
		const topBoundary = header
			? Math.max(wrapperRect.top, header.getBoundingClientRect().bottom)
			: wrapperRect.top;

		if (itemRect.top < topBoundary) {
			wrapper.scrollTop -= topBoundary - itemRect.top;
		} else if (itemRect.bottom > wrapperRect.bottom) {
			wrapper.scrollTop += itemRect.bottom - wrapperRect.bottom;
		}
	}

	function setActiveEntry(entry) {
		if (entry === activeEntry) {
			return;
		}

		if (activeEntry) {
			activeEntry.item.classList.remove(ACTIVE_CLASS);
		}
		activeEntry = entry;
		if (activeEntry) {
			activeEntry.item.classList.add(ACTIVE_CLASS);
			ensureActiveVisible(activeEntry.item);
		}
	}

	// 点击大纲项后短暂锁定高亮，避免平滑滚动途中高亮抖动
	function pinActiveEntry(entry) {
		pinnedEntry = entry;
		pinnedUntil = performance.now() + ACTIVE_PIN_MS;
		setActiveEntry(entry);

		clearTimeout(pinTimer);
		pinTimer = setTimeout(() => {
			pinTimer = null;
			pinnedEntry = null;
			scheduleActiveUpdate();
		}, ACTIVE_PIN_MS);
	}

	function updateActiveHeading() {
		// 收起状态下列表不可见，展开时由 toggleCollapsed 重新触发。
		if (document.body.classList.contains(COLLAPSED_CLASS)) {
			return;
		}

		if (pinnedEntry && performance.now() < pinnedUntil) {
			setActiveEntry(pinnedEntry);
			return;
		}

		setActiveEntry(findActiveEntry());
	}

	function scheduleActiveUpdate() {
		if (activeFrame) {
			return;
		}

		activeFrame = requestAnimationFrame(() => {
			activeFrame = 0;
			updateActiveHeading();
		});
	}

	function handleKeydown(event) {
		if (
			event.key !== "Escape" ||
			event.ctrlKey ||
			event.altKey ||
			event.shiftKey ||
			event.metaKey ||
			event.defaultPrevented ||
			event.isComposing ||
			event.repeat ||
			event.keyCode === 229
		) {
			return;
		}

		const target = event.target;
		if (
			target instanceof HTMLElement &&
			(target.isContentEditable ||
				target.closest("input, textarea, select, [contenteditable='true']"))
		) {
			return;
		}

		if (!document.body.classList.contains(LAYOUT_CLASS)) {
			return;
		}

		event.preventDefault();
		toggleCollapsed();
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

	observer = new MutationObserver(() => {
		scheduleRebuild();
	});

	function start() {
		setOutlineWidth(parseStoredWidth());
		headingTooltip = document.createElement("div");
		headingTooltip.id = HEADING_TOOLTIP_ID;
		headingTooltip.hidden = true;
		headingTooltip.setAttribute("aria-hidden", "true");
		// 更新文本节点，避免大纲的 MutationObserver 把提示更新当成正文变化。
		headingTooltip.appendChild(document.createTextNode(""));
		document.body.appendChild(headingTooltip);
		rebuildOutline();

		document.addEventListener("keydown", handleKeydown);
		// 滚动事件不冒泡，用捕获阶段监听以覆盖窗口与内部滚动容器
		const handleViewportChange = () => {
			hideHeadingTooltip();
			scheduleActiveUpdate();
		};
		window.addEventListener("scroll", handleViewportChange, {
			capture: true,
			passive: true,
		});
		window.addEventListener("resize", handleViewportChange, {
			passive: true,
		});
	}

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", start, { once: true });
	} else {
		start();
	}
})();
