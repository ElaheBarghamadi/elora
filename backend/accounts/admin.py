from django.contrib import admin
from unfold.admin import ModelAdmin, TabularInline
from .models import Address, User


class AddressInline(TabularInline):
    model = Address
    extra = 0


@admin.register(User)
class UserAdmin(ModelAdmin):
    list_display = ('email', 'name', 'phone', 'is_staff', 'is_active', 'date_joined')
    search_fields = ('email', 'name', 'phone')
    list_filter = ('is_staff', 'is_active')
    inlines = [AddressInline]


@admin.register(Address)
class AddressAdmin(ModelAdmin):
    list_display = ('title', 'user', 'province', 'city', 'postal_code', 'is_default')
    search_fields = ('title', 'receiver', 'city', 'postal_code', 'user__email')
    list_filter = ('province', 'is_default')
