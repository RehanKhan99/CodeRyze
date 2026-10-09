"""add submission error message

Revision ID: 9b8baf2907c1
Revises: 8124c0c4539f
Create Date: 2026-10-03

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "9b8baf2907c1"
down_revision: Union[str, None] = "8124c0c4539f"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("submissions", sa.Column("error_message", sa.Text(), nullable=True))


def downgrade() -> None:
    op.drop_column("submissions", "error_message")