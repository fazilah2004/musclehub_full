# MuscleHub Full Stack

Combined repository containing the MuscleHub web application, Android frontend, and PHP/MySQL backend.

## Project Structure

- [`website/`](./website) — React + Vite web application
- [`frontend/`](./frontend) — Android application (Java / Gradle)
- [`backend/`](./backend) — PHP REST API backend with MySQL schema

## Notes

- Install dependencies for the web app inside `website/` using `npm install` and run with `npm run dev`.
- Configure database credentials in `backend/config.php` and import `backend/create_users_table.sql`.
- Open `frontend/` in Android Studio to build and run the Android app (a local `local.properties` file will be generated automatically).
