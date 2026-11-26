"""路径与上传相关常量。"""

from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
DATA_FILE = DATA_DIR / "db.json"
UPLOAD_DIR = BASE_DIR / "uploads"

UPLOAD_MAX_BYTES = 5 * 1024 * 1024
ALLOWED_IMAGE_EXT = {".png", ".jpg", ".jpeg", ".gif", ".webp", ".bmp"}

# 静态目录必须在 mount 之前存在
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
