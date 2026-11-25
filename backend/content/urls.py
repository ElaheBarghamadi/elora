from django.urls import path
from .views import ContactCreateView, NewsletterSubscribeView

urlpatterns = [
    path('newsletter/', NewsletterSubscribeView.as_view(), name='newsletter-subscribe'),
    path('contact/', ContactCreateView.as_view(), name='contact-create'),
]
