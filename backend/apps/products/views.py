from rest_framework import viewsets, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from apps.authentication.views import IsAdminOrReadOnly
from django_filters.rest_framework import DjangoFilterBackend
from django.contrib.postgres.search import SearchVector, SearchQuery, SearchRank
from django.db.models import Q
from .models import Product, ProductImage, ProductColor
from .serializers import (
    ProductSerializer, 
    ProductListSerializer, 
    ProductCreateUpdateSerializer,
    ProductImageSerializer,
    ProductColorSerializer
)


class ProductViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Product CRUD operations with advanced search
    """
    queryset = Product.objects.select_related('brand', 'category').prefetch_related('images', 'colors')
    permission_classes = [IsAuthenticated, IsAdminOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['status', 'brand', 'category']
    search_fields = ['name', 'barcode', 'specifications']
    ordering_fields = ['name', 'created_at', 'price_toman_under_10']
    ordering = ['-created_at']

    def get_serializer_class(self):
        if self.action == 'list':
            return ProductListSerializer
        elif self.action in ['create', 'update', 'partial_update']:
            return ProductCreateUpdateSerializer
        return ProductSerializer

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

    @action(detail=False, methods=['get'])
    def search(self, request):
        """
        Advanced search endpoint
        Search by: barcode, name, specifications
        """
        query = request.query_params.get('q', '').strip()
        
        if not query:
            return Response({'results': []})
        
        # Try exact barcode match first
        exact_match = self.queryset.filter(barcode__iexact=query).first()
        if exact_match:
            serializer = ProductSerializer(exact_match, context={'request': request})
            return Response({'results': [serializer.data]})
        
        # Full-text search on name and specifications
        products = self.queryset.filter(
            Q(name__icontains=query) |
            Q(barcode__icontains=query) |
            Q(specifications__icontains=query)
        )[:20]  # Limit to 20 results
        
        serializer = ProductListSerializer(products, many=True, context={'request': request})
        return Response({'results': serializer.data})

    @action(detail=True, methods=['post'])
    def upload_image(self, request, pk=None):
        """
        Upload image for a product
        """
        product = self.get_object()
        image_file = request.FILES.get('image')
        image_type = request.data.get('image_type', 'real')
        is_primary = request.data.get('is_primary', False)
        
        if not image_file:
            return Response(
                {'error': 'تصویر ارسال نشده است'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        product_image = ProductImage.objects.create(
            product=product,
            image=image_file,
            image_type=image_type,
            is_primary=is_primary
        )
        
        serializer = ProductImageSerializer(product_image)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'])
    def add_color(self, request, pk=None):
        """
        Add color to a product
        """
        product = self.get_object()
        color = request.data.get('color')
        
        if not color:
            return Response(
                {'error': 'رنگ مشخص نشده است'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        product_color, created = ProductColor.objects.get_or_create(
            product=product,
            color=color
        )
        
        serializer = ProductColorSerializer(product_color)
        return Response(serializer.data, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)
