from sqlalchemy import Column, BigInteger, String, Numeric
from database import Base

class Enquiry(Base):
    __tablename__ = "enquiries"

    id = Column(BigInteger, primary_key=True)
    full_name = Column(String(100), nullable=False)
    email = Column(String(150), nullable=False)
    loan_amount = Column(Numeric(15, 2), nullable=False)
    employment_type = Column(String(50), nullable=False)
    status = Column(String(30), default="Pending")
    enquiry_date = Column(String(30))