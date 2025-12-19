from rest_framework import serializers
from .models import Category


class CategorySerializer(serializers.ModelSerializer):
    full_path = serializers.ReadOnlyField()
    children = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = ['id', 'name', 'parent', 'description', 'full_path', 'children', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_children(self, obj):
        if obj.children.exists():
            return CategoryListSerializer(obj.children.all(), many=True).data
        return []


class CategoryListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for list views"""
    full_path = serializers.ReadOnlyField()

    class Meta:
        model = Category
        fields = ['id', 'name', 'parent', 'full_path']
