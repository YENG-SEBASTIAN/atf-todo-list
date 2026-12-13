from rest_framework import serializers

from .models import TodoList


class TodoListSerializer(serializers.ModelSerializer):
    total_tasks = serializers.IntegerField(read_only=True)
    open_tasks = serializers.IntegerField(read_only=True)

    class Meta:
        model = TodoList
        fields = ["id", "name", "total_tasks", "open_tasks", "created_at", "updated_at"]
        read_only_fields = ["id", "total_tasks", "open_tasks", "created_at", "updated_at"]
