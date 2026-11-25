from django.contrib import admin
from django.db.models import Sum
from unfold.admin import ModelAdmin, TabularInline
from .models import Category, Collection, Product, ProductImage, ProductVariant


class ProductImageInline(TabularInline):
    model = ProductImage
    extra = 1


class ProductVariantInline(TabularInline):
    model = ProductVariant
    extra = 1


@admin.register(Category)
class CategoryAdmin(ModelAdmin):
    list_display = ('name', 'key', 'order')
    ordering = ('order',)


@admin.register(Collection)
class CollectionAdmin(ModelAdmin):
    list_display = ('title', 'slug', 'kicker')


@admin.register(Product)
class ProductAdmin(ModelAdmin):
    list_display = ('name', 'code', 'category', 'price', 'discount_price', 'total_stock', 'featured', 'is_new', 'is_active')
    list_filter = ('category', 'featured', 'is_new', 'is_active', 'collections')
    search_fields = ('name', 'latin_name', 'sku', 'code')
    prepopulated_fields = {'slug': ('latin_name',)}
    inlines = [ProductVariantInline, ProductImageInline]

    @admin.display(description='موجودی کل')
    def total_stock(self, obj):
        return obj.variants.aggregate(s=Sum('stock'))['s'] or 0
