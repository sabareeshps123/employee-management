const API_BASE = 'http://127.0.0.1:8080/api';

function getToken() {
    return localStorage.getItem('access');
}

// Field types
const FIELD_TYPES = [
    { value: 'text', label: 'Text' },
    { value: 'number', label: 'Number' },
    { value: 'date', label: 'Date' },
    { value: 'password', label: 'Password' },
    { value: 'email', label: 'Email' },
    { value: 'textarea', label: 'Textarea' },
];

let fields = [];

function renderFields() {
    const list = document.getElementById('fields-list');
    list.innerHTML = '';
    fields.forEach((field, idx) => {
        const div = document.createElement('div');
        div.className = 'field-row';
        div.innerHTML = `
            <input type="text" placeholder="Label" value="${field.label}" onchange="fields[${idx}].label=this.value">
            <select onchange="fields[${idx}].field_type=this.value">
                ${FIELD_TYPES.map(ft => `<option value="${ft.value}" ${ft.value===field.field_type?'selected':''}>${ft.label}</option>`).join('')}
            </select>
            <label><input type="checkbox" ${field.required?'checked':''} onchange="fields[${idx}].required=this.checked"> Required</label>
            <button type="button" onclick="removeField(${idx})">Remove</button>
            <button type="button" onclick="moveField(${idx},-1)">↑</button>
            <button type="button" onclick="moveField(${idx},1)">↓</button>
        `;
        list.appendChild(div);
    });
}

window.removeField = function(idx) {
    fields.splice(idx, 1);
    renderFields();
};

window.moveField = function(idx, dir) {
    const newIdx = idx + dir;
    if (newIdx < 0 || newIdx >= fields.length) return;
    [fields[idx], fields[newIdx]] = [fields[newIdx], fields[idx]];
    renderFields();
};

document.getElementById('add-field-btn').onclick = () => {
    fields.push({ label: '', field_type: 'text', required: false });
    renderFields();
};

document.getElementById('form-template-form').onsubmit = async (e) => {
    e.preventDefault();
    const name = document.getElementById('form-name').value;
    const description = document.getElementById('form-description').value;
    const msg = document.getElementById('form-builder-message');

    if (!name || fields.length === 0) {
        msg.innerText = 'Form name and at least one field are required.';
        msg.style.color = 'red';
        return;
    }

    try {
        await axios.post(`${API_BASE}/forms/templates/`, {
            name,
            description,
            fields: fields.map((f, i) => ({...f, order: i}))
        }, {
            headers: { Authorization: `Bearer ${getToken()}` }
        });

        // ✅ Success message in green
        msg.innerText = 'Form template saved!';
        msg.style.color = 'green';

        // ✅ Clear inputs
        document.getElementById('form-name').value = '';
        document.getElementById('form-description').value = '';

        // ✅ Clear fields
        fields = [];
        renderFields();
        loadTemplates();

        // ✅ Hide message after 3s
        setTimeout(() => {
            msg.innerText = '';
        }, 3000);

    } catch {
        msg.innerText = 'Failed to save form template.';
        msg.style.color = 'red';
    }
};

async function loadTemplates() {
    try {
        const res = await axios.get(`${API_BASE}/forms/templates/`, {
            headers: { Authorization: `Bearer ${getToken()}` }
        });
        const list = document.getElementById('form-templates-list');
        list.innerHTML = '';
        res.data.forEach(t => {
            const li = document.createElement('li');
            li.innerText = `${t.name} (${t.fields.length} fields)`;
            list.appendChild(li);
        });
    } catch {
        document.getElementById('form-templates-list').innerHTML = '<li>Failed to load templates.</li>';
    }
}

renderFields();
loadTemplates();
