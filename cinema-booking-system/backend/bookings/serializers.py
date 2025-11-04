from rest_framework import serializers
from .models import Seat, Booking, SeatBooking
from movies.serializers import ScreeningSerializer

class SeatSerializer(serializers.ModelSerializer):
    class Meta:
        model = Seat
        fields = ['id', 'hall', 'row', 'number']

class BookingSerializer(serializers.ModelSerializer):
    screening_details = ScreeningSerializer(source='screening', read_only=True)
    seats_details = SeatSerializer(source='seats', many=True, read_only=True)
    
    class Meta:
        model = Booking
        fields = ['id', 'user', 'screening', 'screening_details', 'seats', 
                 'seats_details', 'total_price', 'status', 'created_at']
        read_only_fields = ['user', 'total_price', 'status']

class CreateBookingSerializer(serializers.ModelSerializer):
    seat_ids = serializers.ListField(
        child=serializers.IntegerField(),
        write_only=True
    )
    
    class Meta:
        model = Booking
        fields = ['screening', 'seat_ids']
    
    def validate(self, data):
        screening = data['screening']
        seat_ids = data['seat_ids']
        
        # Проверка доступности мест
        from .models import SeatBooking
        booked_seats = SeatBooking.objects.filter(
            screening=screening,
            seat_id__in=seat_ids
        ).values_list('seat_id', flat=True)
        
        if booked_seats:
            raise serializers.ValidationError(
                f"Места {list(booked_seats)} уже заняты"
            )
        
        return data
    
    def create(self, validated_data):
        seat_ids = validated_data.pop('seat_ids')
        booking = Booking.objects.create(**validated_data)
        
        # Создание связей с местами
        for seat_id in seat_ids:
            SeatBooking.objects.create(
                booking=booking,
                seat_id=seat_id,
                screening=validated_data['screening']
            )
        
        # Расчет общей стоимости
        seat_count = len(seat_ids)
        booking.total_price = seat_count * booking.screening.price
        booking.save()
        
        return booking