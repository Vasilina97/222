from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Count
from .models import Seat, Booking, SeatBooking
from .serializers import SeatSerializer, BookingSerializer, CreateBookingSerializer

class SeatViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Seat.objects.all()
    serializer_class = SeatSerializer
    
    def get_queryset(self):
        queryset = Seat.objects.all()
        hall_id = self.request.query_params.get('hall_id')
        if hall_id:
            queryset = queryset.filter(hall_id=hall_id)
        return queryset

class BookingViewSet(viewsets.ModelViewSet):
    queryset = Booking.objects.all()
    
    def get_serializer_class(self):
        if self.action == 'create':
            return CreateBookingSerializer
        return BookingSerializer
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
    
    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        booking = self.get_object()
        if booking.status != 'cancelled':
            booking.status = 'cancelled'
            booking.save()
            return Response({'status': 'Бронирование отменено'})
        return Response(
            {'error': 'Бронирование уже отменено'}, 
            status=status.HTTP_400_BAD_REQUEST
        )
    
    @action(detail=False, methods=['get'])
    def booked_seats(self, request):
        screening_id = request.query_params.get('screening_id')
        if not screening_id:
            return Response(
                {'error': 'screening_id обязателен'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        booked_seats = SeatBooking.objects.filter(
            screening_id=screening_id
        ).values_list('seat_id', flat=True)
        
        return Response({'booked_seats': list(booked_seats)})