import json
from pathlib import Path
from django.core.management.base import BaseCommand
from accounts.models import User
from catalog.models import Category, Collection, Product, ProductImage, ProductVariant
from orders.models import Coupon

CATEGORIES = [
    ('mantou', 'مانتو و رویه', 1),
    ('shirt', 'پیراهن و شومیز', 2),
    ('dress', 'پیراهن بلند', 3),
    ('trousers', 'شلوار', 4),
    ('coat', 'کت و پالتو', 5),
    ('casual', 'کژوال', 6),
    ('accessory', 'اکسسوری', 7),
]

COLLECTIONS = [
    ('autumn', 'کالکشن پاییز', 'Autumn'),
    ('everyday', 'استایل روزمره', 'Everyday'),
    ('minimal', 'انتخاب‌های مینیمال', 'Minimal'),
]


class Command(BaseCommand):
    help = 'Seed ELORA categories, collections, products, coupons, and demo/admin users'

    def handle(self, *args, **options):
        cat_map = {}
        for key, name, order in CATEGORIES:
            cat_map[key], _ = Category.objects.get_or_create(key=key, defaults={'name': name, 'order': order})

        col_map = {}
        for slug, title, kicker in COLLECTIONS:
            col_map[slug], _ = Collection.objects.get_or_create(slug=slug, defaults={'title': title, 'kicker': kicker})

        products_path = Path(__file__).resolve().parents[4] / 'src' / 'data' / 'products.json'
        if products_path.exists():
            data = json.loads(products_path.read_text(encoding='utf-8'))
            for item in data:
                prod, _ = Product.objects.update_or_create(
                    code=item['id'],
                    defaults={
                        'slug': item['slug'],
                        'name': item['name'],
                        'latin_name': item['latinName'],
                        'sku': item['sku'],
                        'category': cat_map[item['category']],
                        'price': item['price'],
                        'discount_price': item.get('discountPrice'),
                        'description': item['description'],
                        'material': item.get('material', ''),
                        'care': item.get('care', []),
                        'featured': item.get('featured', False),
                        'is_new': item.get('isNew', False),
                    },
                )
                prod.collections.set([col_map[c] for c in item.get('collections', []) if c in col_map])
                prod.images.all().delete()
                for idx, url in enumerate(item.get('images', [])):
                    ProductImage.objects.create(product=prod, url=url, order=idx)
                for v in item.get('variants', []):
                    ProductVariant.objects.update_or_create(
                        sku=v['sku'],
                        defaults={'product': prod, 'color': v['color'], 'size': v['size'], 'stock': v['stock']},
                    )

        Coupon.objects.get_or_create(code='ELORA10', defaults={'kind': Coupon.PERCENT, 'value': 10, 'min_order': 0})
        Coupon.objects.get_or_create(code='WELCOME', defaults={'kind': Coupon.FIXED, 'value': 300_000, 'min_order': 3_000_000})

        if not User.objects.filter(email='admin@elora.example').exists():
            User.objects.create_superuser('admin@elora.example', 'Admin1234', name='مدیر الورا')
        if not User.objects.filter(email='demo@elora.example').exists():
            User.objects.create_user('demo@elora.example', 'Demo1234', name='کاربر دمو', phone='09123456789')

        self.stdout.write(self.style.SUCCESS('ELORA seed completed successfully.'))
