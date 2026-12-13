from django.db import models

from apps.core.models import BaseModel
from apps.lists.models import TodoList


class TodoItemQuerySet(models.QuerySet):
    def owned_by(self, user):
        return self.filter(todo_list__user=user)


class TodoItem(BaseModel):
    todo_list = models.ForeignKey(
        TodoList,
        on_delete=models.CASCADE,
        related_name="items",
    )
    text = models.CharField(max_length=500)
    is_completed = models.BooleanField(default=False)

    objects = TodoItemQuerySet.as_manager()

    class Meta(BaseModel.Meta):
        verbose_name = "to-do item"
        ordering = ["is_completed", "created_at"]
        indexes = [
            models.Index(fields=["todo_list", "is_completed"], name="tasks_list_completed_idx"),
        ]

    def __str__(self) -> str:
        return self.text[:50]
