# Enquiries, documents, and payments

All endpoints are under `/api/v1`. Authenticated requests use
`Authorization: Bearer <access_token>`.

## Public homepage

- `GET /public/info` returns public inventory counts for cars, scooters,
  instructors, and courses, plus the lesson-hours display string.
- `GET /public/courses` returns `{"items":[...],"total":n}`. Each course
  includes its name, fee, lesson count and duration, display vehicle type, and
  public inclusions. These endpoints require no authentication.

## Enquiries

- `POST /enquiries` is public and creates an enquiry.
- `GET /enquiries` requires an admin token.
- `PUT /enquiries/{id}/status` requires an admin token. Normal status changes
  use `{"status":"contacted"}` (or another supported status). Converting also
  requires `course_id`, for example `{"status":"converted","course_id":1}`.
  `initial_password` can optionally be supplied (minimum 8 characters);
  otherwise a temporary password is generated. Conversion creates the learner
  and linked student login atomically. The response includes `learner_id` and
  `temporary_password`; the generated password is not stored in plaintext and
  is returned only by the conversion response. An enquiry needs an email.

## Learner documents

- `POST /learner-documents/upload` accepts `multipart/form-data` fields
  `document_type` and `file`. Admin uploads also require `learner_id`; student
  uploads are automatically associated with their own learner profile.
- Accepted files are PDF, PNG, or JPEG, up to `MAX_DOCUMENT_SIZE_BYTES`
  (10 MiB by default). Files are stored under `UPLOAD_DIRECTORY` with generated
  storage names.
- `GET /learner-documents/learner/{learner_id}` and
  `GET /learner-documents/{document_id}/file` permit admins and the owning
  student only. Existing metadata-only records have no downloadable file.

## Student payments and GST receipts

- `POST /payments/razorpay/order` (student) accepts `{"amount": 1000.00}`,
  where `amount` is the base amount before tax and cannot exceed the outstanding
  balance. It creates or reuses a pending order and returns the Razorpay order,
  INR paise amount, public test key ID, and GST figures.
- `POST /payments/razorpay/verify` (student) accepts Razorpay's
  `razorpay_order_id`, `razorpay_payment_id`, and `razorpay_signature`.
  The payment is marked paid only after the server verifies the signature.
- GST is calculated as `round_half_up(base_amount * GST_RATE_PERCENT / 100, 2)`
  and added to the checkout total. The default rate is 18%. School name, GSTIN,
  and address are configured through `BUSINESS_NAME`, `BUSINESS_GSTIN`, and
  `BUSINESS_ADDRESS`.
- `GET /payments/student/{payment_id}/receipt.pdf` (owning student) and
  `GET /payments/{payment_id}/receipt.pdf` (admin) download a PDF receipt or
  tax invoice for a paid payment.

Razorpay credentials must be test credentials with a key ID beginning `rzp_test_`;
live keys are rejected. Set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in the
backend environment. Run `alembic upgrade head` before starting the updated API.