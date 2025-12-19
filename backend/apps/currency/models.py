from django.db import models
from django.contrib.auth.models import User
from django.core.cache import cache


class CurrencyRate(models.Model):
    """
    Currency exchange rate (AED to Toman)
    Only one active rate at a time
    """
    aed_to_toman = models.DecimalField(
        max_digits=10, 
        decimal_places=2,
        verbose_name='نرخ درهم به تومان'
    )
    updated_at = models.DateTimeField(auto_now=True, verbose_name='تاریخ بروزرسانی')
    updated_by = models.ForeignKey(
        User, 
        on_delete=models.SET_NULL, 
        null=True,
        verbose_name='بروزرسانی شده توسط'
    )

    class Meta:
        verbose_name = 'نرخ ارز'
        verbose_name_plural = 'نرخ‌های ارز'
        ordering = ['-updated_at']

    def __str__(self):
        return f"1 AED = {self.aed_to_toman} Toman"

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        # Invalidate cache when rate is updated
        cache.delete('current_currency_rate')

    @classmethod
    def get_current_rate(cls):
        """
        Get current exchange rate with caching
        """
        rate = cache.get('current_currency_rate')
        if rate is None:
            latest = cls.objects.first()
            if latest:
                rate = float(latest.aed_to_toman)
                cache.set('current_currency_rate', rate, 3600)  # Cache for 1 hour
            else:
                # Default rate if none exists
                rate = 15000.0
        return rate
