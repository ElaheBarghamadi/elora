from django.contrib import admin
from unfold.admin import ModelAdmin
from .models import PaymentTransaction


@admin.register(PaymentTransaction)
class PaymentTransactionAdmin(ModelAdmin):
    list_display = ('ref_code', 'order', 'gateway', 'amount', 'card_last4', 'status', 'created_at')
    list_filter = ('status', 'gateway')
    search_fields = ('ref_code', 'order__code')
