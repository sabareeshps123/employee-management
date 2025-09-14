# Employee Management System

A full-stack Employee Management System with:
- Django REST API backend (JWT authentication, dynamic forms, employee CRUD)
- Plain HTML, CSS, JavaScript frontend (with Axios)

## Features
- **Authentication:** Register, login, profile, change password (JWT-based)
- **Dynamic Form Builder:** Create forms with custom fields (text, number, date, etc.)
- **Employee Management:** Create, list, search, and delete employees using dynamic forms
- **REST API:** All features accessible via documented API (see Postman collection)

### Detailed Modules
- **Form Builder:**  
  Create dynamic forms with different field types and view all currently created forms.  

- **Employee:**  
  Select a form, fill in its details to create a new entry, and view all submitted data for that form in a list below. Each record also includes a delete option.  

- **User Profile:**  
  The top-right menu shows the logged-in user’s username as a dropdown. From here, users can:  
  - View their profile details  
  - Change their password  
  - Logout  

## Project Structure
```
projectx/
├── authentication/      # Django app for user auth
├── employees/           # Django app for employee CRUD
├── forms/               # Django app for dynamic forms
├── ems_backend/         # Django project settings and URLs
├── frontend/            # HTML, CSS, JS frontend
│   ├── index.html       # Login, register, profile
│   ├── dashboard.html   # After Login
│   ├── form_builder.html# Dynamic form builder UI
│   ├── employees.html   # Employee management UI
│   ├── styles.css       # Shared styles
│   ├── auth.js          # Auth logic
│   ├── form_builder.js  # Form builder logic
│   └── employees.js     # Employee logic
├── EmployeeManagementSystem.postman_collection.json # API docs
└── README.md            # This file
```

## How to Run
1. **Clone the repo and enter the directory**
2. **Set up Python virtual environment:**
   ```bash
   python -m venv venv
   venv\Scripts\activate
   ```
3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```
4. **Apply migrations:**
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   ```
5. **Create a superuser (optional):**
   ```bash
   python manage.py createsuperuser
   ```
6. **Run the backend server:**
   ```bash
   python manage.py runserver 8080
   ```
7. **Run the frontend server:**
   ```bash
   cd frontend
   python3 -m http.server 8081
   ```
8. **Open in browser:**
   - [http://127.0.0.1:8081/index.html](http://127.0.0.1:8081/index.html) (Login/Register)
   - [http://127.0.0.1:8081/form_builder.html](http://127.0.0.1:8081/form_builder.html) (Form Builder)
   - [http://127.0.0.1:8081/employees.html](http://127.0.0.1:8081/employees.html) (Employee Management)

## API Documentation
- Import `EmployeeManagementSystem.postman_collection.json` into Postman for ready-to-use API requests.

## Notes
- The frontend expects the backend at `http://127.0.0.1:8080/`.
- JWT tokens are stored in browser local storage after login.
- CORS is enabled for local development.

---

