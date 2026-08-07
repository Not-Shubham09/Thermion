# Use optimized official Python slim image
FROM python:3.10-slim

# Set environment paths and behaviors
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1
WORKDIR /app

# Install system dependencies needed for compiling python packages or database drivers
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

# Copy python dependencies list
COPY requirements.txt .

# Install dependencies (ignoring warnings about pip upgrade)
RUN pip install --no-cache-dir -r requirements.txt

# Copy all backend source code to container workdir
COPY . .

# Expose FastAPI default port
EXPOSE 8000

# Execute server initialization script
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
