const STORAGE_KEY = "daylight-tasks";
    const form = document.getElementById("add-form");
    const input = document.getElementById("task-input");
    const list = document.getElementById("task-list");
    const clearButton = document.getElementById("clear-completed");
    const progressCount = document.getElementById("progress-count");
    const progressBar = document.getElementById("progress-bar");
    const progressTrack = document.querySelector(".progress-track");
    const filters = document.querySelectorAll(".filter");
    let activeFilter = "all";
    let tasks = loadTasks();

    function loadTasks() {
      try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
        if (!Array.isArray(saved)) return [];
        return saved.filter(task =>
          task &&
          typeof task.id === "string" &&
          typeof task.text === "string" &&
          typeof task.completed === "boolean"
        );
      } catch {
        return [];
      }
    }

    function saveTasks() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
      } catch {
        // The list remains usable for this visit if browser storage is unavailable.
      }
    }

    function makeIcon(markup) {
      const wrapper = document.createElement("span");
      wrapper.innerHTML = markup;
      return wrapper.firstElementChild;
    }

    function render() {
      list.replaceChildren();
      const visibleTasks = tasks.filter(task =>
        activeFilter === "all" ||
        (activeFilter === "active" && !task.completed) ||
        (activeFilter === "completed" && task.completed)
      );
      const completed = tasks.filter(task => task.completed).length;
      const total = tasks.length;
      const percentage = total ? Math.round((completed / total) * 100) : 0;
      const remaining = total - completed;

      progressCount.textContent = `${completed} of ${total} done`;
      progressBar.style.width = `${percentage}%`;
      progressTrack.setAttribute("aria-valuenow", percentage);
      document.getElementById("progress-copy").textContent =
        total > 0 && remaining === 0 ? "Lovely work — everything is done" : "Your daily progress";
      clearButton.disabled = completed === 0;

      if (visibleTasks.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state";
        const icon = document.createElement("span");
        icon.className = "empty-icon";
        icon.setAttribute("aria-hidden", "true");
        icon.append(makeIcon('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.01M3 12h.01M3 18h.01"/></svg>'));
        const title = document.createElement("strong");
        const message = document.createElement("span");
        if (total === 0) {
          title.textContent = "Your list is clear";
          message.textContent = "Add a task above to get started.";
        } else if (activeFilter === "active") {
          title.textContent = "Nothing left to do";
          message.textContent = "All caught up — enjoy the breathing room.";
        } else {
          title.textContent = "No completed tasks yet";
          message.textContent = "Finished tasks will show up here.";
        }
        empty.append(icon, title, message);
        list.append(empty);
        return;
      }

      visibleTasks.forEach(task => {
        const row = document.createElement("div");
        row.className = `task${task.completed ? " is-complete" : ""}`;

        const check = document.createElement("button");
        check.className = "task-check";
        check.type = "button";
        check.setAttribute("aria-label", task.completed ? `Mark "${task.text}" as active` : `Mark "${task.text}" as complete`);
        check.setAttribute("aria-pressed", String(task.completed));
        check.append(makeIcon('<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 8 3.2 3.2L13 4.5"/></svg>'));
        check.addEventListener("click", () => toggleTask(task.id));

        const text = document.createElement("span");
        text.className = "task-text";
        text.textContent = task.text;

        const remove = document.createElement("button");
        remove.className = "delete-button";
        remove.type = "button";
        remove.setAttribute("aria-label", `Delete "${task.text}"`);
        remove.append(makeIcon('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6m4-6v6M5 7l1 14h12l1-14M9 7V4h6v3"/></svg>'));
        remove.addEventListener("click", () => deleteTask(task.id));

        row.append(check, text, remove);
        list.append(row);
      });
    }

    function addTask(text) {
      const id = typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
      tasks.unshift({ id, text, completed: false });
      activeFilter = "all";
      updateFilters();
      saveTasks();
      render();
    }

    function toggleTask(id) {
      tasks = tasks.map(task => task.id === id ? { ...task, completed: !task.completed } : task);
      saveTasks();
      render();
    }

    function deleteTask(id) {
      tasks = tasks.filter(task => task.id !== id);
      saveTasks();
      render();
    }

    function updateFilters() {
      filters.forEach(button => {
        button.setAttribute("aria-pressed", String(button.dataset.filter === activeFilter));
      });
    }

    form.addEventListener("submit", event => {
      event.preventDefault();
      const text = input.value.trim();
      if (!text) {
        input.focus();
        return;
      }
      addTask(text);
      input.value = "";
      input.focus();
    });

    filters.forEach(button => {
      button.addEventListener("click", () => {
        activeFilter = button.dataset.filter;
        updateFilters();
        render();
      });
    });

    clearButton.addEventListener("click", () => {
      tasks = tasks.filter(task => !task.completed);
      saveTasks();
      render();
    });

    document.getElementById("today").textContent = new Intl.DateTimeFormat(undefined, {
      weekday: "short", month: "short", day: "numeric"
    }).format(new Date());

    render();
