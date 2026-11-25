from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import AddressViewSet, LoginView, MeView, RefreshView, RegisterView

router = DefaultRouter()
router.register('addresses', AddressViewSet, basename='address')

urlpatterns = [
    path('register/', RegisterView.as_view(), name='auth-register'),
    path('login/', LoginView.as_view(), name='auth-login'),
    path('refresh/', RefreshView.as_view(), name='auth-refresh'),
    path('me/', MeView.as_view(), name='auth-me'),
    path('', include(router.urls)),
]
