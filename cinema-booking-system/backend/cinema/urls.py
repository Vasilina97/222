from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from rest_framework import routers
from movies.views import CinemaHallViewSet, MovieViewSet, ScreeningViewSet
from bookings.views import SeatViewSet, BookingViewSet

router = routers.DefaultRouter()
router.register(r'halls', CinemaHallViewSet)
router.register(r'movies', MovieViewSet)
router.register(r'screenings', ScreeningViewSet)
router.register(r'seats', SeatViewSet)
router.register(r'bookings', BookingViewSet)

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include(router.urls)),
    path('api-auth/', include('rest_framework.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)