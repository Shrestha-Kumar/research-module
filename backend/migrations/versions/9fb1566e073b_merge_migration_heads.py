"""Merge migration heads

Revision ID: 9fb1566e073b
Revises: 1d35a9fecede, b9aa89c28842
Create Date: 2025-11-07 11:55:58.033894

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = '9fb1566e073b'
down_revision = ('1d35a9fecede', 'b9aa89c28842')
branch_labels = None
depends_on = None


def upgrade():
    pass


def downgrade():
    pass
