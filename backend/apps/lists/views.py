from rest_framework import mixins, viewsets
from rest_framework.permissions import IsAuthenticated

from .models import TodoList
from .permissions import IsListOwner
from .serializers import TodoListSerializer


class TodoListViewSet(
    mixins.ListModelMixin,
    mixins.CreateModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    mixins.DestroyModelMixin,
    viewsets.GenericViewSet,
):
    serializer_class = TodoListSerializer
    permission_classes = [IsAuthenticated, IsListOwner]
    http_method_names = ["get", "post", "patch", "delete", "head", "options"]
    lookup_value_regex = "[0-9a-fA-F-]{36}"

    def get_queryset(self):
        return TodoList.objects.owned_by(self.request.user).with_task_counts().order_by("-created_at")

    def perform_create(self, serializer):
        todo_list = serializer.save(user=self.request.user)
        todo_list.total_tasks = 0
        todo_list.open_tasks = 0
