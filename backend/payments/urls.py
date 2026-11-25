from django.urls import path
from .views import MockPayView

urlpatterns = [
    path('mock-pay/', MockPayView.as_view(), name='mock-pay'),
]
