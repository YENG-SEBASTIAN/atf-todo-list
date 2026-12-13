from django.contrib import admin

from .models import TodoItem


@admin.register(TodoItem)
class TodoItemAdmin(admin.ModelAdmin):
    list_display = ("text", "todo_list", "is_completed", "created_at")
    list_filter = ("is_completed",)
    list_select_related = ("todo_list", "todo_list__user")
    search_fields = ("text", "todo_list__name")
    readonly_fields = ("id", "created_at", "updated_at")
