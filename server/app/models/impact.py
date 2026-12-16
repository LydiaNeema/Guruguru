from app import db

class Impact(db.Model):
    __tablename__ = 'impact'
    id = db.Column(db.Integer, primary_key=True)
    description = db.Column(db.String(255), nullable=False)
    metric = db.Column(db.String(100), nullable=False)  # e.g., number of people helped
    value = db.Column(db.Float, nullable=False)  # e.g., 1500.0
    date = db.Column(db.DateTime, nullable=False)
    timestamp = db.Column(db.DateTime, default=db.func.current_timestamp(), onupdate=db.func.current_timestamp())

    def __repr__(self):
        return f"<Impact {self.description} - {self.metric}: {self.value}>"
    def to_dict(self):
        return {
            'id': self.id,
            'description': self.description,
            'metric': self.metric,
            'value': self.value,
            'date': self.date.isoformat(),
            'timestamp': self.timestamp.isoformat()
        }