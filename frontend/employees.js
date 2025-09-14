// employees.js

const API_BASE = "http://127.0.0.1:8000/api";
let selectedForm = null;
let currentFields = [];

// ✅ Get token from localStorage
function getToken() {
    return localStorage.getItem("access");
}

// ✅ Load all forms into the dropdown
async function loadForms() {
    try {
        const res = await axios.get(`${API_BASE}/forms/`, {
            headers: { Authorization: `Bearer ${getToken()}` },
        });
        const forms = res.data;
        const select = document.getElementById("form-select");
        select.innerHTML = '<option value="">-- Select Form --</option>';
        forms.forEach((form) => {
            const opt = document.createElement("option");
            opt.value = form.id;
            opt.innerText = form.name;
            select.appendChild(opt);
        });
    } catch (err) {
        console.error("Failed to load forms", err);
    }
}

// ✅ Load employee list for the selected form
async function loadEmployeeList(formId) {
    try {
        const res = await axios.get(`${API_BASE}/employees/?form_id=${formId}`, {
            headers: { Authorization: `Bearer ${getToken()}` },
        });
        const employees = res.data;
        const list = document.getElementById("employee-list");
        list.innerHTML = "";

        if (employees.length === 0) {
            list.innerHTML = "<p>No employees found.</p>";
            return;
        }

        employees.forEach((emp) => {
            const li = document.createElement("li");
            li.className = "list-group-item d-flex justify-content-between align-items-center";
            li.innerText = JSON.stringify(emp.field_values);

            const delBtn = document.createElement("button");
            delBtn.innerText = "Delete";
            delBtn.className = "btn btn-sm btn-danger ms-2";
            delBtn.onclick = () => deleteEmployee(emp.id, formId);

            li.appendChild(delBtn);
            list.appendChild(li);
        });
    } catch (err) {
        console.error("Failed to load employees", err);
    }
}

// ✅ Delete employee
async function deleteEmployee(id, formId) {
    if (!confirm("Are you sure you want to delete this employee?")) return;
    try {
        await axios.delete(`${API_BASE}/employees/${id}/`, {
            headers: { Authorization: `Bearer ${getToken()}` },
        });
        loadEmployeeList(formId);
    } catch (err) {
        console.error("Failed to delete employee", err);
    }
}

// ✅ Load form fields dynamically
document.getElementById("form-select").addEventListener("change", async (e) => {
    const formId = e.target.value;
    if (!formId) return;

    try {
        const res = await axios.get(`${API_BASE}/forms/${formId}/`, {
            headers: { Authorization: `Bearer ${getToken()}` },
        });
        selectedForm = res.data;
        currentFields = selectedForm.fields;

        const formContainer = document.getElementById("employee-form-fields");
        formContainer.innerHTML = "";

        currentFields.forEach((field) => {
            const div = document.createElement("div");
            div.className = "mb-3";
            div.innerHTML = `
                <label class="form-label">${field.label}</label>
                <input type="text" class="form-control" name="field_${field.id}" required>
            `;
            formContainer.appendChild(div);
        });

        loadEmployeeList(formId);
    } catch (err) {
        console.error("Failed to load form details", err);
    }
});


// ✅ Handle form submission
document.getElementById("employee-form").onsubmit = async (e) => {
    e.preventDefault();
    if (!selectedForm) return;

    const data = {
        form: selectedForm.id,
        field_values: currentFields.map((f) => ({
            field: f.id,
            value: document.querySelector(`[name=field_${f.id}]`).value,
        })),
    };

    // ✅ use improved block here
    try {
        await axios.post(`${API_BASE}/employees/`, data, {
            headers: { Authorization: `Bearer ${getToken()}` },
        });

        showMessage("Employee created successfully!", "success");

        e.target.reset();

        currentFields.forEach((f) => {
            const input = document.querySelector(`[name=field_${f.id}]`);
            if (input) input.value = "";
        });

        loadEmployeeList(selectedForm.id);

    } catch (err) {
        showMessage("Failed to create employee.", "error");
        console.error(err);
    }
};

// ✅ Show success/error messages
function showMessage(msg, type) {
    const el = document.getElementById("employee-form-message");
    el.innerText = msg;
    el.style.color = type === "success" ? "green" : "red";

    // Auto-hide after 3 seconds
    setTimeout(() => {
        el.innerText = "";
    }, 3000);
}

// ✅ Initialize
loadForms();
