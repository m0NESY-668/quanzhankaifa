"""上传接口：前端 uni.uploadFile 的字段名为 file，返回可直接访问的图片地址。"""

from pathlib import Path
from shutil import copyfileobj
from time import time
from uuid import uuid4

from fastapi import APIRouter, File, Request, UploadFile

from ..config import ALLOWED_IMAGE_EXT, UPLOAD_DIR, UPLOAD_MAX_BYTES
from ..operlog import OperateLogRoute
from ..result import fail, ok

router = APIRouter(prefix="/upload", tags=["上传"], route_class=OperateLogRoute)


@router.post("", summary="上传图片（字段名 file）")
def upload_file(request: Request, file: UploadFile | None = File(default=None)):
    if file is None:
        return fail("未接收到文件，请使用 file 字段上传")

    suffix = Path(file.filename or "").suffix.lower()
    if suffix not in ALLOWED_IMAGE_EXT:
        return fail("只允许上传图片文件")

    name = f"{int(time() * 1000)}-{uuid4().hex[:6]}{suffix}"
    destination = UPLOAD_DIR / name
    with destination.open("wb") as target:
        copyfileobj(file.file, target)

    if destination.stat().st_size > UPLOAD_MAX_BYTES:
        destination.unlink()
        return fail("图片大小不能超过 5MB")

    base = str(request.base_url).rstrip("/")
    return ok(f"{base}/uploads/{name}")
