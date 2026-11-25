from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import ContactMessage, NewsletterSubscriber


class NewsletterSubscribeView(APIView):
    permission_classes = (permissions.AllowAny,)

    def post(self, request):
        email = (request.data.get('email') or '').strip().lower()
        if not email:
            return Response({'detail': 'ایمیل الزامی است.'}, status=status.HTTP_400_BAD_REQUEST)
        _, created = NewsletterSubscriber.objects.get_or_create(email=email)
        return Response({'status': 'ok' if created else 'duplicate'})


class ContactCreateView(APIView):
    permission_classes = (permissions.AllowAny,)

    def post(self, request):
        name = (request.data.get('name') or '').strip()
        email = (request.data.get('email') or '').strip()
        subject = (request.data.get('subject') or '').strip()
        message = (request.data.get('message') or '').strip()
        if not (name and email and subject and message):
            return Response({'detail': 'همه‌ی فیلدها الزامی هستند.'}, status=status.HTTP_400_BAD_REQUEST)
        ContactMessage.objects.create(name=name, email=email, subject=subject, message=message)
        return Response({'ok': True}, status=status.HTTP_201_CREATED)
