# ELORA Django Backend

بک‌اند کامل فروشگاه پوشاک **الورا (ELORA)** با Django 5 + DRF + JWT + پنل مدیریت فارسی (`django-unfold`).

## راه‌اندازی سریع (محلی)
```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python manage.py makemigrations accounts catalog orders payments content
python manage.py migrate
python manage.py seed_elora
python manage.py runserver
```

- پنل مدیریت: `http://127.0.0.1:8000/admin/` (ایمیل: `admin@elora.example` / رمز: `Admin1234`)
- مستندات Swagger API: `http://127.0.0.1:8000/api/docs/`
