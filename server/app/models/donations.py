from app import db

class Donations(db.Model):
    __tablename__ = 'donations'
    id = db.Column(db.Interger,primary_key=True)
    donor_name = db.Column(db.String(100), nullable=False)
    donor_email = db.Column(db.String(100), nullable=False)
    amount = db.Column(db.Float, nullable=False)
    type = db.Column(db.String(50), nullable=False)  # e.g., one-time, recurring
    date = db.Column(db.DateTime, nullable=False)
    timestamp = db.Column(db.DateTime, default=db.func.current_timestamp(), onupdate=db.func.current_timestamp())

    def __repr__(self):
        return f"<Donations {self.donor_name} - {self.amount}>"
    def to_dict(self):
        return {
            'id': self.id,
            'donor_name': self.donor_name,
            'donor_email': self.donor_email,
            'amount': self.amount,
            'type': self.type,
            'date': self.date.isoformat(),
            'timestamp': self.timestamp.isoformat()
        }