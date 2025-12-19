# Automated Setup Script for B2B PIM System
# Run this script to automatically setup and start the application

Write-Host "🚀 Starting B2B Product Management System Setup..." -ForegroundColor Green
Write-Host ""

# Check if Docker is running
Write-Host "Checking Docker..." -ForegroundColor Yellow
try {
    docker --version | Out-Null
    Write-Host "✅ Docker is installed" -ForegroundColor Green
} catch {
    Write-Host "❌ Docker is not installed or not running!" -ForegroundColor Red
    Write-Host "Please install Docker Desktop and try again." -ForegroundColor Red
    exit 1
}

# Check if docker-compose is available
Write-Host "Checking Docker Compose..." -ForegroundColor Yellow
try {
    docker-compose --version | Out-Null
    Write-Host "✅ Docker Compose is available" -ForegroundColor Green
} catch {
    Write-Host "❌ Docker Compose is not available!" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "📦 Building and starting containers..." -ForegroundColor Yellow
Write-Host "This may take 5-10 minutes on first run..." -ForegroundColor Cyan
Write-Host ""

# Build and start containers
docker-compose up --build -d

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to start containers!" -ForegroundColor Red
    Write-Host "Check the error messages above." -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "⏳ Waiting for services to be ready..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

# Check if backend is running
Write-Host "Checking backend service..." -ForegroundColor Yellow
$backendStatus = docker-compose ps backend --format json | ConvertFrom-Json
if ($backendStatus.State -eq "running") {
    Write-Host "✅ Backend is running" -ForegroundColor Green
} else {
    Write-Host "⚠️  Backend is not running properly" -ForegroundColor Red
    docker-compose logs backend
    exit 1
}

Write-Host ""
Write-Host "🗄️  Setting up database..." -ForegroundColor Yellow

# Collect static files
Write-Host "Collecting static files..." -ForegroundColor Cyan
docker-compose exec -T backend python manage.py collectstatic --noinput

# Run migrations
Write-Host "Running database migrations..." -ForegroundColor Cyan
docker-compose exec -T backend python manage.py migrate

# Load initial brands
Write-Host "Loading initial brands..." -ForegroundColor Cyan
$brandsScript = @"
from apps.brands.models import Brand
brands = ['Green Lion', 'Porodo', 'Powerology', 'LePresso', 'Orimo', 'Callus', 'Wecco', 'HainoTeko', 'Anker']
for name in brands:
    brand, created = Brand.objects.get_or_create(name=name)
    if created:
        print(f'Created brand: {name}')
    else:
        print(f'Brand already exists: {name}')
print('Done!')
"@

$brandsScript | docker-compose exec -T backend python manage.py shell

# Create default superuser
Write-Host "Creating default superuser..." -ForegroundColor Cyan
docker-compose exec -T backend python manage.py create_default_superuser

Write-Host ""
Write-Host "✅ Setup completed successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "🔐 Default Superuser Credentials:" -ForegroundColor Yellow
Write-Host "   Username: admin" -ForegroundColor Cyan
Write-Host "   Password: MJD@2025!Admin" -ForegroundColor Cyan
Write-Host "   Email: admin@mjd.com" -ForegroundColor Cyan
Write-Host ""
Write-Host "⚠️  IMPORTANT: Change the password after first login!" -ForegroundColor Red
Write-Host ""
Write-Host "📝 Next steps:" -ForegroundColor Yellow
Write-Host "1. Create a superuser account:" -ForegroundColor White
Write-Host "   docker-compose exec backend python manage.py createsuperuser" -ForegroundColor Cyan
Write-Host ""
Write-Host "2. Copy your logo files:" -ForegroundColor White
Write-Host "   - frontend/public/logo.png" -ForegroundColor Cyan
Write-Host "   - backend/media/logo.png" -ForegroundColor Cyan
Write-Host ""
Write-Host "3. Open your browser and go to:" -ForegroundColor White
Write-Host "   http://localhost" -ForegroundColor Cyan -BackgroundColor Blue
Write-Host ""
Write-Host "4. Login with your superuser credentials" -ForegroundColor White
Write-Host ""
Write-Host "📊 To view logs:" -ForegroundColor Yellow
Write-Host "   docker-compose logs -f" -ForegroundColor Cyan
Write-Host ""
Write-Host "🛑 To stop the application:" -ForegroundColor Yellow
Write-Host "   docker-compose down" -ForegroundColor Cyan
Write-Host ""
