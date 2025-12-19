from rest_framework import serializers
from .models import CurrencyRate


class CurrencyRateSerializer(serializers.ModelSerializer):
    class Meta:
        model = CurrencyRate
        fields = ['id', 'aed_to_toman', 'updated_at', 'updated_by']
        read_only_fields = ['id', 'updated_at', 'updated_by']
