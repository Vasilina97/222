from django.db import models
from django.core.exceptions import ValidationError
from datetime import timedelta

class CinemaHall(models.Model):
    name = models.CharField(max_length=100, verbose_name="Название зала")
    rows = models.IntegerField(verbose_name="Количество рядов")
    seats_per_row = models.IntegerField(verbose_name="Мест в ряду")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Зал"
        verbose_name_plural = "Залы"

    def __str__(self):
        return f"{self.name} ({self.rows}×{self.seats_per_row})"

    def total_seats(self):
        return self.rows * self.seats_per_row

class Movie(models.Model):
    title = models.CharField(max_length=200, verbose_name="Название фильма")
    description = models.TextField(verbose_name="Описание")
    duration = models.IntegerField(verbose_name="Длительность (минуты)")
    poster = models.ImageField(upload_to='posters/', null=True, blank=True, verbose_name="Постер")
    genre = models.CharField(max_length=100, verbose_name="Жанр", blank=True)
    director = models.CharField(max_length=100, verbose_name="Режиссер", blank=True)
    release_year = models.IntegerField(verbose_name="Год выпуска", null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Фильм"
        verbose_name_plural = "Фильмы"

    def __str__(self):
        return self.title

class Screening(models.Model):
    movie = models.ForeignKey(Movie, on_delete=models.CASCADE, verbose_name="Фильм")
    hall = models.ForeignKey(CinemaHall, on_delete=models.CASCADE, verbose_name="Зал")
    start_time = models.DateTimeField(verbose_name="Время начала")
    end_time = models.DateTimeField(verbose_name="Время окончания")
    price = models.DecimalField(max_digits=8, decimal_places=2, verbose_name="Цена билета")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Сеанс"
        verbose_name_plural = "Сеансы"
        ordering = ['start_time']

    def __str__(self):
        return f"{self.movie.title} - {self.start_time.strftime('%d.%m.%Y %H:%M')}"

    def clean(self):
        if self.start_time >= self.end_time:
            raise ValidationError("Время начала должно быть раньше времени окончания")
        
        # Проверка наложения сеансов
        overlapping = Screening.objects.filter(
            hall=self.hall,
            start_time__lt=self.end_time,
            end_time__gt=self.start_time
        ).exclude(pk=self.pk)
        
        if overlapping.exists():
            raise ValidationError("В этом зале уже есть сеанс в указанное время")

    def save(self, *args, **kwargs):
        # Автоматический расчет времени окончания
        if not self.end_time and self.movie:
            self.end_time = self.start_time + timedelta(minutes=self.movie.duration + 30)
        self.full_clean()
        super().save(*args, **kwargs)