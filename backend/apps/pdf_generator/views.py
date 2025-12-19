from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.http import FileResponse
from .tasks import generate_pdf_task
import os


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def generate_pdf(request):
    """
    Generate PDF price list
    
    Request body:
    {
        "type": "brand" or "category",
        "id": <brand_id or category_id>,
        "currency": "aed" or "toman" or "credit" or "retail"
    }
    """
    output_type = request.data.get('type')
    entity_id = request.data.get('id')
    currency_type = request.data.get('currency', 'toman')
    
    if not output_type or not entity_id:
        return Response(
            {'error': 'نوع و شناسه مشخص نشده است'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    if output_type not in ['brand', 'category']:
        return Response(
            {'error': 'نوع باید brand یا category باشد'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    if currency_type not in ['aed', 'toman', 'credit', 'retail']:
        return Response(
            {'error': 'نوع ارز نامعتبر است'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Generate PDF synchronously for now (can be async with Celery)
    try:
        filters = {'id': entity_id}
        pdf_path = generate_pdf_task(filters, output_type, currency_type)
        
        # Return file
        if os.path.exists(pdf_path):
            response = FileResponse(open(pdf_path, 'rb'), content_type='application/pdf')
            response['Content-Disposition'] = f'attachment; filename="{os.path.basename(pdf_path)}"'
            return response
        else:
            return Response(
                {'error': 'خطا در تولید PDF'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    except Exception as e:
        return Response(
            {'error': f'خطا در تولید PDF: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def generate_pdf_async(request):
    """
    Generate PDF asynchronously using Celery
    Returns task ID for tracking
    """
    output_type = request.data.get('type')
    entity_id = request.data.get('id')
    currency_type = request.data.get('currency', 'toman')
    
    if not output_type or not entity_id:
        return Response(
            {'error': 'نوع و شناسه مشخص نشده است'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    filters = {'id': entity_id}
    task = generate_pdf_task.delay(filters, output_type, currency_type)
    
    return Response({
        'task_id': task.id,
        'message': 'PDF در حال تولید است'
    })
