from time import perf_counter

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.db.database import get_db
from app.models.transformation import Transformation
from app.models.user import User
from app.schemas.transformation import TransformRequest, TransformResponse
from app.services.hybrid_engine import run_hybrid_engine, serialize_payload

router = APIRouter(
    prefix="/transform",
    tags=["Transformation"]
)


@router.post("/", response_model=TransformResponse)
def transform_swift(
    data: TransformRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    start_time = perf_counter()
    result = run_hybrid_engine(data.swift_message)
    processing_time_ms = int((perf_counter() - start_time) * 1000)

    transformation = Transformation(
        input_mt103=data.swift_message,
        output_xml=result["xml_output"],
        confidence_score=result["confidence_score"],
        status=result["status"],
        parsed_data_json=serialize_payload(result["parsed_data"]),
        signals_json=serialize_payload(result["signals"]),
        processing_time_ms=processing_time_ms,
        user_id=current_user.id,
    )
    db.add(transformation)
    db.commit()
    db.refresh(transformation)

    return {
        "id": transformation.id,
        "status": transformation.status,
        "confidence_score": transformation.confidence_score or 0.0,
        "parsed_data": result["parsed_data"],
        "signals": result["signals"],
        "xml_output": transformation.output_xml or "",
        "processing_time_ms": transformation.processing_time_ms,
        "created_at": transformation.created_at,
    }


@router.post("/upload", response_model=TransformResponse)
def transform_file(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if not file.filename.lower().endswith(".txt"):
        raise HTTPException(status_code=400, detail="Only .txt files are supported")

    content = file.file.read()
    swift_message = content.decode("utf-8", errors="ignore")
    start_time = perf_counter()
    result = run_hybrid_engine(swift_message)
    processing_time_ms = int((perf_counter() - start_time) * 1000)

    transformation = Transformation(
        input_mt103=swift_message,
        output_xml=result["xml_output"],
        confidence_score=result["confidence_score"],
        status=result["status"],
        parsed_data_json=serialize_payload(result["parsed_data"]),
        signals_json=serialize_payload(result["signals"]),
        processing_time_ms=processing_time_ms,
        user_id=current_user.id,
    )
    db.add(transformation)
    db.commit()
    db.refresh(transformation)

    return {
        "id": transformation.id,
        "status": transformation.status,
        "confidence_score": transformation.confidence_score or 0.0,
        "parsed_data": result["parsed_data"],
        "signals": result["signals"],
        "xml_output": transformation.output_xml or "",
        "processing_time_ms": transformation.processing_time_ms,
        "created_at": transformation.created_at,
    }