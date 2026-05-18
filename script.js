let currentDate = new Date();
let students = JSON.parse(localStorage.getItem("students")) || [];
let lessons = JSON.parse(localStorage.getItem("lessons")) || [];

// Initialize
document.addEventListener("DOMContentLoaded", () => {
  setTodayDate();
  renderCalendar();
  updateDashboard();
  updateStudentsList();
});

// ===== CALENDAR FUNCTIONS =====
function renderCalendar() {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  document.getElementById("month-year").textContent =
    `Tháng ${month + 1} - ${year}`;

  // Convert to Monday-based (0 = Monday, 6 = Sunday)
  let firstDay = new Date(year, month, 1).getDay();
  firstDay = (firstDay - 1 + 7) % 7;

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const calendarBody = document.getElementById("calendar-body");
  calendarBody.innerHTML = "";

  let date = 1;
  let nextDate = 1;

  for (let i = 0; i < 6; i++) {
    const row = document.createElement("tr");

    for (let j = 0; j < 7; j++) {
      const cell = document.createElement("td");

      // Add weekend class for Saturday (5) and Sunday (6) in Monday-based system
      if (j === 5 || j === 6) {
        cell.classList.add("weekend");
      }

      if (i === 0 && j < firstDay) {
        const prevDate = daysInPrevMonth - firstDay + j + 1;
        cell.textContent = prevDate;
        cell.classList.add("other-month");
      } else if (date > daysInMonth) {
        cell.textContent = nextDate;
        cell.classList.add("other-month");
        nextDate++;
      } else {
        const dayDiv = document.createElement("div");
        dayDiv.classList.add("day-number");
        dayDiv.textContent = date;

        const lessonsDiv = document.createElement("div");
        lessonsDiv.classList.add("day-lessons");

        const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(date).padStart(2, "0")}`;
        const dayLessons = lessons.filter((l) => l.date === dateStr);

        dayLessons.forEach((lesson) => {
          const student = students.find((s) => s.id === lesson.studentId);
          if (student) {
            const lessonContainer = document.createElement("div");
            lessonContainer.classList.add("lesson-container");

            const lessonSpan = document.createElement("span");
            lessonSpan.classList.add("lesson-item");
            lessonSpan.textContent = `${student.name}`;

            const editBtn = document.createElement("button");
            editBtn.classList.add("lesson-btn", "edit-btn");
            editBtn.textContent = "✏️";
            editBtn.onclick = (e) => {
              e.stopPropagation();
              editLesson(lesson.id, dateStr);
            };

            const deleteBtn = document.createElement("button");
            deleteBtn.classList.add("lesson-btn", "delete-btn");
            deleteBtn.textContent = "❌";
            deleteBtn.onclick = (e) => {
              e.stopPropagation();
              deleteLesson(lesson.id);
            };

            lessonContainer.appendChild(lessonSpan);
            lessonContainer.appendChild(editBtn);
            lessonContainer.appendChild(deleteBtn);
            lessonsDiv.appendChild(lessonContainer);
          }
        });

        cell.appendChild(dayDiv);
        cell.appendChild(lessonsDiv);

        cell.style.cursor = "pointer";
        cell.onclick = () => openLessonModal(dateStr);

        const today = new Date();
        if (
          date === today.getDate() &&
          month === today.getMonth() &&
          year === today.getFullYear()
        ) {
          cell.classList.add("today");
        }

        date++;
      }

      row.appendChild(cell);
    }

    calendarBody.appendChild(row);
  }
}

function prevMonth() {
  currentDate.setMonth(currentDate.getMonth() - 1);
  renderCalendar();
}

function nextMonth() {
  currentDate.setMonth(currentDate.getMonth() + 1);
  renderCalendar();
}

function setTodayDate() {
  const today = new Date();
  const dateStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  document.getElementById("lesson-date").value = dateStr;
}

// ===== ERROR MESSAGE FUNCTIONS =====
function showError(modalId, message) {
  const errorDiv = document.getElementById(modalId.replace("-modal", "-error"));
  if (errorDiv) {
    errorDiv.textContent = message;
    errorDiv.style.display = "block";
  }
}

function clearError(modalId) {
  const errorDiv = document.getElementById(modalId.replace("-modal", "-error"));
  if (errorDiv) {
    errorDiv.textContent = "";
    errorDiv.style.display = "none";
  }
}

// ===== VALIDATION FUNCTIONS =====
function validateStudentName(name) {
  if (!name || name.trim().length === 0) {
    return "❌ Tên học sinh không được để trống!";
  }
  if (name.trim().length < 2) {
    return "❌ Tên học sinh phải có ít nhất 2 ký tự!";
  }
  if (name.trim().length > 50) {
    return "❌ Tên học sinh không được vượt quá 50 ký tự!";
  }
  return null;
}

function validateStudentPrice(price) {
  if (!price || price === "") {
    return "❌ Giá dạy không được để trống!";
  }
  if (isNaN(price) || parseFloat(price) <= 0) {
    return "❌ Giá dạy phải là số dương!";
  }
  if (parseFloat(price) > 10000000) {
    return "❌ Giá dạy quá cao (tối đa 10.000.000 đ)!";
  }
  return null;
}

function validateLesson(date, studentId, editingLessonId = null) {
  if (!date) {
    return "❌ Ngày dạy không được để trống!";
  }
  if (!studentId) {
    return "❌ Vui lòng chọn học sinh!";
  }

  // Check if lesson already exists (exclude the current editing lesson)
  const existingLesson = lessons.find(
    (l) =>
      l.date === date && l.studentId === studentId && l.id !== editingLessonId,
  );
  if (existingLesson) {
    return "❌ Bài dạy này đã tồn tại rồi!";
  }

  return null;
}

function openLessonModal(dateStr) {
  clearError("lesson-modal");
  document.getElementById("lesson-date").value = dateStr;
  document.getElementById("lesson-student").innerHTML =
    '<option value="">-- Chọn bé --</option>';

  students.forEach((student) => {
    const option = document.createElement("option");
    option.value = student.id;
    option.textContent = student.name;
    document.getElementById("lesson-student").appendChild(option);
  });

  // Reset to add mode
  window.editingLessonId = null;
  const form = document.querySelector("#lesson-modal form");
  const submitBtn = form.querySelector("button[type='submit']");
  submitBtn.textContent = "Lưu Bài Dạy";
  form.onsubmit = saveLesson;

  document.getElementById("lesson-modal").classList.add("show");
}

function editLesson(lessonId, dateStr) {
  const lesson = lessons.find((l) => l.id === lessonId);
  if (!lesson) return;

  clearError("lesson-modal");
  document.getElementById("lesson-date").value = lesson.date;
  document.getElementById("lesson-student").innerHTML =
    '<option value="">-- Chọn bé --</option>';

  students.forEach((student) => {
    const option = document.createElement("option");
    option.value = student.id;
    option.textContent = student.name;
    document.getElementById("lesson-student").appendChild(option);
  });

  document.getElementById("lesson-student").value = lesson.studentId;

  // Set to edit mode
  window.editingLessonId = lessonId;
  const form = document.querySelector("#lesson-modal form");
  const submitBtn = form.querySelector("button[type='submit']");
  submitBtn.textContent = "Cập Nhật Bài Dạy";
  form.onsubmit = updateLesson;

  document.getElementById("lesson-modal").classList.add("show");
}

function deleteLesson(lessonId) {
  if (!confirm("Bạn chắc chắn muốn xóa bài dạy này?")) return;

  lessons = lessons.filter((l) => l.id !== lessonId);
  localStorage.setItem("lessons", JSON.stringify(lessons));

  renderCalendar();
  updateDashboard();
}

function openStudentModal() {
  clearError("student-modal");

  const form = document.querySelector("#student-modal form");
  const submitBtn = form.querySelector("button[type='submit']");

  // Reset to add mode
  submitBtn.textContent = "Lưu Học Sinh";
  form.onsubmit = saveStudent;
  window.editingStudentId = null;

  document.getElementById("student-name").value = "";
  document.getElementById("student-price").value = "";
  document.getElementById("student-modal").classList.add("show");
}

function openExportModal() {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  document.getElementById("export-month").textContent =
    `Bảng Lương - Tháng ${month + 1}/${year}`;

  generatePayroll();
  document.getElementById("export-modal").classList.add("show");
}

function closeModal(modalId) {
  document.getElementById(modalId).classList.remove("show");
}

// ===== SAVE FUNCTIONS =====
function saveLesson(e) {
  e.preventDefault();

  const date = document.getElementById("lesson-date").value;
  const studentId = document.getElementById("lesson-student").value;

  const error = validateLesson(date, studentId);
  if (error) {
    showError("lesson-modal", error);
    return;
  }

  clearError("lesson-modal");
  const lesson = {
    id: Date.now(),
    date,
    studentId,
  };

  lessons.push(lesson);
  localStorage.setItem("lessons", JSON.stringify(lessons));

  closeModal("lesson-modal");
  renderCalendar();
  updateDashboard();
}

function updateLesson(e) {
  e.preventDefault();

  const date = document.getElementById("lesson-date").value;
  const studentId = document.getElementById("lesson-student").value;

  const error = validateLesson(date, studentId, window.editingLessonId);
  if (error) {
    showError("lesson-modal", error);
    return;
  }

  clearError("lesson-modal");
  const lesson = lessons.find((l) => l.id === window.editingLessonId);
  lesson.date = date;
  lesson.studentId = studentId;

  localStorage.setItem("lessons", JSON.stringify(lessons));

  // Reset to add mode
  const form = document.querySelector("#lesson-modal form");
  const submitBtn = form.querySelector("button[type='submit']");
  submitBtn.textContent = "Lưu Bài Dạy";
  form.onsubmit = saveLesson;
  window.editingLessonId = null;

  closeModal("lesson-modal");
  renderCalendar();
  updateDashboard();
}

function saveStudent(e) {
  e.preventDefault();

  const name = document.getElementById("student-name").value.trim();
  const price = document.getElementById("student-price").value;

  const nameError = validateStudentName(name);
  if (nameError) {
    showError("student-modal", nameError);
    return;
  }

  const priceError = validateStudentPrice(price);
  if (priceError) {
    showError("student-modal", priceError);
    return;
  }

  clearError("student-modal");
  const student = {
    id: Date.now().toString(),
    name,
    price: parseFloat(price),
  };

  students.push(student);
  localStorage.setItem("students", JSON.stringify(students));

  closeModal("student-modal");
  updateStudentsList();
  updateDashboard();
  renderCalendar();
}

// ===== DASHBOARD FUNCTIONS =====
function updateDashboard() {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthLessons = lessons.filter((l) => {
    const lessonDate = new Date(l.date);
    return lessonDate.getFullYear() === year && lessonDate.getMonth() === month;
  });

  const totalSessions = monthLessons.length;
  const totalSalary = monthLessons.reduce((sum, l) => {
    const student = students.find((s) => s.id === l.studentId);
    return sum + (student ? student.price : 0);
  }, 0);

  document.getElementById("total-hours").textContent = `${totalSessions} buổi`;
  document.getElementById("total-salary").textContent =
    `${totalSalary.toLocaleString("vi-VN")} đ`;
  document.getElementById("student-count").textContent = new Set(
    monthLessons.map((l) => l.studentId),
  ).size;

  // Detail table
  const detailBody = document.getElementById("detail-body");
  detailBody.innerHTML = "";

  const studentStats = {};
  monthLessons.forEach((lesson) => {
    if (!studentStats[lesson.studentId]) {
      const student = students.find((s) => s.id === lesson.studentId);
      studentStats[lesson.studentId] = {
        name: student.name,
        price: student.price,
        sessions: 0,
      };
    }
    studentStats[lesson.studentId].sessions += 1;
  });

  Object.values(studentStats).forEach((stat) => {
    const row = detailBody.insertRow();
    row.innerHTML = `
            <td>${stat.name}</td>
            <td>${stat.sessions}</td>
            <td>${stat.price.toLocaleString("vi-VN")}</td>
            <td>${(stat.sessions * stat.price).toLocaleString("vi-VN")}</td>
        `;
  });
}

// ===== STUDENTS MANAGEMENT =====
function updateStudentsList() {
  const tbody = document.getElementById("students-body");
  tbody.innerHTML = "";

  students.forEach((student) => {
    const row = tbody.insertRow();
    row.innerHTML = `
            <td>${student.name}</td>
            <td>${student.price.toLocaleString("vi-VN")}</td>
            <td>
                <button class="action-btn" onclick="editStudent('${student.id}')">Sửa</button>
                <button class="action-btn delete" onclick="deleteStudent('${student.id}')">Xóa</button>
            </td>
        `;
  });
}

function editStudent(id) {
  const student = students.find((s) => s.id === id);
  if (!student) return;

  // Store the ID for the update function
  window.editingStudentId = id;

  // Set form values
  document.getElementById("student-name").value = student.name;
  document.getElementById("student-price").value = student.price;

  // Clear previous errors
  clearError("student-modal");

  // Update the submit button text
  const form = document.querySelector("#student-modal form");
  const submitBtn = form.querySelector("button[type='submit']");
  submitBtn.textContent = "Cập Nhật Học Sinh";

  // Change form submit handler
  form.onsubmit = updateStudent;

  document.getElementById("student-modal").classList.add("show");
}

function updateStudent(e) {
  e.preventDefault();

  const name = document.getElementById("student-name").value.trim();
  const price = document.getElementById("student-price").value;

  const nameError = validateStudentName(name);
  if (nameError) {
    showError("student-modal", nameError);
    return;
  }

  const priceError = validateStudentPrice(price);
  if (priceError) {
    showError("student-modal", priceError);
    return;
  }

  clearError("student-modal");

  const student = students.find((s) => s.id === window.editingStudentId);
  student.name = name;
  student.price = parseFloat(price);

  localStorage.setItem("students", JSON.stringify(students));

  // Reset form handler
  const form = document.querySelector("#student-modal form");
  const submitBtn = form.querySelector("button[type='submit']");
  submitBtn.textContent = "Lưu Học Sinh";
  form.onsubmit = saveStudent;

  window.editingStudentId = null;

  closeModal("student-modal");
  updateStudentsList();
  updateDashboard();
  renderCalendar();
}

function deleteStudent(id) {
  if (!confirm("Xác nhận xóa bé này?")) return;

  students = students.filter((s) => s.id !== id);
  lessons = lessons.filter((l) => l.studentId !== id);

  localStorage.setItem("students", JSON.stringify(students));
  localStorage.setItem("lessons", JSON.stringify(lessons));

  updateStudentsList();
  updateDashboard();
  renderCalendar();
}

// ===== PAYROLL FUNCTIONS =====
function generatePayroll() {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthLessons = lessons.filter((l) => {
    const lessonDate = new Date(l.date);
    return lessonDate.getFullYear() === year && lessonDate.getMonth() === month;
  });

  const payrollBody = document.getElementById("payroll-body");
  payrollBody.innerHTML = "";

  let totalSalary = 0;
  const studentStats = {};

  monthLessons.forEach((lesson) => {
    if (!studentStats[lesson.studentId]) {
      const student = students.find((s) => s.id === lesson.studentId);
      studentStats[lesson.studentId] = {
        name: student.name,
        price: student.price,
        sessions: 0,
      };
    }
    studentStats[lesson.studentId].sessions += 1;
  });

  Object.values(studentStats).forEach((stat) => {
    const salary = stat.sessions * stat.price;
    totalSalary += salary;

    const row = payrollBody.insertRow();
    row.innerHTML = `
            <td>${stat.name}</td>
            <td>${stat.sessions}</td>
            <td>${stat.price.toLocaleString("vi-VN")}</td>
            <td>${salary.toLocaleString("vi-VN")}</td>
        `;
  });

  document.getElementById("payroll-total").textContent =
    `${totalSalary.toLocaleString("vi-VN")} đ`;
}

function printPayroll() {
  window.print();
}

function copyToClipboard() {
  const table = document.getElementById("payroll-table");
  const range = document.createRange();
  range.selectNodeContents(table);
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);

  try {
    document.execCommand("copy");
    alert("Đã copy vào clipboard!");
  } catch (err) {
    alert("Không thể copy!");
  }
}

// ===== TAB SWITCHING =====
function switchTab(tabName) {
  document.querySelectorAll(".tab-content").forEach((tab) => {
    tab.classList.remove("active");
  });
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.classList.remove("active");
  });

  document.getElementById(tabName + "-tab").classList.add("active");
  event.target.classList.add("active");

  if (tabName === "dashboard") {
    updateDashboard();
  }
}
