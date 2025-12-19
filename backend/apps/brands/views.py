from rest_framework import viewsets, filters
from rest_framework.permissions import IsAuthenticated
from apps.authentication.views import IsAdminOrReadOnly
from django_filters.rest_framework import DjangoFilterBackend
from .models import Brand
from .serializers import BrandSerializer, BrandListSerializer


class BrandViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Brand CRUD operations
    """
    queryset = Brand.objects.all()
    permission_classes = [IsAuthenticated, IsAdminOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['is_active']
    search_fields = ['name']
    ordering_fields = ['name', 'created_at']
    ordering = ['name']

    def get_serializer_class(self):
        if self.action == 'list':
            return BrandListSerializer
        return BrandSerializer
