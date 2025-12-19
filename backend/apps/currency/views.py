from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from .models import CurrencyRate
from .serializers import CurrencyRateSerializer


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_current_rate(request):
    """
    Get current exchange rate
    """
    latest = CurrencyRate.objects.first()
    if latest:
        serializer = CurrencyRateSerializer(latest)
        return Response(serializer.data)
    return Response(
        {'detail': 'نرخ ارز تنظیم نشده است'},
        status=status.HTTP_404_NOT_FOUND
    )


@api_view(['PUT', 'POST'])
@permission_classes([IsAuthenticated])
def update_rate(request):
    """
    Update exchange rate
    """
    aed_to_toman = request.data.get('aed_to_toman')
    
    if not aed_to_toman:
        return Response(
            {'error': 'نرخ ارز مشخص نشده است'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Create new rate entry
    rate = CurrencyRate.objects.create(
        aed_to_toman=aed_to_toman,
        updated_by=request.user
    )
    
    serializer = CurrencyRateSerializer(rate)
    return Response(serializer.data, status=status.HTTP_201_CREATED)
