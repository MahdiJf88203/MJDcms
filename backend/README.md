# Django Backend - B2B Product Management System

Backend API for Product Information Management system.

## Setup

### 1. Create Virtual Environment

```bash
python -m venv venv
venv\Scripts\activate  # Windows
```

### 2. Install Dependencies

```bash
pip install -r requirements/development.txt
```

### 3. Configure Environment

Copy `.env.example` to `.env` and update values:

```bash
copy .env.example .env
```

### 4. Setup Database

Make sure PostgreSQL is running, then:

```bash
python manage.py migrate
python manage.py createsuperuser
```

### 5. Load Initial Data (Optional)

```bash
python manage.py loaddata brands  # Pre-populate brands
```

### 6. Run Development Server

```bash
python manage.py runserver
```

### 7. Run Celery Worker (for PDF generation)

```bash
celery -A config worker -l info
```

## API Endpoints

### Authentication
- `POST /api/auth/login/` - Login
- `POST /api/auth/refresh/` - Refresh token
- `GET /api/auth/me/` - Get current user

### Brands
- `GET /api/brands/` - List brands
- `POST /api/brands/` - Create brand
- `GET /api/brands/{id}/` - Get brand
- `PUT /api/brands/{id}/` - Update brand
- `DELETE /api/brands/{id}/` - Delete brand

### Categories
- `GET /api/categories/` - List categories
- `POST /api/categories/` - Create category
- `GET /api/categories/{id}/` - Get category
- `PUT /api/categories/{id}/` - Update category
- `DELETE /api/categories/{id}/` - Delete category

### Products
- `GET /api/products/` - List products
- `POST /api/products/` - Create product
- `GET /api/products/{id}/` - Get product
- `PUT /api/products/{id}/` - Update product
- `DELETE /api/products/{id}/` - Delete product
- `GET /api/products/search/?q={query}` - Search products
- `POST /api/products/{id}/upload_image/` - Upload image
- `POST /api/products/{id}/add_color/` - Add color

### Currency
- `GET /api/currency/rate/` - Get current rate
- `PUT /api/currency/rate/update/` - Update rate

### PDF Generation
- `POST /api/pdf/generate/` - Generate PDF (sync)
- `POST /api/pdf/generate/async/` - Generate PDF (async)

## Admin Panel

Access at `http://localhost:8000/admin/`

## Testing

```bash
python manage.py test
```
