import os

from dotenv import load_dotenv

load_dotenv()


def make_checkpointer():
    uri = os.getenv("MONGODB_URI")
    if not uri:
        # Local convenience and tests: paused runs are lost on restart.
        from langgraph.checkpoint.memory import MemorySaver

        return MemorySaver()

    from langgraph.checkpoint.mongodb import MongoDBSaver
    from pymongo import MongoClient

    client = MongoClient(uri, serverSelectionTimeoutMS=10_000)
    return MongoDBSaver(
        client,
        db_name=os.getenv("CHECKPOINT_DB", "checkpointing_db"),
        ttl=int(os.getenv("CHECKPOINT_TTL_SECONDS", "86400")),  # delete old checkpoints after a day
    )