# MuscleHub API Documentation

## Overview
This document describes the PHP APIs for the MuscleHub fitness application, including user signup and profile fetching for the dashboard homepage.

---

## 1. Signup API

### Endpoint
```
POST /signup.php
```

### Request Headers
```
Content-Type: application/json
```

### Request Body
```json
{
  "username": "john_anderson",
  "email": "john@example.com",
  "password": "password123"
}
```

### Required Fields
- `username` (string): Unique username for the account
- `email` (string): Valid email address
- `password` (string): Minimum 6 characters

### Response (Success)
```json
{
  "success": true,
  "message": "Signup successful!"
}
```

### Response (Error)
```json
{
  "success": false,
  "message": "Email already exists."
}
```

### Error Messages
- "All fields are required." - Missing required fields
- "Invalid email format." - Email is not valid
- "Password must be at least 6 characters." - Password too short
- "Email already exists." - Email already registered
- "Username already exists." - Username already registered
- "Database error: ..." - Database connection error

---

## 2. Fetch Profile API

### Endpoint
```
GET /fetch_profile_api.php
```

### Query Parameters (at least one required)
- `id` (integer): User ID
- `email` (string): User email address
- `username` (string): User username

### Examples
```
GET /fetch_profile_api.php?id=1
GET /fetch_profile_api.php?email=john@example.com
GET /fetch_profile_api.php?username=john_anderson
```

### Response (Success)
```json
{
  "success": true,
  "message": "Profile fetched successfully",
  "data": {
    "id": "1",
    "username": "john_anderson",
    "full_name": "John Anderson",
    "email": "john@example.com",
    "profile_picture": "uploads/profile_pictures/profile_001.jpg",
    "profile_image": null,
    "bio": "Fitness enthusiast",
    "phone": null,
    "age": 28,
    "height": "5.90",
    "weight": "185.00",
    "gender": "Male",
    "created_at": "2026-01-09 10:00:00",
    "updated_at": "2026-01-09 10:00:00"
  }
}
```

### Response (Not Found)
```json
{
  "success": false,
  "message": "User not found",
  "data": null
}
```

### Response (Missing Parameters)
```json
{
  "success": false,
  "message": "User ID, email, or username is required",
  "data": null
}
```

### HTTP Status Codes
- `200` - Success
- `400` - Bad request (missing parameters)
- `404` - User not found
- `405` - Invalid request method
- `500` - Server error

---

## 3. Database Schema

### Users Table
```sql
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(255) NOT NULL UNIQUE,
    full_name VARCHAR(255),
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    profile_picture VARCHAR(255) DEFAULT NULL,
    profile_image VARCHAR(255) DEFAULT NULL,
    bio TEXT DEFAULT NULL,
    phone VARCHAR(20) DEFAULT NULL,
    age INT DEFAULT NULL,
    height DECIMAL(5,2) DEFAULT NULL,
    weight DECIMAL(5,2) DEFAULT NULL,
    gender VARCHAR(20) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### Sessions Table
```sql
CREATE TABLE sessions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    token VARCHAR(255) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

---

## 4. Sample Users (Seeded Data)

| Username | Full Name | Email | Password | Bio | Age | Height | Weight | Gender |
|----------|-----------|-------|----------|-----|-----|--------|--------|--------|
| john_anderson | John Anderson | john@example.com | password123 | Fitness enthusiast | 28 | 5.9 | 185 | Male |
| sarah_johnson | Sarah Johnson | sarah@example.com | password123 | Building strength | 25 | 5.6 | 135 | Female |
| mike_smith | Mike Smith | mike@example.com | password123 | Gym lover | 32 | 6.0 | 200 | Male |

---

## 5. Integration with Android Dashboard

### DashboardActivity - Fetch Profile on Load

Add the following to fetch user profile when the dashboard loads:

```java
// Fetch user profile from API
private void loadUserProfile(String userId) {
    String url = "http://your-server/musclehub/fetch_profile_api.php?id=" + userId;
    
    // Using your HTTP client (Retrofit, OkHttp, etc.)
    // Display profile picture in iv_user_avatar
    // Display name in tv_user_name
    // Display email in tv_user_email
}
```

### Example cURL Request
```bash
curl -X GET "http://localhost/musclehub/fetch_profile_api.php?id=1"
```

### Example JavaScript/Fetch
```javascript
fetch('http://localhost/musclehub/fetch_profile_api.php?id=1')
  .then(response => response.json())
  .then(data => {
    if (data.success) {
      console.log('User Profile:', data.data);
      // Update dashboard UI with profile data
      document.getElementById('user_name').textContent = data.data.full_name;
      document.getElementById('user_email').textContent = data.data.email;
      document.getElementById('user_avatar').src = data.data.profile_picture;
    }
  })
  .catch(error => console.error('Error:', error));
```

---

## 6. Setup Instructions

1. **Create Database**:
   ```bash
   mysql -u root -p musclehub < create_users_table.sql
   ```

2. **Verify Config Connection**:
   Edit `config.php` with your database credentials

3. **Test APIs**:
   Use the JSON test files to verify endpoints:
   - `test_signup.json` - Test signup endpoint
   - `test_fetch_profile.json` - Test profile fetch endpoint

4. **Update Android App**:
   Modify `DashboardActivity.java` to call `fetch_profile_api.php` and populate the user profile card

---

## 7. Security Considerations

- Passwords are hashed using `PASSWORD_BCRYPT`
- All queries use prepared statements to prevent SQL injection
- Email and username fields have UNIQUE constraints
- Consider adding authentication tokens for profile fetch (optional)
- Validate all input on both client and server side

---

## 8. Files Modified/Created

- ✅ `create_users_table.sql` - Updated schema
- ✅ `signup.php` - Enhanced error handling
- ✅ `fetch_profile_api.php` - New profile fetch endpoint
- ✅ `test_signup.json` - Updated test cases
- ✅ `test_fetch_profile.json` - New profile test cases
- 📝 `API_DOCUMENTATION.md` - This file
