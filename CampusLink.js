
// Admin login details
const adminUsername = "admin";
const adminPassword = "admin123";

// Connect login page elements
const loginForm = document.getElementById("loginForm");
const loginPage = document.getElementById("loginPage");
const loginMsg = document.getElementById("loginMsg");
const portal = document.getElementById("portal");
const logoutBtn = document.getElementById("logoutBtn");

// Store student records
let students = [];
let picked = [];

// Connect student portal elements
const tbody = document.getElementById("tbody");
const searchBox = document.getElementById("searchBox");
const sortBox = document.getElementById("sortBox");
const msg = document.getElementById("msg");
const info = document.getElementById("info");
const favList = document.getElementById("favList");

/* Check admin login details */
loginForm.addEventListener("submit", function(e) {
  e.preventDefault();

  let username = document.getElementById("username").value;
  let password = document.getElementById("password").value;
//condition for login info
  if (username === adminUsername && password === adminPassword) {
    loginPage.hidden = true;
    portal.hidden = false;
    loginMsg.innerText = "";
    getData();
  } else {
    loginMsg.innerText = "Invalid username or password";
  }
});

/* Logout and return to login page */
logoutBtn.addEventListener("click", function() {
  portal.hidden = true;
  loginPage.hidden = false;

  loginForm.reset();
  loginMsg.innerText = "";

  // Clear selected students
  picked = [];
  favList.innerHTML = "";
  info.innerText = "Click any row to see details.";
});

/* Load student data from JSON file */
async function getData() {
  try {
    let res = await fetch("students.json");

    if (!res.ok) {
      throw new Error("failed");
    }

    students = await res.json();
    showList();

  } catch (err) {
    msg.innerText = "Could not load students.json";
  }
}

/* Search, sort and display student records */
function showList() {
  let q = searchBox.value.toLowerCase().trim();

  // Filter students by name, roll number or course
  let filtered = students.filter(s =>
    s.name.toLowerCase().includes(q) ||
    s.rollNo.toLowerCase().includes(q) ||
    s.course.toLowerCase().includes(q)
  );

  // Copy array before sorting
  let list = filtered.slice();

  // Sort students by name or CGPA
  if (sortBox.value === "name") {
    list.sort((a, b) => a.name > b.name ? 1 : -1);
  } else if (sortBox.value === "cgpa") {
    list.sort((a, b) => b.cgpa - a.cgpa);
  }

  // Show message if no records are found
  if (list.length === 0) {
    tbody.innerHTML = "";
    msg.innerText = "No records found";
    return;
  }

  msg.innerText = "";

  // Display student records in the table
  tbody.innerHTML = list.map(s => `
    <tr data-roll="${s.rollNo}">
      <td>${s.rollNo}</td>
      <td>${s.name}</td>
      <td>${s.course}</td>
      <td>${s.semester}</td>
      <td>${s.cgpa}</td>
    </tr>
  `).join("");
}

/* Single-click: Show student details */
tbody.addEventListener("click", function(e) {
  let tr = e.target.closest("tr");
  if (!tr) return;

  let allTr = tbody.querySelectorAll("tr");
  allTr.forEach(row => row.classList.remove("active"));
  tr.classList.add("active");

  let roll = tr.getAttribute("data-roll");
  let st = students.find(x => x.rollNo === roll);

  if (st) {
    info.innerHTML = `
      <b>Roll No:</b> ${st.rollNo}<br>
      <b>Name:</b> ${st.name}<br>
      <b>Course:</b> ${st.course}<br>
      <b>Semester:</b> ${st.semester}<br>
      <b>CGPA:</b> ${st.cgpa}
    `;
  }
});

/* Double-click: Add student to selected list */
tbody.addEventListener("dblclick", function(e) {
  let tr = e.target.closest("tr");
  if (!tr) return;

  let roll = tr.getAttribute("data-roll");
  let st = students.find(x => x.rollNo === roll);
  if (!st) return;

  // Prevent duplicate students
  if (!picked.some(x => x.rollNo === roll)) {
    picked.push(st);

    // Display selected students
    favList.innerHTML = picked.map(x =>
      `<li>${x.name} (${x.rollNo}) - ${x.cgpa}</li>`
    ).join("");
  }
});

/* Update table when user searches or changes sorting */
searchBox.addEventListener("input", showList);
sortBox.addEventListener("change", showList);
