(() => {
	const vscode = acquireVsCodeApi();
	const shortcutOutput = document.getElementById("shortcut");
	const status = document.getElementById("status");
	const saveButton = document.getElementById("save");
	const cancelButton = document.getElementById("cancel");
	let recordedShortcut = null;

	function formatShortcut(event) {
		const key = event.key === " " ? "Space" : event.key.length === 1 ? event.key.toUpperCase() : event.key;
		if (["Control", "Alt", "Shift", "Meta", "Unidentified", "Dead", "Process"].includes(key)) {
			return "";
		}

		const parts = [];
		if (event.ctrlKey) parts.push("Ctrl");
		if (event.altKey) parts.push("Alt");
		if (event.shiftKey) parts.push("Shift");
		if (event.metaKey) parts.push("Meta");
		parts.push(key === "Esc" ? "Escape" : key);
		return parts.join("+");
	}

	document.addEventListener("keydown", (event) => {
		event.preventDefault();
		event.stopPropagation();
		if (event.repeat) return;

		const shortcut = formatShortcut(event);
		if (!shortcut) {
			status.textContent = "Add a non-modifier key to complete the shortcut.";
			return;
		}

		recordedShortcut = {
			type: "recordedShortcut",
			key: event.key,
			ctrlKey: event.ctrlKey,
			altKey: event.altKey,
			shiftKey: event.shiftKey,
			metaKey: event.metaKey,
		};
		shortcutOutput.textContent = shortcut;
		status.textContent = "Shortcut recorded. Save it or press another key.";
		saveButton.disabled = false;
	});

	saveButton.addEventListener("click", () => {
		if (recordedShortcut) vscode.postMessage(recordedShortcut);
	});
	cancelButton.addEventListener("click", () => {
		vscode.postMessage({ type: "cancelRecorder" });
	});

	window.addEventListener("load", () => {
		window.focus();
		document.body.focus();
	});
})();
