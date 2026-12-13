from rest_framework import serializers

from .models import TodoItem


class TodoItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = TodoItem
        fields = ["id", "todo_list", "text", "is_completed", "created_at", "updated_at"]
        read_only_fields = ["id", "todo_list", "created_at", "updated_at"]
