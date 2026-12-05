"""Configure isolated test database before any app imports."""
import os
import tempfile
import pytest

# Point to a temp file DB before anything is imported
_tmp = tempfile.NamedTemporaryFile(suffix=".db", delete=False)
_tmp.close()
os.environ["DATABASE_URL"] = f"sqlite:///{_tmp.name}"
