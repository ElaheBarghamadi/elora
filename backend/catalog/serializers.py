from rest_framework import serializers
from .models import Category, Collection, Product, ProductVariant


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ('key', 'name')


class CollectionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Collection
        fields = ('slug', 'title', 'kicker', 'description', 'image')


class VariantSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductVariant
        fields = ('color', 'size', 'stock', 'sku')


class ProductSerializer(serializers.ModelSerializer):
    category = serializers.SlugRelatedField(slug_field='key', read_only=True)
    collections = serializers.SlugRelatedField(slug_field='slug', many=True, read_only=True)
    images = serializers.SerializerMethodField()
    variants = VariantSerializer(many=True, read_only=True)
    latinName = serializers.CharField(source='latin_name')
    discountPrice = serializers.IntegerField(source='discount_price', allow_null=True)
    isNew = serializers.BooleanField(source='is_new')

    class Meta:
        model = Product
        fields = (
            'id', 'code', 'slug', 'name', 'latinName', 'sku', 'category',
            'price', 'discountPrice', 'variants', 'images', 'description',
            'material', 'care', 'featured', 'isNew', 'collections',
        )

    def get_images(self, obj):
        return [img.url for img in obj.images.all()]
