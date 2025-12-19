from django.contrib import admin
from .models import Product, ProductImage, ProductColor


class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 1


class ProductColorInline(admin.TabularInline):
    model = ProductColor
    extra = 1


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ['name', 'brand', 'category', 'barcode', 'status', 'price_aed_under_10', 'price_toman_under_10']
    list_filter = ['status', 'brand', 'category', 'created_at']
    search_fields = ['name', 'barcode', 'specifications']
    readonly_fields = ['price_toman_under_10', 'price_toman_over_10', 'created_at', 'updated_at']
    inlines = [ProductImageInline, ProductColorInline]
    
    fieldsets = (
        ('اطلاعات اصلی', {
            'fields': ('brand', 'category', 'name', 'barcode', 'specifications', 'compatible', 'status')
        }),
        ('قیمت‌گذاری (درهم)', {
            'fields': ('price_aed_under_10', 'price_aed_over_10')
        }),
        ('قیمت‌گذاری (تومان - خودکار)', {
            'fields': ('price_toman_under_10', 'price_toman_over_10'),
            'classes': ('collapse',)
        }),
        ('درصد افزایش', {
            'fields': ('credit_markup_percent', 'retail_markup_percent')
        }),
        ('متادیتا', {
            'fields': ('created_at_jalali', 'created_by', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )


@admin.register(ProductImage)
class ProductImageAdmin(admin.ModelAdmin):
    list_display = ['product', 'image_type', 'is_primary', 'created_at']
    list_filter = ['image_type', 'is_primary']


@admin.register(ProductColor)
class ProductColorAdmin(admin.ModelAdmin):
    list_display = ['product', 'color']
    list_filter = ['color']
