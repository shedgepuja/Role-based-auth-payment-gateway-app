~(function () {
	console.log('=== APP.JS DEBUG ===');
	console.log('Current URL:', window.location.href);
	console.log('Current hostname:', window.location.hostname);
	console.log('Current port:', window.location.port);
	
	const API_BASE = "/api";
	console.log('API_BASE configured as:', API_BASE);

	/**
	 * Basic state
	 */
	let currentModule = "category";
	const moduleConfigs = {
		category: {
			title: "Category",
			endpoint: `${API_BASE}/categories`,
			columns: [
				{ key: "id", label: "ID" },
				{ key: "name", label: "Name" },
			],
			fields: [
				{ name: "name", label: "Name", type: "text", required: true },
			],
		},
		blog: {
			title: "Blog",
			endpoint: `${API_BASE}/blogs`,
			columns: [
				{ key: "id", label: "ID" },
				{ key: "title", label: "Title" },
				{ key: "description", label: "Description" },
				{ key: "slug", label: "Slug" },
				{ key: "image", label: "Image URL" },
				{ key: "categoryId", label: "Category ID" },
			],
			fields: [
				{ name: "title", label: "Title", type: "text", required: true },
				{ name: "description", label: "Description", type: "textarea" },
				{ name: "slug", label: "Slug", type: "text" },
				{ name: "image", label: "Image URL", type: "text" },
				{ name: "categoryId", label: "Category ID", type: "number", required: true },
			],
		},
		post: {
			title: "Post",
			endpoint: `${API_BASE}/posts`,
			columns: [
				{ key: "id", label: "ID" },
				{ key: "title", label: "Title" },
				{ key: "content", label: "Content" },
				{ key: "blogId", label: "Blog ID" },
			],
			fields: [
				{ name: "title", label: "Title", type: "text", required: true },
				{ name: "content", label: "Content", type: "textarea" },
				{ name: "blogId", label: "Blog ID", type: "number", required: true },
			],
		},
		agent: {
			title: "Agent",
			endpoint: `${API_BASE}/agents`,
			columns: [
				{ key: "id", label: "ID" },
				{ key: "name", label: "Name" },
				{ key: "email", label: "Email" },
				{ key: "phone", label: "Phone" },
			],
			fields: [
				{ name: "name", label: "Name", type: "text", required: true },
				{ name: "email", label: "Email", type: "email", required: true },
				{ name: "phone", label: "Phone", type: "text" },
			],
		},
		services: {
			title: "Services",
			endpoint: `${API_BASE}/services`,
			columns: [
				{ key: "id", label: "ID" },
				{ key: "name", label: "Name" },
				{ key: "description", label: "Description" },
			],
			fields: [
				{ name: "name", label: "Name", type: "text", required: true },
				{ name: "description", label: "Description", type: "textarea" },
			],
		},
	};

	/**
	 * DOM helpers
	 */
	const $ = (selector, scope = document) => scope.querySelector(selector);
	const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

	function setStatus(message, type = "success") {
		const el = $("#status");
		if (!message) {
			el.hidden = true;
			el.textContent = "";
			return;
		}
		el.hidden = false;
		el.textContent = message;
		el.style.background = type === "error" ? "rgba(239,68,68,.12)" : "rgba(16,185,129,.12)";
	}

	function showLoading(container) {
		container.innerHTML = `<div style="padding:20px">Loading...</div>`;
	}

	function renderTable({ columns, rows }) {
		const headers = columns.map(c => `<th>${c.label}</th>`).join("");
		const body = rows.map(row => {
			const tds = columns.map(c => `<td>${escapeHtml(getNestedValue(row, c.key))}</td>`).join("");
			return `<tr>
				${tds}
				<td>
					<div class="actions">
						<button class="ghost" data-action="edit" data-id="${row.id}">Edit</button>
						<button class="icon-btn danger" data-action="delete" data-id="${row.id}">🗑</button>
					</div>
				</td>
			</tr>`;
		}).join("");
		return `<table class="table">
			<thead>
				<tr>${headers}<th>Actions</th></tr>
			</thead>
			<tbody>${body || `<tr><td colspan="${columns.length + 1}" style="padding:16px;color:#94a3b8">No records</td></tr>`}</tbody>
		</table>`;
	}

	function escapeHtml(value) {
		if (value === null || value === undefined) return "";
		return String(value)
			.replaceAll("&", "&amp;")
			.replaceAll("<", "&lt;")
			.replaceAll(">", "&gt;")
			.replaceAll('"', "&quot;")
			.replaceAll("'", "&#039;");
	}

	function getNestedValue(obj, key) {
		if (!key.includes(".")) return obj[key];
		return key.split(".").reduce((acc, k) => (acc ? acc[k] : undefined), obj);
	}

	/**
	 * API helpers
	 */
	async function apiRequest(url, options = {}) {
		const defaultHeaders = { "Content-Type": "application/json" };
		const merged = { ...options };
		merged.headers = { ...defaultHeaders, ...(options.headers || {}) };
		const res = await fetch(url, merged);
		if (!res.ok) {
			let errorMessage = `${res.status} ${res.statusText}`;
			try {
				const data = await res.json();
				errorMessage = data.message || JSON.stringify(data);
			} catch {}
			throw new Error(errorMessage);
		}
		if (res.status === 204) return null;
		return res.json();
	}

	async function listRecords(config) {
		return apiRequest(config.endpoint);
	}

	async function createRecord(config, payload) {
		return apiRequest(config.endpoint, {
			method: "POST",
			body: JSON.stringify(payload),
		});
	}

	async function updateRecord(config, id, payload) {
		return apiRequest(`${config.endpoint}/${id}`, {
			method: "PUT",
			body: JSON.stringify(payload),
		});
	}

	async function deleteRecord(config, id) {
		return apiRequest(`${config.endpoint}/${id}`, { method: "DELETE" });
	}

	/**
	 * Modal and form rendering
	 */
	function openModal(title, fields, initial = null, submitHandler) {
		const modal = $("#modal");
		const modalTitle = $("#modalTitle");
		const modalForm = $("#modalForm");
		modalTitle.textContent = title;
		modalForm.innerHTML = fields.map(field => renderField(field, initial)).join("");
		modal.setAttribute("aria-hidden", "false");
		const onSubmit = async (e) => {
			e.preventDefault();
			const payload = {};
			fields.forEach(f => {
				const input = modalForm.querySelector(`[name="${f.name}"]`);
				let value = input ? input.value : "";
				if (f.type === "number" && value !== "") value = Number(value);
				payload[f.name] = value;
			});
			try {
				$("#modalSubmit").disabled = true;
				await submitHandler(payload);
				closeModal();
				await refresh();
				setStatus("Saved successfully.");
			} catch (err) {
				setStatus(`Error: ${err.message}`, "error");
			} finally {
				$("#modalSubmit").disabled = false;
			}
		};
		modalForm.addEventListener("submit", onSubmit, { once: true });
	}

	function renderField(field, initial) {
		const value = initial ? (initial[field.name] ?? "") : "";
		const required = field.required ? "required" : "";
		if (field.type === "textarea") {
			return `<div class="form-row"><label>${field.label}</label><textarea name="${field.name}" ${required}>${escapeHtml(value)}</textarea></div>`;
		}
		return `<div class="form-row"><label>${field.label}</label><input type="${field.type}" name="${field.name}" value="${escapeHtml(value)}" ${required} /></div>`;
	}

	function closeModal() {
		const modal = $("#modal");
		modal.setAttribute("aria-hidden", "true");
	}

	/**
	 * Module rendering
	 */
	async function renderModule(moduleKey) {
		currentModule = moduleKey;
		const config = moduleConfigs[moduleKey];
		$("#moduleTitle").textContent = config.title;
		$$(".nav-link").forEach(btn => btn.classList.toggle("active", btn.dataset.module === moduleKey));

		const container = $("#tableContainer");
		showLoading(container);
		try {
			const data = await listRecords(config);
			const rows = Array.isArray(data) ? data : (data?.content || []);
			container.innerHTML = renderTable({ columns: config.columns, rows });
			bindRowActions(container, config);
			setStatus("");
		} catch (err) {
			container.innerHTML = `<div style="padding:20px;color:#fca5a5">Failed to load: ${escapeHtml(err.message)}</div>`;
			setStatus(`Error loading ${config.title}: ${err.message}`, "error");
		}
	}

	function bindRowActions(container, config) {
		container.addEventListener("click", async (e) => {
			const target = e.target;
			if (!(target instanceof HTMLElement)) return;
			const action = target.dataset.action;
			const id = target.dataset.id;
			if (!action || !id) return;

			if (action === "edit") {
				const row = findRowFromTable(target);
				const initial = rowToObject(row, config.columns);
				openModal(`Edit ${config.title}`, config.fields, initial, (payload) => updateRecord(config, id, payload));
			}
			if (action === "delete") {
				const ok = confirm("Are you sure you want to delete this record?");
				if (!ok) return;
				try {
					await deleteRecord(config, id);
					await refresh();
					setStatus("Deleted.");
				} catch (err) {
					setStatus(`Delete failed: ${err.message}`, "error");
				}
			}
		}, { once: true });
	}

	function findRowFromTable(el) {
		return el.closest("tr");
	}

	function rowToObject(rowEl, columns) {
		const cells = Array.from(rowEl.querySelectorAll("td"));
		const obj = {};
		columns.forEach((c, idx) => {
			const text = cells[idx]?.textContent ?? "";
			if (c.key === "id") obj[c.key] = Number(text.trim()); else obj[c.key] = text.trim();
		});
		return obj;
	}

	async function refresh() {
		return renderModule(currentModule);
	}

	/**
	 * Events wiring
	 */
	document.addEventListener("DOMContentLoaded", () => {
		// Nav
		$$(".nav-link").forEach(btn => {
			btn.addEventListener("click", () => renderModule(btn.dataset.module));
		});

		// Add new
		$("#addNewBtn").addEventListener("click", () => {
			const config = moduleConfigs[currentModule];
			openModal(`Create ${config.title}`, config.fields, null, (payload) => createRecord(config, payload));
		});

		// Refresh
		$("#refreshBtn").addEventListener("click", () => refresh());

		// Modal close
		$$("[data-close]").forEach(el => el.addEventListener("click", closeModal));

		// Initial load
		renderModule(currentModule);
	});
})();
