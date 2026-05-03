from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker, declarative_base

DATABASE_URL = "sqlite:///./swift_platform.db"

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False}
)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def ensure_transformations_schema():
    with engine.begin() as connection:
        existing_columns = {
            row[1]
            for row in connection.execute(text("PRAGMA table_info(transformations)"))
        }

        migrations = {
            "status": "ALTER TABLE transformations ADD COLUMN status TEXT NOT NULL DEFAULT 'success'",
            "parsed_data_json": "ALTER TABLE transformations ADD COLUMN parsed_data_json TEXT",
            "signals_json": "ALTER TABLE transformations ADD COLUMN signals_json TEXT",
            "corrected_data_json": "ALTER TABLE transformations ADD COLUMN corrected_data_json TEXT",
            "processing_time_ms": "ALTER TABLE transformations ADD COLUMN processing_time_ms INTEGER",
        }

        for column_name, statement in migrations.items():
            if column_name not in existing_columns:
                connection.execute(text(statement))