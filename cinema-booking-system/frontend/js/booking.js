class BookingSystem {
    constructor() {
        this.api = new CinemaAPI();
        this.cinemaHall = new CinemaHall('cinema-hall');
        this.setupEventListeners();
    }

    setupEventListeners() {
        document.getElementById('confirm-booking').addEventListener('click', () => {
            this.confirmBooking();
        });
    }

    async showBookingModal(screening) {
        this.cinemaHall.setScreening(screening);
        
        // Загрузка данных зала и занятых мест
        try {
            const [hall, bookedSeats] = await Promise.all([
                this.api.getHall(screening.hall),
                this.api.getBookedSeats(screening.id)
            ]);

            this.cinemaHall.generateHall(hall, bookedSeats.booked_seats);
            
            // Обновление информации о сеансе
            document.getElementById('screening-info').innerHTML = `
                <strong>${screening.movie_title}</strong><br>
                Зал: ${screening.hall_name}<br>
                Время: ${new Date(screening.start_time).toLocaleString()}<br>
                Цена за место: ${screening.price} руб.
            `;

            // Показ модального окна
            const bookingModal = new bootstrap.Modal(document.getElementById('bookingModal'));
            bookingModal.show();

        } catch (error) {
            console.error('Error loading booking data:', error);
            alert('Ошибка загрузки данных для бронирования');
        }
    }

    async confirmBooking() {
        if (this.cinemaHall.selectedSeats.size === 0) {
            alert('Пожалуйста, выберите хотя бы одно место');
            return;
        }

        const bookingData = this.cinemaHall.getBookingData();

        try {
            const result = await this.api.createBooking(bookingData);
            alert('Бронирование успешно создано!');
            
            // Закрытие модального окна
            const bookingModal = bootstrap.Modal.getInstance(document.getElementById('bookingModal'));
            bookingModal.hide();
            
            this.cinemaHall.clearSelection();
            
        } catch (error) {
            console.error('Booking error:', error);
            alert('Ошибка при бронировании. Возможно, места уже заняты.');
        }
    }
}