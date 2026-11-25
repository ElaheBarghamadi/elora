from rest_framework import viewsets
from .models import Category, Collection, Product
from .serializers import CategorySerializer, CollectionSerializer, ProductSerializer


class ProductViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Product.objects.filter(is_active=True).prefetch_related('images', 'variants', 'collections', 'category')
    serializer_class = ProductSerializer
    lookup_field = 'slug'
    filterset_fields = ('category__key', 'collections__slug', 'featured', 'is_new')
    search_fields = ('name', 'latin_name', 'sku', 'description')
    ordering_fields = ('price', 'created_at')


class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    pagination_class = None


class CollectionViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Collection.objects.all()
    serializer_class = CollectionSerializer
    lookup_field = 'slug'
    pagination_class = None
