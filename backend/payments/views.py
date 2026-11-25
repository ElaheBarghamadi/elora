import random
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from orders.models import Order
from .models import PaymentTransaction


class MockPayView(APIView):
    permission_classes = (permissions.AllowAny,)

    def post(self, request):
        order_code = request.data.get('orderCode')
        card_last4 = (request.data.get('cardLast4') or '')[-4:]
        order = Order.objects.filter(code=order_code).first()
        if not order:
            return Response({'detail': 'سفارش یافت نشد.'}, status=status.HTTP_404_NOT_FOUND)
        ref = f'TRK-{random.randint(10000000, 99999999)}'
        tx = PaymentTransaction.objects.create(
            order=order,
            amount=order.total,
            ref_code=ref,
            card_last4=card_last4,
            status=PaymentTransaction.PAID,
        )
        order.payment_ref = ref
        order.card_last4 = card_last4
        order.save(update_fields=['payment_ref', 'card_last4'])
        return Response({'ok': True, 'paymentRef': tx.ref_code})
