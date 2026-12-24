from werkzeug.security import check_password_hash, generate_password_hash

from app import db


class AdminUser(db.Model):
    """Someone allowed to log in to the admin area.

    Only a one-way HASH of the password is stored, never the password itself,
    so even someone who reads the database cannot see anyone's password.
    """
    __tablename__ = 'admin_users'

    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), nullable=False, unique=True)
    password_hash = db.Column(db.String(255), nullable=False)
    created_at = db.Column(db.DateTime, default=db.func.current_timestamp())

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def __repr__(self):
        return f"<AdminUser {self.email}>"

    def to_dict(self):
        # The password hash is deliberately never included.
        return {
            'id': self.id,
            'email': self.email,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }
