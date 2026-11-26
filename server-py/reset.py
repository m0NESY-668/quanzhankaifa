"""把 data/db.json 重置为种子数据：python reset.py（重置后请重启服务）。"""

import json

from app.config import DATA_FILE
from app.seed import create_seed_data

DATA_FILE.parent.mkdir(parents=True, exist_ok=True)
DATA_FILE.write_text(json.dumps(create_seed_data(), ensure_ascii=False, indent="\t"), encoding="utf-8")
print(f"已重置为种子数据：{DATA_FILE}")
