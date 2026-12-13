from django.conf import settings
from django.contrib import admin
from django.urls import include, path
from drf_yasg import openapi
from drf_yasg.views import get_schema_view
from rest_framework.permissions import AllowAny

from apps.core.views import health_check

schema_view = get_schema_view(
    openapi.Info(title="ATF TaskFlow API", default_version="v1"),
    url=settings.FRONTEND_URL,
    public=True,
    permission_classes=[AllowAny],
)

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/health/", health_check, name="health-check"),
    path("api/auth/", include("apps.accounts.urls")),
    path("api/", include("apps.lists.urls")),
    path("api/", include("apps.tasks.urls")),
    path("api/docs/", schema_view.with_ui("swagger", cache_timeout=0), name="api-docs"),
    path("api/redoc/", schema_view.with_ui("redoc", cache_timeout=0), name="api-redoc"),
]
