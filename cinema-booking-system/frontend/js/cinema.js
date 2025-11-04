class CinemaHall {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.selectedSeats = new Set();
        this.currentScreening = null;
        this.seatPrice = 0;
    }

    generateHall(hall, bookedSeats = []) {
        this.container.innerHTML = '';
        this.selectedSeats.clear();

        // Создание экрана
        const screen = document.createElement('div');
        screen.className = 'cinema-screen';
        screen.textContent = 'ЭКРАН';
        this.container.appendChild(screen);

        // Генерация мест
        for (let row = 1; row <= hall.rows; row++) {
            const rowElement = document.createElement('div');
            rowElement.className = 'seat-row';
            
            // Номер ряда
            const rowLabel = document.createElement('div');
            rowLabel.className = 'seat row-label';
            rowLabel.textContent = row;
            rowLabel.style.background = 'transparent';
            rowLabel.style.color = '#ecf0f1';
            rowLabel.style.cursor = 'default';
            rowElement.appendChild(rowLabel);

            for (let seatNum = 1; seatNum <= hall.seats_per_row; seatNum++) {
                const seatElement = document.createElement('div');
                seatElement.className = 'seat available';
                seatElement.dataset.row = row;
                seatElement.dataset.seat = seatNum;
                seatElement.dataset.seatId = this.getSeatId(hall.id, row, seatNum);
                seatElement.textContent = seatNum;

                const isBooked = bookedSeats.includes(parseInt(seatElement.dataset.seatId));
                
                if (isBooked) {
                    seatElement.classList.remove('available');
                    seatElement.classList.add('booked');
                } else {
                    seatElement.addEventListener('click', () => this.toggleSeat(seatElement));
                }

                rowElement.appendChild(seatElement);
            }
            
            this.container.appendChild(rowElement);
        }

        this.updateBookingSummary();
    }

    getSeatId(hallId, row, seatNum) {
        // Генерируем ID места на основе зала, ряда и номера
        return parseInt(`${hallId}${row.toString().padStart(2, '0')}${seatNum.toString().padStart(2, '0')}`);
    }

    toggleSeat(seatElement) {
        const seatId = parseInt(seatElement.dataset.seatId);
        
        if (this.selectedSeats.has(seatId)) {
            this.selectedSeats.delete(seatId);
            seatElement.classList.remove('selected');
            seatElement.classList.add('available');
        } else {
            this.selectedSeats.add(seatId);
            seatElement.classList.remove('available');
            seatElement.classList.add('selected');
        }
        
        this.updateBookingSummary();
    }

    setScreening(screening) {
        this.currentScreening = screening;
        this.seatPrice = parseFloat(screening.price);
    }

    updateBookingSummary() {
        const selectedSeatsList = document.getElementById('selected-seats-list');
        const totalPriceElement = document.getElementById('total-price');
        
        selectedSeatsList.innerHTML = '';
        
        this.selectedSeats.forEach(seatId => {
            const li = document.createElement('li');
            li.className = 'list-group-item d-flex justify-content-between align-items-center';
            
            // Преобразуем seatId обратно в ряд и место
            const seatIdStr = seatId.toString();
            const row = parseInt(seatIdStr.slice(-4, -2));
            const seatNum = parseInt(seatIdStr.slice(-2));
            
            li.textContent = `Ряд ${row}, Место ${seatNum}`;
            selectedSeatsList.appendChild(li);
        });

        const totalPrice = this.selectedSeats.size * this.seatPrice;
        totalPriceElement.textContent = totalPrice.toFixed(2);
    }

    getBookingData() {
        return {
            screening: this.currentScreening.id,
            seat_ids: Array.from(this.selectedSeats)
        };
    }

    clearSelection() {
        this.selectedSeats.clear();
        const seats = this.container.querySelectorAll('.seat.selected');
        seats.forEach(seat => {
            seat.classList.remove('selected');
            seat.classList.add('available');
        });
        this.updateBookingSummary();
    }
}