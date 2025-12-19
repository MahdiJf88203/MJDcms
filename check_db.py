from django.contrib.auth.models import User
from apps.brands.models import Brand
from apps.categories.models import Category
from apps.products.models import Product
from apps.currency.models import CurrencyRate

print('✅ Database Status:')
print(f'  Users: {User.objects.count()}')
print(f'  Brands: {Brand.objects.count()}')
print(f'  Categories: {Category.objects.count()}')
print(f'  Products: {Product.objects.count()}')
print(f'  Currency Rates: {CurrencyRate.objects.count()}')
print('\n📦 Brands:')
for brand in Brand.objects.all():
    print(f'  - {brand.name}')
