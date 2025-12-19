from celery import shared_task
from django.template.loader import render_to_string
from weasyprint import HTML, CSS
from weasyprint.text.fonts import FontConfiguration
from django.conf import settings
import os
from datetime import datetime
from apps.products.models import Product
from apps.brands.models import Brand
from apps.categories.models import Category
import jdatetime


@shared_task
def generate_pdf_task(filters, output_type, currency_type):
    """
    Generate PDF in background
    
    Args:
        filters: dict with 'type' (brand/category) and 'id'
        output_type: str - 'brand' or 'category'
        currency_type: str - 'aed', 'toman', 'credit', 'retail'
    
    Returns:
        str: Path to generated PDF file
    """
    # Query products based on filters
    products = Product.objects.filter(status='available').select_related('brand', 'category').prefetch_related('images', 'colors')
    
    if output_type == 'brand':
        brand_id = filters.get('id')
        brand = Brand.objects.get(id=brand_id)
        products = products.filter(brand=brand)
        title = f"لیست قیمت {brand.name}"
    elif output_type == 'category':
        category_id = filters.get('id')
        category = Category.objects.get(id=category_id)
        products = products.filter(category=category)
        title = f"لیست قیمت {category.name}"
    else:
        title = "لیست قیمت محصولات"
    
    # Prepare product data with appropriate prices
    product_data = []
    for product in products:
        if currency_type == 'aed':
            price_under_10 = f"{product.price_aed_under_10:,.2f} AED"
            price_over_10 = f"{product.price_aed_over_10:,.2f} AED"
        elif currency_type == 'toman':
            price_under_10 = f"{product.price_toman_under_10:,.0f} تومان"
            price_over_10 = f"{product.price_toman_over_10:,.0f} تومان"
        elif currency_type == 'credit':
            price_under_10 = f"{product.price_credit_under_10:,.0f} تومان"
            price_over_10 = f"{product.price_credit_over_10:,.0f} تومان"
        elif currency_type == 'retail':
            price_under_10 = f"{product.price_retail_under_10:,.0f} تومان"
            price_over_10 = f"{product.price_retail_over_10:,.0f} تومان"
        
        # Get primary image or first image
        primary_image = product.images.filter(is_primary=True).first()
        if not primary_image:
            primary_image = product.images.first()
        
        # Get colors
        colors = ', '.join([c.get_color_display() for c in product.colors.all()])
        
        product_data.append({
            'name': product.name,
            'barcode': product.barcode,
            'specifications': product.specifications if isinstance(product.specifications, str) else str(product.specifications),
            'compatible': product.compatible,
            'colors': colors,
            'price_under_10': price_under_10,
            'price_over_10': price_over_10,
            'image': primary_image.image.path if primary_image else None,
        })
    
    # Get current Jalali date
    jalali_date = jdatetime.datetime.now().strftime('%Y/%m/%d')
    
    # Render HTML template
    html_string = render_to_string('pdf/price_list.html', {
        'title': title,
        'date': jalali_date,
        'products': product_data,
        'currency_type': currency_type,
        'logo_path': os.path.join(settings.MEDIA_ROOT, 'logo.png'),  # Logo will be copied here
    })
    
    # Configure fonts for Persian support
    font_config = FontConfiguration()
    
    # CSS for RTL and Persian fonts
    css = CSS(string=f'''
        @font-face {{
            font-family: 'Sahel';
            src: url('file://{os.path.join(settings.BASE_DIR, "fonts", "Sahel.ttf")}');
            font-weight: normal;
            font-style: normal;
        }}
        
        @font-face {{
            font-family: 'Sahel';
            src: url('file://{os.path.join(settings.BASE_DIR, "fonts", "Sahel-Bold.ttf")}');
            font-weight: bold;
            font-style: normal;
        }}

        @page {{
            size: A4;
            margin: 2cm;
            @bottom-center {{
                content: element(footer);
            }}
        }}

        body {{
            font-family: 'Sahel', 'Tahoma', sans-serif;
            direction: rtl;
            text-align: right;
            color: #333;
            line-height: 1.6;
            margin: 0;
            padding: 0;
        }}

        .page-header {{
            border-bottom: 3px solid #003153;
            padding-bottom: 20px;
            margin-bottom: 30px;
        }}

        .header-content {{
            display: flex;
            align-items: center;
            justify-content: space-between;
        }}

        .logo-container {{
            float: left;
        }}

        .logo {{
            max-width: 180px;
            height: auto;
        }}

        .header-text {{
            float: right;
        }}

        .header-text h1 {{
            color: #003153;
            margin: 0;
            font-size: 24pt;
            font-weight: bold;
        }}

        .header-meta {{
            margin-top: 10px;
            color: #666;
            font-size: 11pt;
        }}

        .date-label {{
            font-weight: bold;
        }}

        .product-table {{
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 40px;
            table-layout: fixed;
        }}

        .product-table th {{
            background-color: #003153;
            color: white;
            padding: 12px 8px;
            text-align: center;
            font-size: 10pt;
            border: 1px solid #002640;
        }}

        .product-row:nth-child(even) {{
            background-color: #f8f9fa;
        }}

        .product-row td {{
            padding: 10px 8px;
            border: 1px solid #dee2e6;
            vertical-align: middle;
            font-size: 9pt;
        }}

        .col-img {{ width: 15%; }}
        .col-name {{ width: 25%; }}
        .col-barcode {{ width: 12%; }}
        .col-specs {{ width: 23%; }}
        .col-colors {{ width: 10%; }}
        .col-price {{ width: 15%; }}

        .td-img {{ text-align: center; }}
        .product-img {{
            max-width: 70px;
            max-height: 70px;
            border-radius: 6px;
            border: 1px solid #eee;
        }}
        
        .no-img {{
            font-size: 8pt;
            color: #999;
            font-style: italic;
        }}

        .td-name {{
            font-weight: bold;
            color: #003153;
        }}

        .td-barcode code {{
            font-family: monospace;
            background: #eee;
            padding: 2px 4px;
            border-radius: 3px;
            font-size: 8pt;
        }}

        .specs-text {{
            color: #444;
            margin-bottom: 5px;
        }}

        .compatible-text {{
            font-size: 8pt;
            color: #666;
        }}

        .colors-pill {{
            display: inline-block;
            background: #e9ecef;
            padding: 2px 8px;
            border-radius: 12px;
            font-size: 8pt;
            color: #495057;
        }}

        .td-price {{
            text-align: center;
            font-weight: bold;
        }}

        .primary-price {{
            color: #003153;
        }}

        .secondary-price {{
            color: #2c3e50;
        }}

        .footer {{
            position: running(footer);
            font-size: 9pt;
            color: #777;
        }}

        .footer-line {{
            border-top: 1px solid #eee;
            margin-bottom: 5px;
        }}

        .footer-content {{
            display: flex;
            justify-content: space-between;
        }}

        .pagenumber:before {{
            content: counter(page);
        }}

        .pagecount:before {{
            content: counter(pages);
        }}
        
        .clear {{
            clear: both;
        }}
    ''', font_config=font_config)
    
    # Generate PDF
    pdf_filename = f"price_list_{output_type}_{filters.get('id')}_{currency_type}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"
    pdf_path = os.path.join(settings.MEDIA_ROOT, 'pdfs', pdf_filename)
    
    # Ensure directory exists
    os.makedirs(os.path.dirname(pdf_path), exist_ok=True)
    
    HTML(string=html_string).write_pdf(pdf_path, stylesheets=[css], font_config=font_config)
    
    return pdf_path
