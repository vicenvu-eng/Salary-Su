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
            const lessonSpan = document.createElement("div");
            lessonSpan.classList.add("lesson-item");
            lessonSpan.textContent = `${student.name}`;
            lessonsDiv.appendChild(lessonSpan);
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

// ===== MODAL FUNCTIONS =====
function openLessonModal(dateStr) {
  document.getElementById("lesson-date").value = dateStr;
  document.getElementById("lesson-student").innerHTML =
    '<option value="">-- Chọn bé --</option>';

  students.forEach((student) => {
    const option = document.createElement("option");
    option.value = student.id;
    option.textContent = student.name;
    document.getElementById("lesson-student").appendChild(option);
  });

  document.getElementById("lesson-modal").classList.add("show");
}

function openStudentModal() {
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

  if (!date || !studentId) {
    alert("Vui lòng điền đầy đủ thông tin!");
    return;
  }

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

function saveStudent(e) {
  e.preventDefault();

  const name = document.getElementById("student-name").value.trim();
  const price = parseFloat(document.getElementById("student-price").value);

  if (!name || !price) {
    alert("Vui lòng điền đầy đủ thông tin!");
    return;
  }

  const student = {
    id: Date.now().toString(),
    name,
    price,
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

  const newName = prompt("Tên bé:", student.name);
  if (!newName) return;

  const newPrice = prompt("Giá/giờ:", student.price);
  if (!newPrice) return;

  student.name = newName;
  student.price = parseFloat(newPrice);

  localStorage.setItem("students", JSON.stringify(students));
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
