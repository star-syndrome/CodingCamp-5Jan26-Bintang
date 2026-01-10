// Data tasks
let todos = [];

// Tipe filter saat ini
let currentFilter = "all";

// Mendapatkan tanggal hari ini dan tanpa waktu
function getToday() {
	const today = new Date();
	today.setHours(0, 0, 0, 0);
	return today;
}

function normalizeDate(dateStr) {
	const date = new Date(dateStr);
	date.setHours(0, 0, 0, 0);
	return date;
}

// Filter tasks berdasarkan tipe filter
function filterTasks(filterType) {
	currentFilter = filterType;
	const today = getToday();

	let filteredTodos = [...todos];

	switch (filterType) {
		case "today":
			filteredTodos = todos.filter(
				(todo) => normalizeDate(todo.date).getTime() === today.getTime()
			);
			break;

		case "week":
			const weekFromNow = new Date(today);
			weekFromNow.setDate(today.getDate() + 7);

			filteredTodos = todos.filter((todo) => {
				const taskDate = normalizeDate(todo.date);
				return taskDate >= today && taskDate <= weekFromNow;
			});
			break;

		case "overdue":
			filteredTodos = todos.filter((todo) => normalizeDate(todo.date) < today);
			break;
	}

	renderTodos(filteredTodos);
	updateFilterButtons(filterType);
}

// Filter button
function updateFilterButtons(active) {
	const baseClass = "border rounded px-4 py-2 transition font-medium";
	const inactive = "bg-gray-200 hover:bg-gray-300 text-gray-700";
	const activeClass = "bg-blue-600 hover:bg-blue-700 text-white";

	const buttons = {
		all: document.getElementById("filterAll"),
		today: document.getElementById("filterToday"),
		week: document.getElementById("filterWeek"),
		overdue: document.getElementById("filterOverdue"),
	};

	Object.entries(buttons).forEach(([key, btn]) => {
		btn.className = `${baseClass} ${key === active ? activeClass : inactive}`;
	});
}

// Event listeners untuk tombol filter
document.getElementById("filterAll").onclick = () => filterTasks("all");
document.getElementById("filterToday").onclick = () => filterTasks("today");
document.getElementById("filterWeek").onclick = () => filterTasks("week");
document.getElementById("filterOverdue").onclick = () => filterTasks("overdue");

// Menambah task baru
function addTodo() {
	const taskInput = document.getElementById("task");
	const dateInput = document.getElementById("date");

	if (!taskInput.value || !dateInput.value) {
		Swal.fire({
			icon: "error",
			title: "Oops...",
			text: "Please fill in both the task and the date!",
		});
		return;
	}

	const newTodo = {
		id: Date.now(),
		task: taskInput.value.trim(),
		date: dateInput.value,
		status: "pending",
	};

	todos.push(newTodo);
	filterTasks(currentFilter);

	Swal.fire({
		icon: "success",
		title: "Added!",
		text: "Your task has been successfully added.",
		timer: 1500,
		showConfirmButton: false,
	});

	taskInput.value = "";
	dateInput.value = "";
}

// Render daftar tasks
function renderTodos(list) {
	const tbody = document.getElementById("todo-list");
	tbody.innerHTML = "";

	if (list.length === 0) {
		tbody.innerHTML = /*html*/ `
			<tr>
				<td colspan="4" class="px-4 py-8 text-center text-gray-500">
					No tasks found.
				</td>
			</tr>
		`;
		return;
	}

	const today = getToday();

	list.forEach((todo) => {
		const isOverdue =
			normalizeDate(todo.date) < today && todo.status !== "done";

		const row = document.createElement("tr");
		row.className = "hover:bg-gray-50";

		row.innerHTML = /*html*/ `
			<td class="px-4 py-2 ${
				todo.status === "done" ? "line-through text-gray-400" : ""
			}">
				${todo.task}
			</td>

			<td class="px-4 py-2 text-center ${
				isOverdue ? "text-red-600 font-semibold" : ""
			}">
				${todo.date}
			</td>

            <td class="px-4 py-2 text-center">
				<input
					type="checkbox"
					${todo.status === "done" ? "checked" : ""}
					onchange="toggleStatus(${todo.id})"
					class="w-4 h-4"
				/>
			</td>

			<td class="px-4 py-2 text-center">
				<button
					onclick="deleteTask(${todo.id})"
					class="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm"
				>
					Delete
				</button>
			</td>
		`;

		tbody.appendChild(row);
	});
}

function toggleStatus(id) {
	todos = todos.map((todo) =>
		todo.id === id
			? { ...todo, status: todo.status === "done" ? "pending" : "done" }
			: todo
	);

	filterTasks(currentFilter);
}

// Hapus tasks
function deleteTask(id) {
	Swal.fire({
		title: "Are you sure?",
		text: "You won't be able to revert this!",
		icon: "warning",
		showCancelButton: true,
		confirmButtonColor: "#3085d6",
		cancelButtonColor: "#d33",
		confirmButtonText: "Yes, delete it!",
	}).then((result) => {
		if (result.isConfirmed) {
			todos = todos.filter((todo) => todo.id !== id);
			filterTasks(currentFilter);
			Swal.fire({
				title: "Deleted!",
				text: "Your to-do has been deleted.",
				icon: "success",
				timer: 1500,
				showConfirmButton: false,
			});
		}
	});
}

// Hapus semua tasks
function removeAllTodo() {
	Swal.fire({
		title: "Are you sure?",
		text: "You won't be able to revert this!",
		icon: "warning",
		showCancelButton: true,
		confirmButtonColor: "#3085d6",
		cancelButtonColor: "#d33",
		confirmButtonText: "Yes, delete it!",
	}).then((result) => {
		if (result.isConfirmed) {
			todos = [];
			renderTodos(todos);
			Swal.fire({
				title: "Deleted!",
				text: "Your to-dos has been deleted.",
				icon: "success",
				timer: 1500,
				showConfirmButton: false,
			});
		}
	});
}

// Inisialisasi dengan menampilkan semua tasks
filterTasks("all");
