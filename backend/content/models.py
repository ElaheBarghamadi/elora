from django.db import models


class Article(models.Model):
    slug = models.SlugField('نامک', unique=True)
    title = models.CharField('عنوان', max_length=200)
    category = models.CharField('دسته‌بندی', max_length=80)
    excerpt = models.TextField('خلاصه')
    image = models.CharField('تصویر', max_length=300, blank=True)
    reading_minutes = models.PositiveSmallIntegerField('زمان مطالعه (دقیقه)', default=4)
    body = models.JSONField('متن مقاله', default=list)
    published_at = models.DateField('تاریخ انتشار')

    class Meta:
        verbose_name = 'مقاله'
        verbose_name_plural = 'مقالات ژورنال'
        ordering = ['-published_at']

    def __str__(self):
        return self.title


class ContactMessage(models.Model):
    name = models.CharField('نام', max_length=120)
    email = models.EmailField('ایمیل')
    subject = models.CharField('موضوع', max_length=180)
    message = models.TextField('پیام')
    is_read = models.BooleanField('خوانده‌شده', default=False)
    created_at = models.DateTimeField('تاریخ', auto_now_add=True)

    class Meta:
        verbose_name = 'پیام تماس'
        verbose_name_plural = 'پیام‌های تماس'
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.name} — {self.subject}'


class NewsletterSubscriber(models.Model):
    email = models.EmailField('ایمیل', unique=True)
    created_at = models.DateTimeField('تاریخ عضویت', auto_now_add=True)

    class Meta:
        verbose_name = 'عضو خبرنامه'
        verbose_name_plural = 'اعضای خبرنامه'
        ordering = ['-created_at']

    def __str__(self):
        return self.email
