
from decimal import Decimal

from app.database.connection import SessionLocal
from app.models.course import Course


courses = [
    {
        "name": "Two-Wheeler",
        "fee": Decimal("3500.00"),
        "total_lessons": 10,
        "lesson_duration": 30
    },
    {
        "name": "Car Learner",
        "fee": Decimal("7500.00"),
        "total_lessons": 20,
        "lesson_duration": 45
    },
    {
        "name": "Car + Licence",
        "fee": Decimal("10500.00"),
        "total_lessons": 20,
        "lesson_duration": 45
    },
    {
        "name": "Refresher",
        "fee": Decimal("700.00"),
        "total_lessons": None,
        "lesson_duration": 60
    }
]


db = SessionLocal()

try:
    for course_data in courses:
        existing_course = db.query(Course).filter(
            Course.name == course_data["name"]
        ).first()

        if not existing_course:
            db.add(Course(**course_data))

    db.commit()
    print("Courses added successfully!")

except Exception as error:
    db.rollback()
    print("Error adding courses:", error)

finally:
    db.close()
