from django.db import models
from orders.models import Order


class PaymentTransaction(models.Model):
    PENDING = 'pending'
    PAID = 'paid'
    FAILED = 'failed'
    STATUS_CHOICES = [(PENDING, 'در انتظار'), (PAID, 'موفق'), (FAILED, 'ناموفق')]

    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='transactions', verbose_name='سفارش')
    gateway = models.CharField('درگاه', max_length=40, default='mock_shaparak')
    amount = models.PositiveBigIntegerField('مبلغ (تومان)')
    ref_code = models.CharField('کد پیگیری', max_length=60, unique=True)
    card_last4 = models.CharField('۴ رقم آخر کارت', max_length=4, blank=True)
    status = models.CharField('وضعیت', max_length=15, choices=STATUS_CHOICES, default=PAID)
    created_at = models.DateTimeField('تاریخ', auto_now_add=True)

    class Meta:
        verbose_name = 'تراکنش پرداخت'
        verbose_name_plural = 'تراکنش‌های پرداخت'
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.ref_code} — {self.amount}'
