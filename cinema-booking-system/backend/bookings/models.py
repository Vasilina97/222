from django.db import models
from django.contrib.auth.models import User

class Seat(models.Model):
    hall = models.ForeignKey('movies.CinemaHall', on_delete=models.CASCADE, verbose_name="Зал")
    row = models.IntegerField(verbose_name="Ряд")
    number = models.IntegerField(verbose_name="Место")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Место"
        verbose_name_plural = "Места"
        unique_together = ['hall', 'row', 'number']

    def __str__(self):
        return f"Ряд {self.row}, Место {self.number}"

class Booking(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Ожидает подтверждения'),
        ('confirmed', 'Подтверждено'),
        ('cancelled', 'Отменено'),
    ]
    
    user = models.ForeignKey(User, on_delete=models.CASCADE, verbose_name="Пользователь")
    screening = models.ForeignKey('movies.Screening', on_delete=models.CASCADE, verbose_name="Сеанс")
    seats = models.ManyToManyField(Seat, through='SeatBooking', verbose_name="Места")
    total_price = models.DecimalField(max_digits=10, decimal_places=2, verbose_name="Общая стоимость")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending', verbose_name="Статус")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Бронирование"
        verbose_name_plural = "Бронирования"

    def __str__(self):
        return f"Бронирование #{self.id} - {self.user.username}"

class SeatBooking(models.Model):
    booking = models.ForeignKey(Booking, on_delete=models.CASCADE)
    seat = models.ForeignKey(Seat, on_delete=models.CASCADE)
    screening = models.ForeignKey('movies.Screening', on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ['seat', 'screening']