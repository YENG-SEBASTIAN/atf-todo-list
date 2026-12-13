from django.urls import path

from .views import TodoItemDetailView, TodoItemListCreateView

urlpatterns = [
    path("lists/<uuid:list_id>/items/", TodoItemListCreateView.as_view(), name="list-items"),
    path("items/<uuid:pk>/", TodoItemDetailView.as_view(), name="item-detail"),
]
