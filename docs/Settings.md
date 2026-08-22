# GlobeTrotter — Settings Page

## 1. Overview

The Settings page (`/settings`) is the user-facing account management screen.  
It is accessible from the sidebar **Settings** item on all authenticated pages.

### Sections

| Tab | Purpose |
|---|---|
| **Profile** | Edit name, email, phone, city, country, avatar |
| **Security** | Change password with strength indicator |
| **Notifications** | Toggle email/push notification types |
| **Preferences** | Language, currency, date format, distance unit |
| **Danger Zone** | Sign out all sessions, delete account |

---

## 2. Route

```text
GET /settings
```

Protected — requires an authenticated session. Rendered inside `AppLayout`.

---

## 3. Component Structure

```text
Settings.jsx
 ├── Toast                  (inline feedback)
 ├── SettingsCard            (reusable section wrapper)
 ├── Toggle                  (notification switches)
 ├── DangerButton            (red-tinted actions)
 └── Tabs (sidebar)
      ├── Profile tab
      ├── Security tab
      ├── Notifications tab
      ├── Preferences tab
      └── Danger Zone tab
```

---

## 4. API Calls

### 4.1 Update Profile

```http
PATCH /api/v1/users/me
Content-Type: application/json

{
  "first_name": "Alex",
  "last_name": "Johnson",
  "email": "alex@example.com",
  "phone_number": "+1234567890",
  "city": "New York",
  "country": "USA"
}
```

**Response `200`:**

```json
{ "success": true, "data": { "id": "uuid", ... } }
```

---

### 4.2 Change Password

```http
POST /api/v1/auth/change-password
Content-Type: application/json

{
  "currentPassword": "OldPass123!",
  "newPassword": "NewPass456!"
}
```

**Response `200`:**

```json
{ "success": true, "data": { "message": "Password updated successfully" } }
```

**Errors:**

```text
401 INVALID_CREDENTIALS  — current password incorrect
400 VALIDATION_ERROR     — new password too short / invalid
```

---

### 4.3 Save Notification Preferences

> Backend endpoint to be implemented as part of the Preferences module.

```http
PATCH /api/v1/users/me/preferences
Content-Type: application/json

{
  "trip_reminders": true,
  "budget_alerts": true,
  "new_destinations": false,
  "weekly_digest": true
}
```

---

### 4.4 Save Preferences

```http
PATCH /api/v1/users/me/preferences
Content-Type: application/json

{
  "language": "en",
  "currency": "USD",
  "date_format": "MM/DD/YYYY",
  "distance_unit": "km"
}
```

---

### 4.5 Delete Account

```http
DELETE /api/v1/users/me
```

**Response `204 No Content`**

Behaviour:
- Logs the user out.
- Navigates to `/login`.
- Backend should cascade-delete: trips → stops → activities → expenses → shares → saved destinations.

---

## 5. State

| State variable | Type | Description |
|---|---|---|
| `profile` | object | Controlled form state for name/email/phone/city/country |
| `avatarPreview` | string \| null | Object URL for the locally chosen avatar image |
| `passwords` | object | `{ current, next, confirm }` |
| `showPw` | object | `{ current, next, confirm }` — toggles visibility |
| `notifs` | object | Four boolean notification toggles |
| `prefs` | object | Language, currency, date format, distance unit |
| `activeTab` | string | Which sidebar section is shown |
| `deleteConfirm` | string | Must equal `"DELETE"` to enable deletion |
| `toast` | object | `{ message, type }` — auto-clears after 3 s |

---

## 6. Design Tokens Used

All styling follows the GlobeTrotter design system defined in `docs/Design.md`.

| Token | Value | Usage |
|---|---|---|
| `--color-primary` | `#0F4C5C` | Active nav, buttons, focus rings |
| `--color-secondary` | `#2A9D8F` | Secondary actions |
| `--color-accent` | `#F26B5B` | Danger actions |
| `--color-error` | `#DC2626` | Error toasts, delete zone |
| `--color-success` | `#16A34A` | Success toasts |
| `--color-background` | `#F8FAF9` | Page background |
| `--color-surface` | `#FFFFFF` | Cards |
| `--color-border` | `#E5E7EB` | Dividers, inputs |
| `shadow-soft` | `0 4px 18px rgba(15,76,92,0.08)` | Card elevation |

Typography uses **Inter** (set globally in `index.css`).

---

## 7. Password Strength Logic

The indicator bar shows 1–4 levels based on four criteria:

| Level | Criteria met |
|---|---|
| 1 (red) | Length ≥ 8 |
| 2 (amber) | + uppercase letter |
| 3 (gold) | + a digit |
| 4 (green) | + a special character |

---

## 8. Danger Zone Flow

```text
User types "DELETE"
       ↓
Delete button becomes enabled
       ↓
User clicks "Delete My Account"
       ↓
DELETE /api/v1/users/me
       ↓
logout() called
       ↓
Navigate to /login
```

---

## 9. Files Changed / Created

| File | Change |
|---|---|
| `frontend/src/pages/Settings.jsx` | **[NEW]** — full Settings page |
| `frontend/src/App.jsx` | Added `import Settings` + `/settings` route |
| `frontend/src/components/layout/AppLayout.jsx` | Settings nav item now navigates to `/settings` and shows active state |
| `docs/Settings.md` | **[NEW]** — this document |

---

## 10. Future Enhancements

- Avatar upload via `POST /api/v1/users/me/avatar` (multipart).
- Two-factor authentication section.
- Connected accounts (Google, GitHub OAuth).
- Privacy settings (public profile toggle, share visibility).
- Export data (download all trip data as JSON/PDF).
