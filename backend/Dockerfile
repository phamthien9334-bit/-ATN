FROM python:3.12-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements & install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt \
    && pip install --no-cache-dir gunicorn redis psycopg2-binary

# Copy backend application code
COPY . .

# Expose port
EXPOSE 8000

# Run Gunicorn Multi-Worker App Server
CMD ["gunicorn", "main:app", "-c", "gunicorn.conf.py"]
