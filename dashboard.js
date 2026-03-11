// Retrieve logs from localStorage
const logs = JSON.parse(localStorage.getItem("ojtLogs")) || [];
const requiredHours = 240;

// ===== Calculate Total Hours, Remaining Hours, Remaining Days =====
let totalHours = logs.reduce((sum, log) => sum + parseFloat(log.hoursCompleted), 0);
let remainingHours = requiredHours - totalHours;
let remainingDays = Math.ceil(remainingHours / 8); // assuming 8 hours/day

document.getElementById("totalHours").innerText = totalHours.toFixed(2);
document.getElementById("remainingHours").innerText = remainingHours.toFixed(2);
document.getElementById("remainingDays").innerText = remainingDays;

// ===== Estimated Completion Date =====
let today = new Date();
let completionDate = new Date();
completionDate.setDate(today.getDate() + remainingDays);
document.getElementById("completionDate").innerText = completionDate.toLocaleDateString();

// ===== Generate Attendance Calendar =====
function generateCalendar() {
  const calendarBody = document.querySelector("#calendarTable tbody");
  calendarBody.innerHTML = "";

  let now = new Date();
  let year = now.getFullYear();
  let month = now.getMonth();

  let firstDay = new Date(year, month, 1).getDay();
  let daysInMonth = new Date(year, month + 1, 0).getDate();
  let date = 1;

  for (let i = 0; i < 6; i++) {
    let row = document.createElement("tr");

    for (let j = 0; j < 7; j++) {
      let cell = document.createElement("td");

      if (i === 0 && j < firstDay) {
        cell.innerHTML = "";
      } else if (date > daysInMonth) {
        cell.innerHTML = "";
      } else {
        cell.innerHTML = date;

        let formattedDate = new Date(year, month, date).toLocaleDateString();

        logs.forEach(log => {
          if (log.date === formattedDate) {
            cell.classList.add("present");
          }
        });

        date++;
      }

      row.appendChild(cell);
    }

    calendarBody.appendChild(row);
  }
}

generateCalendar();

// ===== Back to Logger =====
function goBack() {
  window.location.href = "index.html";
}