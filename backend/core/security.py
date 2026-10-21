import os
import secrets
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from datetime import datetime, timedelta, timezone
from passlib.context import CryptContext
import jwt

# Cấu hình Secret Key cho JWT (Nên đặt vào biến môi trường trong Production)
SECRET_KEY = os.getenv("JWT_SECRET_KEY")
if not SECRET_KEY:
    if os.getenv("ENV", "development").strip().lower() == "production":
        raise RuntimeError("JWT_SECRET_KEY must be set when ENV=production.")
    SECRET_KEY = secrets.token_urlsafe(48)
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7 # 7 days

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: timedelta = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def generate_otp():
    """Tạo mã OTP 6 số ngẫu nhiên"""
    return f"{secrets.randbelow(900000) + 100000:06d}"

def send_otp_email(to_email: str, otp_code: str):
    """
    Gửi OTP qua email. Nếu chưa cấu hình SMTP, in ra console.
    """
    smtp_host = os.getenv("SMTP_HOST")
    smtp_port = os.getenv("SMTP_PORT", 587)
    smtp_user = os.getenv("SMTP_USER")
    smtp_pass = os.getenv("SMTP_PASSWORD")

    print("\n" + "="*50)
    print(f"📧 [MOCK EMAIL] Gửi tới: {to_email}")
    print(f"🔑 MÃ OTP CỦA BẠN LÀ: {otp_code}")
    print("="*50 + "\n")

    if not smtp_user or not smtp_pass:
        print("⚠️ Chưa cấu hình SMTP_USER và SMTP_PASSWORD. Hệ thống chỉ in mã ra Console ở trên.")
        return True

    try:
        msg = MIMEMultipart()
        msg['From'] = smtp_user
        msg['To'] = to_email
        msg['Subject'] = "Xác nhận đăng ký tài khoản Cassava Hub"

        body = f"""
        Xin chào,
        
        Mã OTP xác nhận đăng ký tài khoản của bạn là: {otp_code}
        Mã này có hiệu lực trong vòng 10 phút.
        
        Nếu bạn không yêu cầu mã này, vui lòng bỏ qua email.
        
        Trân trọng,
        Đội ngũ Cassava Hub.
        """
        msg.attach(MIMEText(body, 'plain'))

        server = smtplib.SMTP(smtp_host, int(smtp_port))
        server.starttls()
        server.login(smtp_user, smtp_pass)
        text = msg.as_string()
        server.sendmail(smtp_user, to_email, text)
        server.quit()
        return True
    except Exception as e:
        print(f"❌ Lỗi gửi email thực tế: {e}")
        return False
