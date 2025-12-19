from apps.brands.models import Brand
brands = ['Green Lion', 'Porodo', 'Powerology', 'LePresso', 'Orimo', 'Callus', 'Wecco', 'HainoTeko', 'Anker']
for name in brands:
    Brand.objects.get_or_create(name=name)
print('✅ Brands loaded successfully!')
