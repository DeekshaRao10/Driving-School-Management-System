# Driving School Management System

## New learner and billing flows

- **Enquiries:** Visitors can submit an enquiry without an account. An admin chooses a course and marks it converted; the API creates the learner and linked student login in one transaction. If no password is supplied, a temporary password is generated and returned once to the admin. Share it securely with the learner.
- **Document uploads:** Students can upload PDF, PNG, or JPEG files up to 10 MB. Files are stored under `UPLOAD_DIRECTORY` (default: `backend/uploads`) with generated names; downloads require the owning student or an admin. Keep this directory on persistent, access-controlled storage in deployments.
- **Razorpay:** Student checkout creates Razorpay orders on the server and verifies checkout signatures before marking payments paid. This application accepts only Razorpay test keys (`rzp_test_...`); configure test credentials before checkout. No card or payment secrets are stored by this app.
- **GST invoices:** Each paid payment gets a numbered invoice and downloadable PDF receipt. GST is added to the entered base amount using `GST_RATE_PERCENT` (default 18%). Invoice party details are snapshots at issue time.

## Configuration

Copy `backend/.env.example` to `backend/.env` and set the database URL, a strong JWT secret, and Razorpay test key credentials. Configure `GST_RATE_PERCENT`, `BUSINESS_NAME`, `BUSINESS_GSTIN`, and `BUSINESS_ADDRESS` for the school. The invoice calculation uses a single configured GST rate; verify tax registration, rate, place-of-supply treatment, and invoice particulars with your tax professional before production use.

Set `VITE_API_URL` in `frontend/.env` to the backend API root (defaults to `http://localhost:8000/api/v1`). After installing backend dependencies, apply the database migration with `alembic upgrade head` from the `backend` directory. Run the API with `uvicorn app.main:app --reload` from that directory and the UI with `npm run dev` from `frontend`.

The admin account can be seeded with `backend/seed_admin.py`; add courses with `backend/seed_courses.py`. An admin needs at least one course for enquiry conversion. Student accounts created by conversion are connected to the learner profile automatically.