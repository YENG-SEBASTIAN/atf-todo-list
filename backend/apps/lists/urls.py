from rest_framework.routers import SimpleRouter

from .views import TodoListViewSet

router = SimpleRouter()
router.register("lists", TodoListViewSet, basename="list")

urlpatterns = router.urls
