# FirstGear Driving School Management System — API Contract

Base URL: `/api/v1` (`VITE_API_BASE_URL`, e.g. `http://localhost:8000/api/v1`)

## Conventions
- Plural lowercase resource URLs, `snake_case` JSON fields, `id` primary keys, `<table>_id` foreign keys.
- All monetary values are integer **paise** (₹1 = `100` paise).
- Dates: `YYYY-MM-DD`, Times: `HH:MM` (24-hour, IST `Asia/Kolkata`).
- Lists return `{ "items": [...], "total": n }` and accept `?search=&status=&page=&page_size=` plus module filters.
- Errors return `{ "detail": "...", "status_code": 400 }` (or `422` validation array `[{ "loc": ["body", "field"], "msg": "..." }]`).
- Authenticated endpoints require `Authorization: Bearer <access_token>`.

---

## 1. Auth & Profiles

### `POST /auth/register`
Public registration for `student` and `instructor` only (`admin` returns `403`).
```json
// Request
{
  "full_name": "Riya Chavan",
  "email": "riya@example.com",
  "phone": "9823098765",
  "password": "Password1",
  "role": "student"
}
// Response 201
{
  "id": 7,
  "full_name": "Riya Chavan",
  "email": "riya@example.com",
  "phone": "9823098765",
  "role": "student",
  "profile_completed": false,
  "learner_id": null,
  "instructor_id": null,
  "approval_status": null
}
```
Errors: `400 { "detail": "Email already registered" }`, `403 { "detail": "Admin registration not allowed" }`.

### `POST /auth/login`
```json
// Request
{ "email": "admin@firstgear.in", "password": "admin123" }
// Response 200
{
  "access_token": "<jwt>",
  "token_type": "bearer",
  "user": {
    "id": 1,
    "full_name": "Neha Deshpande",
    "email": "admin@firstgear.in",
    "phone": "9822011223",
    "role": "admin",
    "profile_completed": true,
    "learner_id": null,
    "instructor_id": null,
    "approval_status": null
  }
}
```

### `GET /auth/me` · `PUT /auth/me`
Returns/updates current authenticated `user` shape above.

### `GET /learners/me` · `POST /learners/me` · `PUT /learners/me`
Completes student profile after first login (`POST /learners/me`).
```json
// Request
{ "address": "Kothrud, Pune 411038", "course_id": 3 }
// Response 201
{ "id": 41, "user_id": 6, "name": "Riya Chavan", "course_id": 3, "status": "active" }
```

### `GET /instructors/me` · `POST /instructors/me` · `PUT /instructors/me`
Completes instructor profile (`approval_status` defaults to `"pending"`).
```json
// Request
{
  "gender": "male",
  "licence_number": "MH1220210078901",
  "experience_years": 4,
  "vehicle_types": ["car", "scooter"],
  "shift": "morning",
  "address": "Pashan, Pune"
}
// Response 201
{ "id": 12, "user_id": 8, "approval_status": "pending" }
```

---

## 2. Dashboard & Reports

### `GET /dashboard`
```json
{
  "active_learners": 36,
  "lessons_today": 8,
  "income_today": 512500,
  "income_month": 2735500,
  "dues_outstanding": 1853500,
  "open_enquiries": 8,
  "vehicles_off_road": 2,
  "pending_approvals": 1
}
```

### `GET /reports/summary?period=today|week|month&from=&to=`
Returns `{ "period", "start", "end", "total_income", "dues_total", "payments_count", "by_source": [{ "source", "amount" }], "by_method": [{ "method", "amount" }] }`.

### `GET /reports/income-by-course`
Returns `{ "items": [{ "course_id", "course", "amount", "learners" }] }`.

### `GET /reports/vehicle-costs`
Returns `{ "items": [{ "vehicle_id", "vehicle_number", "vehicle_type", "fuel_cost", "service_cost", "repair_cost", "total_cost", "lessons_completed" }] }`.

### `GET /reports/pass-rate`
Returns `{ "total_completed", "total_passed", "first_attempt_total", "first_attempt_passed", "first_attempt_rate", "overall_rate" }`.

### `GET /reports/enquiry-conversion`
Returns `{ "items": [{ "source", "total", "converted", "rate" }] }`.

### `GET /reports/breakdowns`
Returns `{ "items": [{ "vehicle_id", "vehicle_number", "count" }] }`.

---

## 3. Enquiries & Learners

### `GET, POST /enquiries` · `GET, PUT, DELETE /enquiries/{id}` · `POST /enquiries/{id}/convert`
```json
// POST /enquiries
{
  "name": "Karan Malhotra",
  "phone": "9823411101",
  "source": "call",
  "vehicle_interest": "car",
  "course_id": 3,
  "has_learner_licence": false,
  "preferred_time": "07:00",
  "pickup_location": "Baner",
  "follow_up_date": "2026-12-20",
  "notes": "Wants morning pickup"
}
```

