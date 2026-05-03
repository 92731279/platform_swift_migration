import os


class Settings:
	app_name: str = os.getenv("APP_NAME", "SWIFT Migration Platform API")
	secret_key: str = os.getenv("SECRET_KEY", "change-me-in-production")
	algorithm: str = os.getenv("ALGORITHM", "HS256")
	access_token_expire_minutes: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "60"))


settings = Settings()