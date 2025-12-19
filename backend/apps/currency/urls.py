from django.urls import path
from .views import get_current_rate, update_rate

urlpatterns = [
    path('rate/', get_current_rate, name='get_rate'),
    path('rate/update/', update_rate, name='update_rate'),
]
