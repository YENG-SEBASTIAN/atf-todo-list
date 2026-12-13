from django.contrib import admin

from .models import TodoList


@admin.register(TodoList)
class TodoListAdmin(admin.ModelAdmin):
    list_display = ("name", "user", "created_at", "updated_at")
    list_select_related = ("user",)
    search_fields = ("name", "user__username", "user__email")
    readonly_fields = ("id", "created_at", "updated_at")
