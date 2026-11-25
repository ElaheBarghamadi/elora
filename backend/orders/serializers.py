from rest_framework import serializers
from .models import Order, OrderItem


class OrderItemSerializer(serializers.ModelSerializer):
    productId = serializers.CharField(source='product_id')
    unitPrice = serializers.IntegerField(source='unit_price')

    class Meta:
        model = OrderItem
        fields = ('productId', 'name', 'color', 'size', 'qty', 'unitPrice', 'image')


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    createdAt = serializers.DateTimeField(source='created_at', read_only=True)
    paymentRef = serializers.CharField(source='payment_ref', read_only=True)
    cardLast4 = serializers.CharField(source='card_last4', read_only=True)
    shippingMethod = serializers.CharField(source='shipping_method', read_only=True)
    postalTracking = serializers.CharField(source='postal_tracking', read_only=True)
    addressText = serializers.CharField(source='address_text', read_only=True)
    shipping = serializers.IntegerField(source='shipping_cost', read_only=True)

    class Meta:
        model = Order
        fields = (
            'id', 'code', 'createdAt', 'status', 'paymentRef', 'cardLast4',
            'shippingMethod', 'postalTracking', 'items', 'subtotal', 'discount',
            'shipping', 'total', 'addressText',
        )


class PlaceOrderLineSerializer(serializers.Serializer):
    productId = serializers.CharField()
    color = serializers.CharField()
    size = serializers.CharField()
    qty = serializers.IntegerField(min_value=1)


class PlaceOrderSerializer(serializers.Serializer):
    lines = PlaceOrderLineSerializer(many=True, min_length=1)
    shipping = serializers.ChoiceField(choices=['post', 'courier'], default='post')
    coupon = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    addressText = serializers.CharField(min_length=5)
    cardLast4 = serializers.CharField(required=False, allow_blank=True, max_length=4)
