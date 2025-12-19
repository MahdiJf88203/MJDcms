from rest_framework import serializers
from .models import Product, ProductImage, ProductColor
from apps.brands.serializers import BrandListSerializer
from apps.categories.serializers import CategoryListSerializer


class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ['id', 'image', 'image_type', 'is_primary']


class ProductColorSerializer(serializers.ModelSerializer):
    color_display = serializers.CharField(source='get_color_display', read_only=True)
    
    class Meta:
        model = ProductColor
        fields = ['id', 'color', 'color_display']


class ProductSerializer(serializers.ModelSerializer):
    brand_detail = BrandListSerializer(source='brand', read_only=True)
    category_detail = CategoryListSerializer(source='category', read_only=True)
    images = ProductImageSerializer(many=True, read_only=True)
    colors = ProductColorSerializer(many=True, read_only=True)
    
    # Calculated prices
    price_credit_under_10 = serializers.ReadOnlyField()
    price_credit_over_10 = serializers.ReadOnlyField()
    price_retail_under_10 = serializers.ReadOnlyField()
    price_retail_over_10 = serializers.ReadOnlyField()
    
    class Meta:
        model = Product
        fields = [
            'id', 'brand', 'brand_detail', 'category', 'category_detail',
            'name', 'barcode', 'specifications', 'compatible', 'status',
            'price_aed_under_10', 'price_aed_over_10',
            'price_toman_under_10', 'price_toman_over_10',
            'price_credit_under_10', 'price_credit_over_10',
            'price_retail_under_10', 'price_retail_over_10',
            'credit_markup_percent', 'retail_markup_percent',
            'images', 'colors',
            'created_at_jalali', 'created_by', 'created_at', 'updated_at'
        ]
        read_only_fields = [
            'id', 'price_toman_under_10', 'price_toman_over_10',
            'created_at', 'updated_at'
        ]


class ProductListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for list views"""
    brand_name = serializers.CharField(source='brand.name', read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)
    primary_image = serializers.SerializerMethodField()
    
    class Meta:
        model = Product
        fields = [
            'id', 'brand_name', 'category_name', 'name', 'barcode', 
            'status', 'price_toman_under_10', 'price_toman_over_10',
            'primary_image'
        ]
    
    def get_primary_image(self, obj):
        primary = obj.images.filter(is_primary=True).first()
        if primary:
            return self.context['request'].build_absolute_uri(primary.image.url)
        first_image = obj.images.first()
        if first_image:
            return self.context['request'].build_absolute_uri(first_image.image.url)
        return None


class ProductCreateUpdateSerializer(serializers.ModelSerializer):
    """Serializer for creating/updating products with nested images and colors"""
    images_data = ProductImageSerializer(many=True, required=False)
    colors_data = ProductColorSerializer(many=True, required=False)
    
    class Meta:
        model = Product
        fields = [
            'id', 'brand', 'category', 'name', 'barcode', 'specifications', 
            'compatible', 'status', 'price_aed_under_10', 'price_aed_over_10',
            'credit_markup_percent', 'retail_markup_percent',
            'created_at_jalali', 'created_by',
            'images_data', 'colors_data'
        ]
    
    def create(self, validated_data):
        images_data = validated_data.pop('images_data', [])
        colors_data = validated_data.pop('colors_data', [])
        
        product = Product.objects.create(**validated_data)
        
        # Create images
        for image_data in images_data:
            ProductImage.objects.create(product=product, **image_data)
        
        # Create colors
        for color_data in colors_data:
            ProductColor.objects.create(product=product, **color_data)
        
        return product
    
    def update(self, instance, validated_data):
        images_data = validated_data.pop('images_data', None)
        colors_data = validated_data.pop('colors_data', None)
        
        # Update product fields
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        
        # Update images if provided
        if images_data is not None:
            instance.images.all().delete()
            for image_data in images_data:
                ProductImage.objects.create(product=instance, **image_data)
        
        # Update colors if provided
        if colors_data is not None:
            instance.colors.all().delete()
            for color_data in colors_data:
                ProductColor.objects.create(product=instance, **color_data)
        
        return instance
