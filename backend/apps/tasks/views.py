from django.shortcuts import get_object_or_404
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated

from apps.lists.models import TodoList

from .models import TodoItem
from .permissions import IsTaskOwner
from .serializers import TodoItemSerializer


class TodoItemListCreateView(generics.ListCreateAPIView):
    serializer_class = TodoItemSerializer
    permission_classes = [IsAuthenticated]

    def get_todo_list(self):
        if not hasattr(self, "_todo_list"):
            self._todo_list = get_object_or_404(
                TodoList.objects.owned_by(self.request.user),
                pk=self.kwargs["list_id"],
            )
        return self._todo_list

    def get_queryset(self):
        return self.get_todo_list().items.all()

    def perform_create(self, serializer):
        todo_list = self.get_todo_list()
        serializer.save(todo_list=todo_list)
        todo_list.touch()


class TodoItemDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = TodoItemSerializer
    permission_classes = [IsAuthenticated, IsTaskOwner]
    http_method_names = ["get", "patch", "delete", "head", "options"]

    def get_queryset(self):
        return TodoItem.objects.owned_by(self.request.user).select_related("todo_list")

    def perform_update(self, serializer):
        item = serializer.save()
        item.todo_list.touch()

    def perform_destroy(self, instance):
        todo_list = instance.todo_list
        instance.delete()
        todo_list.touch()
