from django.urls import path
from .views import generate_pdf, generate_pdf_async

urlpatterns = [
    path('generate/', generate_pdf, name='generate_pdf'),
    path('generate/async/', generate_pdf_async, name='generate_pdf_async'),
]