### `GET, POST /learners` · `GET, PUT, DELETE /learners/{id}`
`GET /learners` supports `?search=&course_id=&status=&stage=&has_dues=&instructor_id=`.

### `GET /learners/{id}/history`
Returns `{ "items": [{ "id", "title", "subtitle", "time", "dotColor" }] }`.

### `GET, POST /learners/{id}/documents`
Payload: `{ "doc_type": "id_proof|address_proof|photo|learner_licence|other", "file_url": "...", "data_url": "..." }`.

### `POST /learners/{id}/enrollment-signature`
Payload: `{ "signature_data_url": "data:image/png;base64,..." }`.

### `POST /learners/{id}/share-link`
Response: `{ "share_token": "fg-aarav-2026" }`.

---

## 4. Courses

### `GET, POST /courses` · `PUT /courses/{id}`
```json
{ "id": 2, "name": "Car Learner", "fee": 750000, "total_lessons": 20, "lesson_duration": 45, "vehicle_type": "car" }
```

---

## 5. Instructors, Approvals, Leaves & Payroll

### `GET, POST /instructors` · `GET, PUT /instructors/{id}`
Supports `?approval_status=pending|approved|rejected&include_all=true`.

### `PUT /instructors/{id}/approve` · `PUT /instructors/{id}/reject`
Reject payload: `{ "reason": "Driving licence invalid" }`.

### `GET, POST /instructors/{id}/leaves`
Payload: `{ "start_date": "2026-12-19", "end_date": "2026-12-19", "reason": "Sick leave" }`.

### `GET /payroll?month=YYYY-MM` · `GET /payroll/{instructor_id}?month=YYYY-MM` · `PUT /payroll/{id}`
Update payload: `{ "status": "paid" }`.

---

## 6. Lessons & Progress

### `GET /lessons/availability?date=YYYY-MM-DD&course_id=&prefer_gender=`
Returns clash-free slots with available instructors & vehicles:
```json
{
  "items": [
    {
      "start_time": "07:00",
      "end_time": "07:45",
      "instructors": [{ "id": 1, "name": "Rajesh Shinde", "gender": "male" }],
      "vehicles": [{ "id": 1, "vehicle_number": "MH12 AB 1234", "model": "Maruti Swift (Dual)" }]
    }
  ],
  "total": 1
}
```

### `GET, POST /lessons` · `PUT, DELETE /lessons/{id}`
Conflict returns `400 { "detail": "Instructor already booked 07:00–07:45" }`.
Cancelling `< 3 hours` before start sets `is_late_cancel: true`.

### `GET, POST /lessons/{id}/feedback` · `GET /learners/{id}/progress` · `GET /public/progress/{token}`
Feedback payload:
```json
{ "instructor_id": 3, "skills": [{ "skill": "Hill start", "rating": 2 }], "comment": "Practice clutch bite point" }
```

---

## 7. Practice Tests & Licences

### `GET /practice-tests` · `GET /practice-tests/{id}` · `POST /practice-tests/{id}/attempts`
### `GET /practice-attempts?learner_id=` · `GET /practice-tests/readiness`
Readiness rule: last 3 attempts all `>= 80%`.

### `GET /licences` · `GET, PUT /licences/{learner_id}` · `GET, POST /rto-tests` · `PUT /rto-tests/{id}`
- `POST /rto-tests` with `test_type: "dl"` rejects with `400` if `test_date < ll_issue_date + 30 days` or LL expired.

---

## 8. Fleet: Vehicles, Papers, Services, Fuel, Breakdowns, Fines

- `GET, POST /vehicles` · `GET, PUT /vehicles/{id}`
- `GET, POST /vehicles/{id}/documents` (types: `insurance`, `puc`, `rc`, `fitness`, `permit`)
- `GET, POST /vehicles/{id}/services`
- `GET, POST /vehicles/{id}/fuel-logs`
- `GET, POST /breakdowns` · `PUT /breakdowns/{id}` · `POST /breakdowns/{id}/reassign` (`{ "assignments": [{ "lesson_id", "new_vehicle_id" }] }`)
- `GET, POST /fines` · `PUT /fines/{id}` (auto-matches running lesson by `vehicle_id`, `fine_date`, `fine_time`)

---

## 9. Payments, Invoices (GST) & Dues

- `GET, POST /payments`
- `GET, POST /invoices` · `GET /invoices/{id}`
  - GST (`18%`) applies only to items with `gst_applicable: true`; government licence fees have `gst_applicable: false`.
- `GET /dues` (returns unpaid invoice balances with `due_before_test` flag).

---

## 10. Notifications & Settings

- `GET /notifications` · `PUT /notifications/{id}/read` · `PUT /notifications/read-all`
- `GET, PUT /settings` · `GET, POST /users`
