
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.core.dependencies import require_approved_instructor
from app.models.user import User
from app.models.lesson import Lesson
from app.schemas.progress import LessonProgressUpdate

router = APIRouter(
    prefix="/progress",
    tags=["Lesson Progress"]
)


@router.put("/lessons/{lesson_id}")
def update_lesson_progress(
    lesson_id: int,
    progress_data: LessonProgressUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_approved_instructor)
):
    if not current_user.instructor_id:
        raise HTTPException(
            status_code=400,
            detail="Complete your instructor profile first"
        )

    lesson = db.query(Lesson).filter(
        Lesson.id == lesson_id,
        Lesson.instructor_id == current_user.instructor_id
    ).first()

    if not lesson:
        raise HTTPException(
            status_code=404,
            detail="Assigned lesson not found"
        )

    if lesson.status in ["cancelled", "late_cancelled"]:
        raise HTTPException(
            status_code=400,
            detail="Cannot update progress for a cancelled lesson"
        )

    if progress_data.status not in ["scheduled", "completed"]:
        raise HTTPException(
            status_code=400,
            detail="Status must be scheduled or completed"
        )

    lesson.notes = progress_data.notes
    lesson.status = progress_data.status

    db.commit()
    db.refresh(lesson)

    return {
        "message": "Lesson progress updated successfully",
        "lesson_id": lesson.id,
        "status": lesson.status,
        "notes": lesson.notes
    }
