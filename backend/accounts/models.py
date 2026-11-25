from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.db import models


class UserManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError('ایمیل الزامی است.')
        email = self.normalize_email(email)
        user = self.model(email=email, username=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        return self.create_user(email, password, **extra_fields)


class User(AbstractUser):
    email = models.EmailField('ایمیل', unique=True)
    name = models.CharField('نام و نام خانوادگی', max_length=150)
    phone = models.CharField('موبایل', max_length=20, blank=True)

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['name']

    objects = UserManager()

    class Meta:
        verbose_name = 'کاربر'
        verbose_name_plural = 'کاربران'

    def __str__(self):
        return f'{self.name} ({self.email})'


class Address(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='addresses', verbose_name='کاربر')
    title = models.CharField('عنوان', max_length=60)
    receiver = models.CharField('نام گیرنده', max_length=150)
    phone = models.CharField('موبایل', max_length=20)
    province = models.CharField('استان', max_length=80)
    city = models.CharField('شهر', max_length=80)
    address = models.TextField('نشانی کامل')
    postal_code = models.CharField('کد پستی', max_length=10)
    is_default = models.BooleanField('پیش‌فرض', default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'نشانی'
        verbose_name_plural = 'نشانی‌ها'
        ordering = ['-is_default', '-created_at']

    def __str__(self):
        return f'{self.title} — {self.city}'
