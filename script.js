
// Predefined company opportunities

const companies = [
    {
        id: 1,
        name: "TCS",
        role: "Software Developer",
        package: "3.5 - 7 LPA",
        cgpa: 6.0,
        branches: ["CSE", "IT", "ECE"],
        skills: "Java, Python, SQL"
    },
    {
        id: 2,
        name: "Infosys",
        role: "Software Developer",
        package: "4 - 9 LPA",
        cgpa: 6.0,
        branches: ["CSE", "IT", "ECE"],
        skills: "Java, C++, Problem Solving"
    },
    {
        id: 3,
        name: "Wipro",
        role: "Web Developer",
        package: "3.5 - 6 LPA",
        cgpa: 6.0,
        branches: ["CSE", "IT"],
        skills: "HTML, CSS, JavaScript"
    },
    {
        id: 4,
        name: "Accenture",
        role: "Data Analyst",
        package: "4 - 7 LPA",
        cgpa: 6.5,
        branches: ["CSE", "IT", "ECE"],
        skills: "Python, SQL, Excel"
    },
    {
        id: 5,
        name: "Google",
        role: "Software Developer",
        package: "15 - 25 LPA",
        cgpa: 8.0,
        branches: ["CSE", "IT"],
        skills: "DSA, Java, Python"
    },
    {
        id: 6,
        name: "Amazon",
        role: "Cloud Engineer",
        package: "8 - 15 LPA",
        cgpa: 7.0,
        branches: ["CSE", "IT", "ECE"],
        skills: "AWS, Linux, Networking"
    }
];

// Student profile (demo values)
// Change these values to match the student.

const student = {
    cgpa: 7.5,
    branch: "CSE"
};

// Load saved application records
let applications = JSON.parse(
    localStorage.getItem("placementApplications")
) || [];

// Display company listings

function displayCompanies() {

    const list = document.getElementById("companyList");

    const search = document.getElementById("search")
        .value.toLowerCase();

    const role = document.getElementById("roleFilter").value;

    const eligibility = document.getElementById("eligibilityFilter").value;

    list.innerHTML = "";

    const filtered = companies.filter(company => {

        const matchesSearch =
            company.name.toLowerCase().includes(search) ||
            company.role.toLowerCase().includes(search);

        const matchesRole = !role || company.role === role;

        const isEligible =
            student.cgpa >= company.cgpa &&
            company.branches.includes(student.branch);

        const matchesEligibility =
            !eligibility ||
            (eligibility === "eligible" && isEligible) ||
            (eligibility === "noteligible" && !isEligible);

        return matchesSearch && matchesRole && matchesEligibility;
    });

    if (filtered.length === 0) {
        list.innerHTML = "<p>No matching companies found.</p>";
        return;
    }

    filtered.forEach(company => {

        const isEligible =
            student.cgpa >= company.cgpa &&
            company.branches.includes(student.branch);

        const alreadyApplied = applications.some(
            app => app.companyId === company.id
        );

        list.innerHTML += `
            <div class="company-card">

                <h3>${company.name}</h3>

                <p><b>Role:</b> ${company.role}</p>

                <p><b>Package:</b> ${company.package}</p>

                <p><b>Minimum CGPA:</b> ${company.cgpa}</p>

                <p><b>Eligible Branches:</b>
                    ${company.branches.join(", ")}
                </p>

                <p><b>Required Skills:</b> ${company.skills}</p>

                <p>
                    <span class="eligibility ${
                        isEligible ? "eligible" : "not-eligible"
                    }">
                        ${isEligible ? "Eligible" : "Not Eligible"}
                    </span>
                </p>

                <button
                    onclick="openModal(${company.id})"
                    ${!isEligible || alreadyApplied ? "disabled" : ""}>
                    ${
                        alreadyApplied
                        ? "Already Applied"
                        : isEligible
                            ? "Apply Now"
                            : "Not Eligible"
                    }
                </button>

            </div>
        `;
    });
}

// Open application form

function openModal(id) {

    const company = companies.find(c => c.id === id);

    if (!company) return;

    document.getElementById("companyId").value = company.id;
    document.getElementById("companyName").value = company.name;
    document.getElementById("jobRole").value = company.role;

    document.getElementById("appliedDate").value =
        new Date().toISOString().split("T")[0];

    document.getElementById("status").value = "Applied";
    document.getElementById("interviewDate").value = "";
    document.getElementById("notes").value = "";

    document.getElementById("applicationModal").style.display = "flex";
}

