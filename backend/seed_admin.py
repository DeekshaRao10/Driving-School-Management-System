from getpass import getpass

from app.database.connection import SessionLocal
from app.models.user import User
from app.core.security import hash_password


db = SessionLocal()

try:
    email = input("Enter admin email: ").strip().lower()

    existing_admin = db.query(User).filter(
        User.email == email
    ).first()

    if existing_admin:
        print("An account with this email already exists.")
    else:
        name = input("Enter admin name: ").strip()
        phone = input("Enter admin phone: ").strip()
        password = getpass("Enter admin password: ")

        admin = User(
            name=name,
            email=email,
            phone=phone,
            hashed_password=hash_password(password),
            role="admin",
            is_active=True,
            is_approved=True
        )

        db.add(admin)
        db.commit()

        print("Admin account created successfully!")

except Exception as error:
    db.rollback()
    print("Error creating admin:", error)

finally:
    db.close()