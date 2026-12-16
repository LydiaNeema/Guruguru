from app import db

class Impact(db.Model):
    __tablename__ = 'impact'

    id = db.Column(db.Integer, primary_key=True)
    description = db.Column(db.String(255), nullable=False)  # label shown to visitors
    metric = db.Column(db.String(100), nullable=False)       # stable key, e.g. students_supported
    value = db.Column(db.Float, nullable=False)              # e.g. 1000
    unit = db.Column(db.String(20), nullable=True)           # shown after the number, e.g. "+" or "%"
    date = db.Column(db.DateTime, nullable=False)
    timestamp = db.Column(db.DateTime, default=db.func.current_timestamp(), onupdate=db.func.current_timestamp())

    def __repr__(self):
        return f"<Impact {self.metric}: {self.value}>"

    def to_dict(self):
        return {
            'id': self.id,
            'description': self.description,
            'metric': self.metric,
            'value': self.value,
            'unit': self.unit,
            'date': self.date.isoformat() if self.date else None,
            'timestamp': self.timestamp.isoformat() if self.timestamp else None
        }
