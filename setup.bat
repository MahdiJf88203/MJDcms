@echo off
echo ========================================
echo B2B Product Management System - Setup
echo ========================================
echo.

echo Checking Docker...
docker --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Docker is not installed or not running!
    echo Please install Docker Desktop and try again.
    pause
    exit /b 1
)
echo [OK] Docker is installed

echo.
echo Building and starting containers...
echo This may take 5-10 minutes on first run...
echo.

docker-compose up --build -d

if errorlevel 1 (
    echo [ERROR] Failed to start containers!
    pause
    exit /b 1
)

echo.
echo Waiting for services to be ready...
timeout /t 10 /nobreak >nul

echo.
echo Setting up database...

echo Collecting static files...
docker-compose exec -T backend python manage.py collectstatic --noinput

echo Running migrations...
docker-compose exec -T backend python manage.py migrate

echo Loading initial brands...
echo from apps.brands.models import Brand > temp_brands.py
echo brands = ['Green Lion', 'Porodo', 'Powerology', 'LePresso', 'Orimo', 'Callus', 'Wecco', 'HainoTeko', 'Anker'] >> temp_brands.py
echo for name in brands: >> temp_brands.py
echo     Brand.objects.get_or_create(name=name) >> temp_brands.py
echo print('Brands loaded!') >> temp_brands.py

type temp_brands.py | docker-compose exec -T backend python manage.py shell
del temp_brands.py

echo.
echo ========================================
echo Setup completed successfully!
echo ========================================
echo.
echo Next steps:
echo 1. Create superuser:
echo    docker-compose exec backend python manage.py createsuperuser
echo.
echo 2. Open browser: http://localhost
echo.
echo To view logs: docker-compose logs -f
echo To stop: docker-compose down
echo.
pause