// Close modal

function closeModal() {
    document.getElementById("applicationModal").style.display = "none";
}

// Save application

document.getElementById("applicationForm")
.addEventListener("submit", function(e) {

    e.preventDefault();

    const companyId = Number(
        document.getElementById("companyId").value
    );

    const company = companies.find(c => c.id === companyId);

    if (!company) return;

    const alreadyApplied = applications.some(
        app => app.companyId === companyId
    );

    if (alreadyApplied) {
        alert("You have already applied to this company.");
        return;
    }

    const application = {
        id: Date.now(),
        companyId: companyId,
        company: company.name,
        role: company.role,
        appliedDate: document.getElementById("appliedDate").value,
        status: document.getElementById("status").value,
        interviewDate: document.getElementById("interviewDate").value,
        notes: document.getElementById("notes").value
    };

    applications.push(application);

    saveData();
    closeModal();
    updateDashboard();
    displayCompanies();
    displayApplications();

    alert("Application saved successfully!");
});

// Save data to browser

function saveData() {
    localStorage.setItem(
        "placementApplications",
        JSON.stringify(applications)
    );
}

// Display application records

function displayApplications() {

    const list = document.getElementById("applicationList");

    list.innerHTML = "";

    if (applications.length === 0) {
        list.innerHTML = `
            <tr>
                <td colspan="6">No applications added yet.</td>
            </tr>
        `;
        return;
    }

    applications.forEach(app => {

        list.innerHTML += `
            <tr>
                <td>${app.company}</td>

                <td>${app.role}</td>

                <td>${app.appliedDate}</td>

                <td>
                    <span class="status">${app.status}</span>
                </td>

                <td>${app.interviewDate || "Not Scheduled"}</td>

                <td>
                    <button onclick="editApplication(${app.id})">
                        Edit
                    </button>

                    <button class="delete-btn"
                        onclick="deleteApplication(${app.id})">
                        Delete
                    </button>
                </td>
            </tr>
        `;
    });
}

// Edit application

function editApplication(id) {

    const app = applications.find(a => a.id === id);

    if (!app) return;

    const newStatus = prompt(
        "Enter status: Applied, Shortlisted, Interview, Selected, Rejected",
        app.status
    );

    if (newStatus === null) return;

    const validStatuses = [
        "Applied",
        "Shortlisted",
        "Interview",
        "Selected",
        "Rejected"
    ];

    if (!validStatuses.includes(newStatus)) {
        alert("Invalid status!");
        return;
    }

    const newDate = prompt(
        "Enter interview date (YYYY-MM-DD), or leave blank:",
        app.interviewDate || ""
    );

    if (newDate === null) return;

    const newNotes = prompt("Update notes:", app.notes || "");

    if (newNotes === null) return;

    app.status = newStatus;
    app.interviewDate = newDate;
    app.notes = newNotes;

    saveData();
    updateDashboard();
    displayApplications();
    displayCompanies();
}

// Delete application

function deleteApplication(id) {

    if (!confirm("Are you sure you want to delete this application?")) {
        return;
    }

    applications = applications.filter(app => app.id !== id);

    saveData();
    updateDashboard();
    displayApplications();
    displayCompanies();
}

// Dashboard statistics

function updateDashboard() {

    document.getElementById("totalApps").textContent =
        applications.length;

    document.getElementById("interviews").textContent =
        applications.filter(
            app => app.status === "Interview" || app.interviewDate
        ).length;

    document.getElementById("selected").textContent =
        applications.filter(
            app => app.status === "Selected"
        ).length;

    document.getElementById("pending").textContent =
        applications.filter(
            app => ["Applied", "Shortlisted"].includes(app.status)
        ).length;
}

// Search and filters

document.getElementById("search")
    .addEventListener("input", displayCompanies);

document.getElementById("roleFilter")
    .addEventListener("change", displayCompanies);

document.getElementById("eligibilityFilter")
    .addEventListener("change", displayCompanies);

// Initialize application

displayCompanies();
displayApplications();
updateDashboard();
