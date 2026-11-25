from django.db import models


class Category(models.Model):
    key = models.SlugField('کلید', unique=True)
    name = models.CharField('نام', max_length=100)
    order = models.PositiveSmallIntegerField('ترتیب', default=0)

    class Meta:
        verbose_name = 'دسته‌بندی'
        verbose_name_plural = 'دسته‌بندی‌ها'
        ordering = ['order', 'name']

    def __str__(self):
        return self.name


class Collection(models.Model):
    slug = models.SlugField('نامک', unique=True)
    title = models.CharField('عنوان', max_length=120)
    kicker = models.CharField('زیرعنوان انگلیسی', max_length=80, blank=True)
    description = models.TextField('توضیحات', blank=True)
    image = models.CharField('مسیر تصویر', max_length=255, blank=True)

    class Meta:
        verbose_name = 'کالکشن'
        verbose_name_plural = 'کالکشن‌ها'

    def __str__(self):
        return self.title


class Product(models.Model):
    code = models.CharField('کد محصول', max_length=30, unique=True)
    slug = models.SlugField('نامک', max_length=140, unique=True)
    name = models.CharField('نام فارسی', max_length=180)
    latin_name = models.CharField('نام لاتین', max_length=180, blank=True)
    sku = models.CharField('SKU پایه', max_length=60, unique=True)
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name='products', verbose_name='دسته‌بندی')
    collections = models.ManyToManyField(Collection, blank=True, related_name='products', verbose_name='کالکشن‌ها')
    price = models.PositiveBigIntegerField('قیمت (تومان)')
    discount_price = models.PositiveBigIntegerField('قیمت با تخفیف (تومان)', null=True, blank=True)
    description = models.TextField('توضیحات')
    material = models.CharField('جنس', max_length=200, blank=True)
    care = models.JSONField('نحوه نگهداری', default=list, blank=True)
    featured = models.BooleanField('ویژه', default=False)
    is_new = models.BooleanField('جدید', default=False)
    is_active = models.BooleanField('فعال', default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'محصول'
        verbose_name_plural = 'محصولات'
        ordering = ['-featured', '-created_at']

    def __str__(self):
        return self.name

    @property
    def effective_price(self):
        return self.discount_price if self.discount_price else self.price


class ProductImage(models.Model):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='images', verbose_name='محصول')
    url = models.CharField('آدرس تصویر', max_length=300)
    order = models.PositiveSmallIntegerField('ترتیب', default=0)

    class Meta:
        verbose_name = 'تصویر محصول'
        verbose_name_plural = 'تصاویر محصول'
        ordering = ['order', 'id']


class ProductVariant(models.Model):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='variants', verbose_name='محصول')
    color = models.CharField('رنگ', max_length=30)
    size = models.CharField('سایز', max_length=20)
    stock = models.PositiveIntegerField('موجودی', default=0)
    sku = models.CharField('SKU', max_length=80, unique=True)

    class Meta:
        verbose_name = 'واریانت محصول'
        verbose_name_plural = 'واریانت‌های محصول'
        unique_together = ('product', 'color', 'size')

    def __str__(self):
        return f'{self.product.name} ({self.color} / {self.size})'
