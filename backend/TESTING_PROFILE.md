# Profile Update Testing Guide

## Step 1: Test Database Connection
Open browser and go to:
`http://localhost/musclehub/test_db.php`

Should show all users in database with their IDs, usernames, and emails.

## Step 2: Test Profile Update Query
Open browser and go to:
`http://localhost/musclehub/test_profile_update.php`

This will:
1. Get current user data (ID 2 - sarah_johnson)
2. Update with test data
3. Verify the update worked
4. Return before/after comparison

If `"update_worked": true`, database updates are working.

## Step 3: Test App Flow

### Login:
1. Open app
2. Login with:
   - Email: `sarah@example.com`
   - Password: `password123`
3. Check Android Logcat for: `PROFILE_INIT: Retrieved userId from SharedPreferences: 2`
   - If it shows "1" instead of "2", the SharedPreferences isn't saving correctly
   - If it shows "null" or empty, login isn't saving the user ID

### Edit Profile:
1. Go to Profile Settings
2. Change Full Name from "Sarah Johnson" to "Sarah Updated Test"
3. Change Email from "sarah@example.com" to "sarah.updated.test@example.com"
4. Click "Save Changes"

### Check Logs:
**Android Logcat** (in Android Studio):
- Look for lines starting with "PROFILE_SAVE"
- Should show: `Saving: ID=2, Name=Sarah Updated Test, Email=sarah.updated.test@example.com`
- Should show: `Save successful, reloading profile data`

**PHP Error Log** (`C:\xampp\apache\logs\error.log`):
- Should show: `Profile API Request: Raw input = {"id":"2","full_name":"Sarah Updated Test","email":"sarah.updated.test@example.com"}`
- Should show: `Profile API: Updated user ID=2, username=Sarah Updated Test, email=sarah.updated.test@example.com`
- Should show: `Profile API: Verified in DB: username=Sarah Updated Test, email=sarah.updated.test@example.com`

### Verify in UI:
- Profile page should reload automatically
- Full Name field should now show "Sarah Updated Test"
- Email field should now show "sarah.updated.test@example.com"

### Exit and Re-enter:
1. Click back button to exit profile
2. Go to Profile Settings again
3. Fields should still show the updated values

## Troubleshooting:

If values don't update:
1. **Check userId**: Is it "2" not "1"? If "1", login isn't saving properly
2. **Check raw input log**: Is the data being sent to PHP correctly?
3. **Check database directly**: 
   ```sql
   SELECT id, username, email FROM users WHERE id = 2;
   ```
   Run in phpMyAdmin to see actual database values

4. **Check email unique constraint**: If using an email that already exists (for another user), it will fail
