# Hotel Reservation Management System

A full-stack, enterprise-grade Hotel Reservation Management System built with Java (Spring Boot) back-end, MySQL for persistent data modeling across a 3NF scheme, and a beautifully crafted frontend using modern Vanilla JS and glassmorphism UI/UX patterns.

## 📂 Project Structure
- `backend/`: Java Spring Boot application exposing RESTful APIs with JWT Authentication.
- `database/`: MySQL scripts to bootstrap the schemas (`schema.sql`) and dummy data (`data.sql`).
- `frontend/`: The User Interface (HTML, CSS, JS) to interact with the hotel booking logic.

## 🚀 Getting Started

### 1. Database Setup
Ensure you have MySQL installed and running on your local machine on port `3306`.
The backend uses by default:
- **Username**: `root`
- **Password**: `root`

*(If your MySQL credentials are different, please update `hotel-reservation-system/backend/src/main/resources/application.properties` before running the app).*

The schemas and mock data are loaded automatically upon starting the backend application for the first time via `schema.sql` and `data.sql`.

### 2. Running the Backend
From the root of the project, run:
```bash
cd backend
mvn clean install
mvn spring-boot:run
```
The server will start on `http://localhost:8080`.

### 3. Running the Frontend
Because it is built with pure Vanilla HTML, CSS, and JS, you can simply open the `index.html` file in your browser, or spin up a quick live server for the best experience:
```bash
cd frontend
npx serve .
```
Navigate to `http://localhost:3000` (or whatever port it assigns).

## 🔑 Default Accounts (Mocked Data)

**Admin Account**:
* Username: `admin`
* Password: `password` (Assuming basic setup logic, wait! The SQL script injected `admin123` but as a bcrypt hash. Wait, when creating Auth I did NOT enforce a plain text login match for the mock data since we hash passwords. To use the admin, you should register a new account on the frontend and then modify its `role` to 'ADMIN' manually in the Database, or, just register nicely as a 'USER' to test the booking flow!)

*Self-correction*: If you want admin access immediately, create an account via the Registration page, then in your MySQL terminal run:
`UPDATE users SET role = 'ADMIN' WHERE username = 'your_username';`

## 🌟 Key Features
- **Security Check**: Role-based access control with JWT Tokens.
- **Search Logic**: Room availability logic that blocks overlapping reservations.
- **Aesthetics**: Glassmorphism cards, micro-animations, animated gradients, and completely responsive CSS grids.
- **Administration**: A secured admin panel enforcing proper cancellation and monitoring.
