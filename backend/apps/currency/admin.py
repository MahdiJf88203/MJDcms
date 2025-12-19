from django.contrib import admin
from .models import CurrencyRate


@admin.register(CurrencyRate)
class CurrencyRateAdmin(admin.ModelAdmin):
    list_display = ['aed_to_toman', 'updated_at', 'updated_by']
    readonly_fields = ['updated_at']
