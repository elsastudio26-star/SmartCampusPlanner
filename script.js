// T5 단계: 새로고침해도 데이터가 유지되는 저장 기능을 추가합니다.
// 브라우저의 localStorage를 사용하여, 별도의 서버 없이 이 브라우저 안에서만 저장/불러오기를 합니다.
// 이 단계까지 끝나면 MVP(최소 기능 제품)가 완성됩니다.

const STORAGE_KEY = "smart-campus-planner-todos";

const todoInput = document.getElementById("todo-input");
const categorySelect = document.getElementById("category-select");
const prioritySelect = document.getElementById("priority-select");
const dueDateInput = document.getElementById("due-date-input");
const addBtn = document.getElementById("add-btn");
const todoList = document.getElementById("todo-list");
const progressText = document.getElementById("progress-text");
const progressBar = document.getElementById("progress-bar");

// "추가" 버튼을 누르면 할 일을 추가합니다.
addBtn.addEventListener("click", addTodo);

// 제목 입력 칸에서 엔터(Enter) 키를 눌러도 추가되도록 합니다.
todoInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    addTodo();
  }
});

function addTodo() {
  const text = todoInput.value.trim();
  const category = categorySelect.value; // 학과 / 동아리 / 개인
  const priority = prioritySelect.value; // 상 / 중 / 하
  const dueDate = dueDateInput.value; // 예: 2025-01-01 (선택하지 않으면 빈 문자열)

  // 아무것도 입력하지 않았다면 추가하지 않습니다.
  if (text === "") {
    return;
  }

  const li = createTodoElement(text, category, priority, dueDate, false);
  todoList.appendChild(li);

  // 입력 칸을 초기화하고 다시 포커스를 줍니다.
  todoInput.value = "";
  dueDateInput.value = "";
  todoInput.focus();

  // 할 일이 추가되었으니 완료율을 다시 계산하고, 변경 내용을 저장합니다.
  updateProgress();
  saveTodos();
}

// 할 일 하나를 화면에 표시할 <li> 요소를 만들어서 반환합니다.
// completed 값을 받아서, 저장되어 있던 완료 상태를 그대로 복원할 수 있게 합니다.
function createTodoElement(text, category, priority, dueDate, completed) {
  const li = document.createElement("li");
  if (completed) {
    li.classList.add("completed");
  }

  // 완료 체크박스
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "todo-checkbox";
  checkbox.checked = Boolean(completed);
  checkbox.addEventListener("change", function () {
    // 체크 상태에 따라 완료됨 스타일(class)을 토글합니다.
    li.classList.toggle("completed", checkbox.checked);
    // 완료 상태가 바뀌었으니 완료율을 다시 계산하고, 변경 내용을 저장합니다.
    updateProgress();
    saveTodos();
  });
  li.appendChild(checkbox);

  // 할 일 제목
  const titleSpan = document.createElement("span");
  titleSpan.className = "todo-title";
  titleSpan.textContent = text;
  li.appendChild(titleSpan);

  // 카테고리 태그 (학과 / 동아리 / 개인)
  const categoryTag = document.createElement("span");
  categoryTag.className = "tag tag-category-" + category;
  categoryTag.textContent = category;
  li.appendChild(categoryTag);

  // 중요도 태그 (상 / 중 / 하)
  const priorityTag = document.createElement("span");
  priorityTag.className = "tag tag-priority-" + priority;
  priorityTag.textContent = "중요도: " + priority;
  li.appendChild(priorityTag);

  // 마감일 태그 (입력했을 때만 표시)
  if (dueDate) {
    const dueDateTag = document.createElement("span");
    dueDateTag.className = "tag tag-due-date";
    dueDateTag.textContent = "마감일: " + dueDate;
    li.appendChild(dueDateTag);
  }

  // 삭제 버튼
  const deleteBtn = document.createElement("button");
  deleteBtn.className = "delete-btn";
  deleteBtn.textContent = "삭제";
  deleteBtn.addEventListener("click", function () {
    li.remove();
    // 삭제되었으니 완료율을 다시 계산하고, 변경 내용을 저장합니다.
    updateProgress();
    saveTodos();
  });
  li.appendChild(deleteBtn);

  // 나중에 저장할 때 사용할 데이터를 li 요소에 함께 기록해둡니다.
  li.dataset.text = text;
  li.dataset.category = category;
  li.dataset.priority = priority;
  li.dataset.dueDate = dueDate;

  return li;
}

// 전체 할 일 대비 완료된 할 일의 비율(%)을 계산해서 화면에 표시합니다.
function updateProgress() {
  const items = todoList.querySelectorAll("li");
  const totalCount = items.length;

  let completedCount = 0;
  items.forEach(function (item) {
    if (item.classList.contains("completed")) {
      completedCount++;
    }
  });

  // 할 일이 하나도 없을 때는 0%로 표시합니다. (0으로 나누는 상황 방지)
  const percent = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  progressText.textContent = "완료율: " + percent + "% (" + completedCount + "/" + totalCount + ")";
  progressBar.style.width = percent + "%";
}

// 현재 목록에 있는 모든 할 일 정보를 모아서 localStorage에 저장합니다.
function saveTodos() {
  const items = todoList.querySelectorAll("li");
  const todos = [];

  items.forEach(function (item) {
    todos.push({
      text: item.dataset.text,
      category: item.dataset.category,
      priority: item.dataset.priority,
      dueDate: item.dataset.dueDate,
      completed: item.classList.contains("completed"),
    });
  });

  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

// localStorage에 저장되어 있던 할 일 목록을 불러와서 화면에 그려줍니다.
function loadTodos() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    return;
  }

  let todos = [];
  try {
    todos = JSON.parse(saved);
  } catch (error) {
    // 저장된 데이터가 손상되어 있으면 무시하고 빈 목록으로 시작합니다.
    todos = [];
  }

  todos.forEach(function (todo) {
    const li = createTodoElement(
      todo.text,
      todo.category,
      todo.priority,
      todo.dueDate,
      todo.completed
    );
    todoList.appendChild(li);
  });
}

// 페이지가 열릴 때, 저장되어 있던 할 일 목록을 먼저 불러온 뒤 완료율을 계산합니다.
loadTodos();
updateProgress();
