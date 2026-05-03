from sqlalchemy import Column, Integer, Text, Float, ForeignKey, DateTime, String
from sqlalchemy.sql import func
from app.db.database import Base


class Transformation(Base):
    __tablename__ = "transformations"

    id = Column(Integer, primary_key=True, index=True)

    input_mt103 = Column(Text, nullable=False)
    output_xml = Column(Text, nullable=True)

    confidence_score = Column(Float, nullable=True)
    status = Column(String, nullable=False, default="success")

    parsed_data_json = Column(Text, nullable=True)
    signals_json = Column(Text, nullable=True)
    corrected_data_json = Column(Text, nullable=True)
    processing_time_ms = Column(Integer, nullable=True)

    user_id = Column(Integer, ForeignKey("users.id"))

    created_at = Column(DateTime(timezone=True), server_default=func.now())