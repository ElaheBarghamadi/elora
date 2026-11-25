from django.contrib import admin
from unfold.admin import ModelAdmin
from .models import Article, ContactMessage, NewsletterSubscriber


@admin.register(Article)
class ArticleAdmin(ModelAdmin):
    list_display = ('title', 'category', 'reading_minutes', 'published_at')
    search_fields = ('title', 'excerpt')


@admin.register(ContactMessage)
class ContactMessageAdmin(ModelAdmin):
    list_display = ('name', 'email', 'subject', 'is_read', 'created_at')
    list_filter = ('is_read', 'created_at')
    search_fields = ('name', 'email', 'subject', 'message')


@admin.register(NewsletterSubscriber)
class NewsletterSubscriberAdmin(ModelAdmin):
    list_display = ('email', 'created_at')
    search_fields = ('email',)
