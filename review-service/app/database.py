import os

from pymongo import ASCENDING, MongoClient
from gridfs import GridFSBucket

_client = None
_db = None
_media_bucket = None


def init_db():
    global _client, _db, _media_bucket

    _client = MongoClient(
        os.getenv("MONGO_URI", "mongodb://localhost:27017"),
        tz_aware=True,
        serverSelectionTimeoutMS=3000,
    )
    _db = _client[os.getenv("MONGO_DB_NAME", "reviewdb")]
    _media_bucket = GridFSBucket(_db, bucket_name="review_media")
    reviews = _db["reviews"]
    reviews.create_index(
        [("user_id", ASCENDING), ("product_id", ASCENDING)],
        unique=True,
    )
    reviews.create_index("product_id")


def get_collection():
    if _db is None:
        raise RuntimeError("Database belum diinisialisasi, panggil init_db() lebih dulu")
    return _db["reviews"]


def get_media_bucket():
    if _media_bucket is None:
        raise RuntimeError("Database belum diinisialisasi, panggil init_db() lebih dulu")
    return _media_bucket
