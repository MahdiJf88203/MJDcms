from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator, FileExtensionValidator
from django.core.exceptions import ValidationError
from django.contrib.auth.models import User
from django_jalali.db import models as jmodels
from apps.brands.models import Brand
from apps.categories.models import Category


class Product(models.Model):
    """
    Product model with automatic Toman price calculation
    """
    STATUS_CHOICES = [
        ('available', 'موجود'),
        ('unavailable', 'ناموجود'),
    ]
    
    COLOR_CHOICES = [
        ('white', 'سفید'),
        ('black', 'سیاه'),
        ('yellow', 'زرد'),
        ('gray', 'خاکستری'),
        ('red', 'قرمز'),
        ('orange', 'نارنجی'),
        ('silver', 'نقره‌ای'),
        ('blue', 'آبی'),
        ('green', 'سبز'),
        ('pink', 'صورتی'),
        ('purple', 'بنفش'),
        ('gold', 'طلایی'),
    ]
    
    # Basic Info
    brand = models.ForeignKey(Brand, on_delete=models.PROTECT, related_name='products', verbose_name='برند')
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name='products', verbose_name='دسته‌بندی')
    name = models.CharField(max_length=255, verbose_name='نام محصول')
    barcode = models.CharField(max_length=50, unique=True, verbose_name='بارکد')
    specifications = models.JSONField(default=dict, blank=True, verbose_name='مشخصات فنی')
    compatible = models.CharField(max_length=100, default='Universal', verbose_name='سازگاری')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='available', verbose_name='وضعیت')
    
    # Pricing in AED (Dirham)
    price_aed_under_10 = models.DecimalField(
        max_digits=10, 
        decimal_places=2, 
        verbose_name='قیمت زیر 10 عدد (درهم)'
    )
    price_aed_over_10 = models.DecimalField(
        max_digits=10, 
        decimal_places=2, 
        verbose_name='قیمت بالای 10 عدد (درهم)'
    )
    
    # Toman prices (auto-calculated and rounded to nearest 1000)
    price_toman_under_10 = models.DecimalField(
        max_digits=12, 
        decimal_places=0, 
        editable=False,
        verbose_name='قیمت زیر 10 عدد (تومان)'
    )
    price_toman_over_10 = models.DecimalField(
        max_digits=12, 
        decimal_places=0, 
        editable=False,
        verbose_name='قیمت بالای 10 عدد (تومان)'
    )
    
    # Markup percentages (5-15%, operator input)
    credit_markup_percent = models.DecimalField(
        max_digits=5, 
        decimal_places=2, 
        default=5.0,
        validators=[MinValueValidator(5), MaxValueValidator(15)],
        verbose_name='درصد افزایش قرضی'
    )
    retail_markup_percent = models.DecimalField(
        max_digits=5, 
        decimal_places=2, 
        default=5.0,
        validators=[MinValueValidator(5), MaxValueValidator(15)],
        verbose_name='درصد افزایش تک‌فروشی'
    )
    
    # Metadata
    created_at_jalali = jmodels.jDateField(verbose_name='تاریخ ثبت')
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, verbose_name='ایجاد شده توسط')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'محصول'
        verbose_name_plural = 'محصولات'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.brand.name} - {self.name}"

    def save(self, *args, **kwargs):
        """
        Auto-calculate and round Toman prices before saving
        """
        from apps.currency.models import CurrencyRate
        
        rate = CurrencyRate.get_current_rate()
        
        # Calculate and round to nearest 1000
        self.price_toman_under_10 = round((self.price_aed_under_10 * rate) / 1000) * 1000
        self.price_toman_over_10 = round((self.price_aed_over_10 * rate) / 1000) * 1000
        
        super().save(*args, **kwargs)

    @property
    def price_credit_under_10(self):
        """Calculate credit price for under 10 units"""
        markup = 1 + (self.credit_markup_percent / 100)
        return round((self.price_toman_under_10 * markup) / 1000) * 1000

    @property
    def price_credit_over_10(self):
        """Calculate credit price for over 10 units"""
        markup = 1 + (self.credit_markup_percent / 100)
        return round((self.price_toman_over_10 * markup) / 1000) * 1000

    @property
    def price_retail_under_10(self):
        """Calculate retail price for under 10 units"""
        markup = 1 + (self.retail_markup_percent / 100)
        return round((self.price_toman_under_10 * markup) / 1000) * 1000

    @property
    def price_retail_over_10(self):
        """Calculate retail price for over 10 units"""
        markup = 1 + (self.retail_markup_percent / 100)
        return round((self.price_toman_over_10 * markup) / 1000) * 1000


def validate_image_size(value):
    """
    Validate image file size - limit to 2MB
    """
    filesize = value.size
    if filesize > 2 * 1024 * 1024:
        raise ValidationError("حداکثر حجم مجاز تصویر 2 مگابایت است")
    return value


class ProductImage(models.Model):
    """
    Product images (mockup and real)
    """
    IMAGE_TYPE_CHOICES = [
        ('mockup', 'Mockup'),
        ('real', 'Real Product'),
    ]
    
    product = models.ForeignKey(Product, related_name='images', on_delete=models.CASCADE)
    image = models.ImageField(
        upload_to='products/%Y/%m/', 
        verbose_name='تصویر',
        validators=[
            FileExtensionValidator(allowed_extensions=['jpg', 'jpeg', 'png', 'webp']),
            validate_image_size
        ]
    )
    image_type = models.CharField(max_length=10, choices=IMAGE_TYPE_CHOICES, verbose_name='نوع تصویر')
    is_primary = models.BooleanField(default=False, verbose_name='تصویر اصلی')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'تصویر محصول'
        verbose_name_plural = 'تصاویر محصولات'

    def __str__(self):
        return f"{self.product.name} - {self.image_type}"


class ProductColor(models.Model):
    """
    Product available colors
    """
    product = models.ForeignKey(Product, related_name='colors', on_delete=models.CASCADE)
    color = models.CharField(max_length=20, choices=Product.COLOR_CHOICES, verbose_name='رنگ')

    class Meta:
        verbose_name = 'رنگ محصول'
        verbose_name_plural = 'رنگ‌های محصولات'
        unique_together = ['product', 'color']

    def __str__(self):
        return f"{self.product.name} - {self.get_color_display()}"
