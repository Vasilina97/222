from rest_framework import viewsets, filters
from django_filters.rest_framework import DjangoFilterBackend
from .models import CinemaHall, Movie, Screening
from .serializers import CinemaHallSerializer, MovieSerializer, ScreeningSerializer
from .filters import ScreeningFilter

class CinemaHallViewSet(viewsets.ModelViewSet):
    queryset = CinemaHall.objects.all()
    serializer_class = CinemaHallSerializer
    filter_backends = [filters.SearchFilter]
    search_fields = ['name']

class MovieViewSet(viewsets.ModelViewSet):
    queryset = Movie.objects.all()
    serializer_class = MovieSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'genre', 'director']
    ordering_fields = ['title', 'release_year', 'created_at']
    ordering = ['-created_at']

class ScreeningViewSet(viewsets.ModelViewSet):
    queryset = Screening.objects.all()
    serializer_class = ScreeningSerializer
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_class = ScreeningFilter
    ordering_fields = ['start_time', 'price']
    ordering = ['start_time']