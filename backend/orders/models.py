import random
from django.conf import settings
from django.db import models


class Coupon(models.Model):
    PERCENT = 'percent'
    FIXED = 'fixed'
    TYPE_CHOICES = [(PERCENT, 'درصدی'), (FIXED, 'مبلغ ثابت')]

    code = models.CharField('کد تخفیف', max_length=40, unique=True)
    kind = models.CharField('نوع', max_length=10, choices=TYPE_CHOICES, default=PERCENT)
    value = models.PositiveBigIntegerField('مقدار (درصد یا تومان)')
    min_order = models.PositiveBigIntegerField('حداقل خرید (تومان)', default=0)
    is_active = models.BooleanField('فعال', default=True)
    used_count = models.PositiveIntegerField('تعداد استفاده', default=0)

    class Meta:
        verbose_name = 'کد تخفیف'
        verbose_name_plural = 'کدهای تخفیف'

    def __str__(self):
        return self.code


def generate_order_code():
    return f'EL-{random.randint(100000, 999999)}'


class Order(models.Model):
    PROCESSING = 'processing'
    SHIPPED = 'shipped'
    DELIVERED = 'delivered'
    CANCELED = 'canceled'
    STATUS_CHOICES = [
        (PROCESSING, 'در حال آماده‌سازی'),
        (SHIPPED, 'ارسال‌شده'),
        (DELIVERED, 'تحویل داده شده'),
        (CANCELED, 'لغو شده'),
    ]

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='orders', verbose_name='کاربر')
    code = models.CharField('کد سفارش', max_length=20, unique=True, default=generate_order_code)
    status = models.CharField('وضعیت', max_length=20, choices=STATUS_CHOICES, default=PROCESSING)
    shipping_method = models.CharField('روش ارسال', max_length=40, default='پست پیشتاز')
    payment_ref = models.CharField('کد پیگیری پرداخت', max_length=40, blank=True)
    card_last4 = models.CharField('۴ رقم آخر کارت', max_length=4, blank=True)
    postal_tracking = models.CharField('کد رهگیری پستی', max_length=40, blank=True)
    address_text = models.TextField('نشانی تحویل')
    subtotal = models.PositiveBigIntegerField('جمع کل اقلام')
    discount = models.PositiveBigIntegerField('تخفیف', default=0)
    shipping_cost = models.PositiveBigIntegerField('هزینه ارسال', default=0)
    total = models.PositiveBigIntegerField('مبلغ نهایی')
    created_at = models.DateTimeField('تاریخ ثبت', auto_now_add=True)

    class Meta:
        verbose_name = 'سفارش'
        verbose_name_plural = 'سفارش‌ها'
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.code} ({self.get_status_display()})'


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items', verbose_name='سفارش')
    product_id = models.CharField('شناسه محصول', max_length=40)
    name = models.CharField('نام محصول', max_length=180)
    color = models.CharField('رنگ', max_length=30)
    size = models.CharField('سایز', max_length=20)
    qty = models.PositiveIntegerField('تعداد')
    unit_price = models.PositiveBigIntegerField('قیمت واحد')
    image = models.CharField('تصویر', max_length=300, blank=True)

    class Meta:
        verbose_name = 'قلم سفارش'
        verbose_name_plural = 'اقلام سفارش'
