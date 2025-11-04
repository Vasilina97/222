class CinemaAPI {
    constructor() {
        this.baseURL = 'http://localhost:8000/api';
    }

    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        
        try {
            const response = await fetch(url, {
                headers: {
                    'Content-Type': 'application/json',
                    ...options.headers,
                },
                ...options,
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('API request failed:', error);
            throw error;
        }
    }

    // Movies
    async getMovies(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        return this.request(`/movies/${queryString ? '?' + queryString : ''}`);
    }

    async getMovie(id) {
        return this.request(`/movies/${id}/`);
    }

    // Screenings
    async getScreenings(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        return this.request(`/screenings/${queryString ? '?' + queryString : ''}`);
    }

    async getScreening(id) {
        return this.request(`/screenings/${id}/`);
    }

    // Halls
    async getHalls() {
        return this.request('/halls/');
    }

    async getHall(id) {
        return this.request(`/halls/${id}/`);
    }

    // Seats
    async getSeats(hallId) {
        return this.request(`/seats/?hall_id=${hallId}`);
    }

    async getBookedSeats(screeningId) {
        return this.request(`/bookings/booked_seats/?screening_id=${screeningId}`);
    }

    // Bookings
    async createBooking(bookingData) {
        return this.request('/bookings/', {
            method: 'POST',
            body: JSON.stringify(bookingData),
        });
    }

    async getBookings() {
        return this.request('/bookings/');
    }

    async cancelBooking(bookingId) {
        return this.request(`/bookings/${bookingId}/cancel/`, {
            method: 'POST',
        });
    }
}