from rest_framework import viewsets, filters
from rest_framework.permissions import IsAuthenticated
from apps.authentication.views import IsAdminOrReadOnly
from django_filters.rest_framework import DjangoFilterBackend
from .models import Category
from .serializers import CategorySerializer, CategoryListSerializer


class CategoryViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Category CRUD operations
    """
    queryset = Category.objects.filter(parent__isnull=True)  # Only root categories by default
    permission_classes = [IsAuthenticated, IsAdminOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['parent']
    search_fields = ['name', 'description']
    ordering_fields = ['name', 'created_at']
    ordering = ['name']

    def get_serializer_class(self):
        if self.action == 'list':
            return CategoryListSerializer
        return CategorySerializer

    def get_queryset(self):
        """
        If 'all' parameter is provided, return all categories
        Otherwise, return only root categories
        """
        if self.request.query_params.get('all'):
            return Category.objects.all()
        return super().get_queryset()
