from rest_framework import serializers
from .models import CinemaHall, Movie, Screening

class CinemaHallSerializer(serializers.ModelSerializer):
    total_seats = serializers.ReadOnlyField()
    
    class Meta:
        model = CinemaHall
        fields = ['id', 'name', 'rows', 'seats_per_row', 'total_seats', 'created_at']

class MovieSerializer(serializers.ModelSerializer):
    class Meta:
        model = Movie
        fields = ['id', 'title', 'description', 'duration', 'poster', 'genre', 
                 'director', 'release_year', 'created_at']

class ScreeningSerializer(serializers.ModelSerializer):
    movie_title = serializers.CharField(source='movie.title', read_only=True)
    hall_name = serializers.CharField(source='hall.name', read_only=True)
    available_seats = serializers.SerializerMethodField()
    
    class Meta:
        model = Screening
        fields = ['id', 'movie', 'movie_title', 'hall', 'hall_name', 'start_time', 
                 'end_time', 'price', 'available_seats', 'created_at']
    
    def get_available_seats(self, obj):
        from bookings.models import SeatBooking
        total_seats = obj.hall.rows * obj.hall.seats_per_row
        booked_seats = SeatBooking.objects.filter(screening=obj).count()
        return total_seats - booked_seats