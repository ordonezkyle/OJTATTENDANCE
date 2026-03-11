let dailyLogs = JSON.parse(localStorage.getItem("ojtLogs")) || [];
let currentStart = null;
const totalRequiredHours = 240;

// ===== CLOCK =====
function updateClock() {
  const now = new Date();
  document.getElementById("clock").innerHTML =
    now.toLocaleDateString() + " | " + now.toLocaleTimeString();
}
setInterval(updateClock, 1000);
updateClock();

// ===== COUNTDOWN =====
function updateCountdown() {
  const shiftEnd = new Date();
  shiftEnd.setHours(17, 0, 0, 0);

  const now = new Date();
  let diff = shiftEnd - now;

  if (diff <= 0) {
    document.getElementById("countdown").innerHTML = "Shift ended!";
    return;
  }

  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);

  document.getElementById("countdown").innerHTML =
    hours + "h " + minutes + "m " + seconds + "s remaining";
}
setInterval(updateCountdown, 1000);
updateCountdown();

// ===== START DUTY =====
function startDuty() {
  currentStart = new Date();
  localStorage.setItem("currentDutyStart", currentStart.toISOString());

  document.getElementById("status").innerHTML = "Duty in Progress";
  document.getElementById("status").style.color = "orange";

  document.getElementById("startBtn").disabled = true;
  document.getElementById("endBtn").disabled = false;

  alert("Duty started at " + currentStart.toLocaleTimeString());
}

// ===== END DUTY =====
function endDuty() {
  if (!currentStart) return;

  const endTime = new Date();
  const hoursCompleted = ((endTime - currentStart) / (1000 * 60 * 60)).toFixed(2);

  const log = {
    date: currentStart.toLocaleDateString(),
    timeIn: currentStart.toLocaleTimeString(),
    timeOut: endTime.toLocaleTimeString(),
    hoursCompleted: hoursCompleted
  };

  dailyLogs.push(log);
  localStorage.setItem("ojtLogs", JSON.stringify(dailyLogs));

  localStorage.removeItem("currentDutyStart");
  currentStart = null;

  document.getElementById("status").innerHTML = "Duty Ended";
  document.getElementById("status").style.color = "green";

  document.getElementById("startBtn").disabled = false;
  document.getElementById("endBtn").disabled = true;

  updateLogTable();
  updateProgress();

  alert("Duty ended\nHours worked: " + hoursCompleted);
}

// ===== UPDATE LOG TABLE =====
function updateLogTable() {
  const tbody = document.querySelector("#logTable tbody");
  tbody.innerHTML = "";

  dailyLogs.forEach((log) => {
    tbody.innerHTML += `
      <tr>
        <td>${log.date}</td>
        <td>${log.timeIn}</td>
        <td>${log.timeOut}</td>
        <td>${log.hoursCompleted}</td>
      </tr>`;
  });
}

// ===== UPDATE PROGRESS =====
function updateProgress() {
  const totalCompleted = dailyLogs.reduce(
    (sum, log) => sum + parseFloat(log.hoursCompleted),
    0
  );

  const remaining = Math.max(totalRequiredHours - totalCompleted, 0);
  const percent = Math.min(
    (totalCompleted / totalRequiredHours) * 100,
    100
  );

  document.getElementById("progressBar").style.width = percent + "%";
  document.getElementById("progressBar").innerText = percent.toFixed(1) + "%";

  document.getElementById("totalHours").innerText = totalCompleted.toFixed(2);
  document.getElementById("remainingHours").innerText = remaining.toFixed(2);
}

// ===== ADD MANUAL LOG =====
function addManualLog() {
  const date = document.getElementById("logDate").value;
  const timeIn = document.getElementById("logTimeIn").value;
  const timeOut = document.getElementById("logTimeOut").value;

  if (!date || !timeIn || !timeOut) {
    alert("Please fill all fields");
    return;
  }

  const start = new Date(date + "T" + timeIn);
  const end = new Date(date + "T" + timeOut);

  if (end <= start) {
    alert("Time Out must be after Time In");
    return;
  }

  const hoursCompleted = ((end - start) / (1000 * 60 * 60)).toFixed(2);

  const log = {
    date: new Date(date).toLocaleDateString(),
    timeIn: timeIn,
    timeOut: timeOut,
    hoursCompleted: hoursCompleted
  };

  dailyLogs.push(log);
  localStorage.setItem("ojtLogs", JSON.stringify(dailyLogs));

  updateLogTable();
  updateProgress();

  // Clear inputs after adding
  document.getElementById("logDate").value = "";
  document.getElementById("logTimeIn").value = "";
  document.getElementById("logTimeOut").value = "";

  alert("Manual log added successfully!");
}

// ===== DELETE ALL LOGS =====
function deleteAllLogs() {
  if (!confirm("Are you sure you want to delete all logs?")) return;

  dailyLogs = [];
  localStorage.removeItem("ojtLogs");

  updateLogTable();
  updateProgress();

  alert("All logs deleted!");
}

// ===== EXPORT LOG AS PDF =====
function exportPDF() {
  if (dailyLogs.length === 0) {
    alert("No logs to export!");
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  doc.setFontSize(18);
  doc.text("OJT Logs", 105, 15, { align: "center" });

  const headers = [["Date", "Time In", "Time Out", "Hours Completed"]];
  const rows = dailyLogs.map(log => [
    log.date,
    log.timeIn,
    log.timeOut,
    log.hoursCompleted
  ]);

  doc.autoTable({
    head: headers,
    body: rows,
    startY: 25,
    theme: "grid",
    headStyles: { fillColor: [46, 134, 222] }
  });

  doc.save("OJT_Logs.pdf");
}

// ===== DASHBOARD =====
function openDashboard() {
  window.location.href = "dashboard.html";
}

// ===== BUTTON EVENTS =====
document.getElementById("startBtn").addEventListener("click", startDuty);
document.getElementById("endBtn").addEventListener("click", endDuty);
document.getElementById("addLogBtn").addEventListener("click", addManualLog);
document.getElementById("deleteAllBtn").addEventListener("click", deleteAllLogs);
document.getElementById("exportBtn").addEventListener("click", exportPDF);
document.getElementById("dashboardBtn").addEventListener("click", openDashboard);

// ===== RESTORE DUTY IF ACTIVE =====
const savedStart = localStorage.getItem("currentDutyStart");

if (savedStart) {
  currentStart = new Date(savedStart);

  document.getElementById("status").innerHTML = "Duty in Progress";
  document.getElementById("status").style.color = "orange";

  document.getElementById("startBtn").disabled = true;
  document.getElementById("endBtn").disabled = false;
}

// ===== INITIAL LOAD =====
updateLogTable();
updateProgress();