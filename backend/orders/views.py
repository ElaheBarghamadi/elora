import random
from django.db import transaction
from rest_framework import permissions, status, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView
from catalog.models import ProductVariant
from .models import Coupon, Order, OrderItem
from .serializers import OrderSerializer, PlaceOrderSerializer

FREE_SHIPPING_THRESHOLD = 5_000_000
SHIPPING_PRICES = {'post': 120_000, 'courier': 180_000}


class ValidateCouponView(APIView):
    permission_classes = (permissions.AllowAny,)

    def post(self, request):
        code = (request.data.get('code') or '').strip().upper()
        subtotal = int(request.data.get('subtotal') or 0)
        try:
            coupon = Coupon.objects.get(code__iexact=code, is_active=True)
        except Coupon.DoesNotExist:
            return Response({'ok': False, 'message': 'کد تخفیف معتبر نیست.'}, status=status.HTTP_400_BAD_REQUEST)
        if subtotal < coupon.min_order:
            return Response({'ok': False, 'message': 'مبلغ خرید به حداقل مجاز نرسیده است.'}, status=status.HTTP_400_BAD_REQUEST)
        discount = round(subtotal * coupon.value / 100) if coupon.kind == Coupon.PERCENT else min(coupon.value, subtotal)
        return Response({'ok': True, 'code': coupon.code, 'discount': discount})


class OrderViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = OrderSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user).prefetch_related('items')

    @transaction.atomic
    def create(self, request):
        serializer = PlaceOrderSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        subtotal = 0
        items_to_create = []
        for line in data['lines']:
            variant = (
                ProductVariant.objects.select_for_update()
                .select_related('product')
                .filter(product__code=line['productId'], color=line['color'], size=line['size'])
                .first()
            )
            if not variant or variant.stock < line['qty']:
                return Response({'detail': 'موجودی یکی از کالاها کافی نیست.'}, status=status.HTTP_400_BAD_REQUEST)
            variant.stock -= line['qty']
            variant.save(update_fields=['stock'])

            unit_price = variant.product.effective_price
            subtotal += unit_price * line['qty']
            first_img = variant.product.images.first()
            items_to_create.append(
                OrderItem(
                    product_id=variant.product.code,
                    name=variant.product.name,
                    color=line['color'],
                    size=line['size'],
                    qty=line['qty'],
                    unit_price=unit_price,
                    image=first_img.url if first_img else '',
                )
            )

        discount = 0
        coupon_code = (data.get('coupon') or '').strip().upper()
        if coupon_code:
            coupon = Coupon.objects.filter(code__iexact=coupon_code, is_active=True).first()
            if coupon and subtotal >= coupon.min_order:
                discount = round(subtotal * coupon.value / 100) if coupon.kind == Coupon.PERCENT else min(coupon.value, subtotal)
                coupon.used_count += 1
                coupon.save(update_fields=['used_count'])

        net = max(0, subtotal - discount)
        ship_key = data['shipping']
        shipping_cost = 0 if (ship_key == 'post' and net >= FREE_SHIPPING_THRESHOLD) else SHIPPING_PRICES[ship_key]
        total = net + shipping_cost

        order = Order.objects.create(
            user=request.user if request.user.is_authenticated else None,
            shipping_method='پیک تهران' if ship_key == 'courier' else 'پست پیشتاز',
            payment_ref=f'TRK-{random.randint(10000000, 99999999)}',
            card_last4=data.get('cardLast4', ''),
            address_text=data['addressText'],
            subtotal=subtotal,
            discount=discount,
            shipping_cost=shipping_cost,
            total=total,
        )
        for item in items_to_create:
            item.order = order
        OrderItem.objects.bulk_create(items_to_create)

        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)
