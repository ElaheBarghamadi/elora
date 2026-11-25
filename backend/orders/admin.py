from django.contrib import admin
from unfold.admin import ModelAdmin, TabularInline
from .models import Coupon, Order, OrderItem


class OrderItemInline(TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ('product_id', 'name', 'color', 'size', 'qty', 'unit_price')


@admin.register(Coupon)
class CouponAdmin(ModelAdmin):
    list_display = ('code', 'kind', 'value', 'min_order', 'used_count', 'is_active')
    list_filter = ('kind', 'is_active')
    search_fields = ('code',)


@admin.register(Order)
class OrderAdmin(ModelAdmin):
    list_display = ('code', 'user', 'status', 'total', 'payment_ref', 'postal_tracking', 'created_at')
    list_filter = ('status', 'shipping_method', 'created_at')
    search_fields = ('code', 'payment_ref', 'postal_tracking', 'user__email', 'address_text')
    readonly_fields = ('code', 'payment_ref', 'subtotal', 'discount', 'shipping_cost', 'total', 'created_at')
    inlines = [OrderItemInline]
    actions = ['mark_shipped', 'mark_delivered']

    @admin.action(description='تغییر وضعیت به ارسال‌شده')
    def mark_shipped(self, request, queryset):
        queryset.update(status=Order.SHIPPED)

    @admin.action(description='تغییر وضعیت به تحویل داده شده')
    def mark_delivered(self, request, queryset):
        queryset.update(status=Order.DELIVERED)
