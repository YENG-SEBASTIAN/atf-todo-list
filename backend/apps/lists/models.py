from django.conf import settings
from django.db import models
from django.db.models import Count, Q
from django.utils import timezone

from apps.core.models import BaseModel


class TodoListQuerySet(models.QuerySet):
    def owned_by(self, user):
        return self.filter(user=user)

    def with_task_counts(self):
        return self.annotate(
            total_tasks=Count("items"),
            open_tasks=Count("items", filter=Q(items__is_completed=False)),
        )


class TodoList(BaseModel):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="todo_lists",
    )
    name = models.CharField(max_length=120)

    objects = TodoListQuerySet.as_manager()

    class Meta(BaseModel.Meta):
        verbose_name = "to-do list"
        indexes = [models.Index(fields=["user", "-created_at"], name="lists_user_created_idx")]

    def __str__(self) -> str:
        return self.name

    def touch(self):
        self.updated_at = timezone.now()
        TodoList.objects.filter(pk=self.pk).update(updated_at=self.updated_at)
