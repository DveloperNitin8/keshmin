document.addEventListener('DOMContentLoaded', () => {
    
    // Quick Booking Form Logic
    const quickBookingForm = document.getElementById('quickBookingForm');
    const checkInInput = document.getElementById('checkIn');
    const checkOutInput = document.getElementById('checkOut');
    const guestsInput = document.getElementById('guests');
    const roomTypeInput = document.getElementById('roomType');
    
    const bookingModal = document.getElementById('bookingModal');
    const closeModalBtn = document.getElementById('closeModal');
    const cancelModalBtn = document.getElementById('cancelModal');
    const modalSummary = document.getElementById('modalSummary');

    // Room Prices per night (Base Prices)
    const roomPrices = {
        'standard': 1500,
        'deluxe': 2500,
        'family': 3500
    };

    const roomNames = {
        'standard': 'Standard Room',
        'deluxe': 'Deluxe Room',
        'family': 'Family Room'
    };

    // Set minimum date for check-in to today
    const today = new Date().toISOString().split('T')[0];
    if (checkInInput) {
        checkInInput.setAttribute('min', today);
        checkInInput.value = today;
    }

    if (checkOutInput) {
        // Default check-out to tomorrow
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const tomorrowStr = tomorrow.toISOString().split('T')[0];
        checkOutInput.setAttribute('min', tomorrowStr);
        checkOutInput.value = tomorrowStr;
    }

    // Update check-out min date when check-in changes
    if (checkInInput && checkOutInput) {
        checkInInput.addEventListener('change', () => {
            const minCheckOut = new Date(checkInInput.value);
            minCheckOut.setDate(minCheckOut.getDate() + 1);
            const minCheckOutStr = minCheckOut.toISOString().split('T')[0];
            
            checkOutInput.setAttribute('min', minCheckOutStr);
            
            if (checkOutInput.value < minCheckOutStr) {
                checkOutInput.value = minCheckOutStr;
            }
        });
    }

    // Form Submission
    if (quickBookingForm) {
        quickBookingForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const checkInDate = new Date(checkInInput.value);
            const checkOutDate = new Date(checkOutInput.value);
            const guests = guestsInput.value;
            const roomType = roomTypeInput.value;

            // Calculate nights
            const timeDiff = checkOutDate.getTime() - checkInDate.getTime();
            const nights = Math.ceil(timeDiff / (1000 * 3600 * 24));

            if (nights <= 0) {
                alert("Check-out date must be after check-in date.");
                return;
            }

            // Calculate price
            const basePrice = roomPrices[roomType];
            const totalPrice = basePrice * nights;

            // Format dates for display
            const options = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' };
            const checkInDisplay = checkInDate.toLocaleDateString('en-US', options);
            const checkOutDisplay = checkOutDate.toLocaleDateString('en-US', options);

            // Populate Modal Summary
            modalSummary.innerHTML = `
                <div class="summary-item">
                    <span><strong>Dates:</strong></span>
                    <span>${checkInDisplay} - ${checkOutDisplay} (${nights} Night${nights > 1 ? 's' : ''})</span>
                </div>
                <div class="summary-item">
                    <span><strong>Room:</strong></span>
                    <span>${roomNames[roomType]}</span>
                </div>
                <div class="summary-item">
                    <span><strong>Guests:</strong></span>
                    <span>${guests} Guest${guests > 1 ? 's' : ''}</span>
                </div>
                <hr>
                <div class="summary-item total">
                    <span><strong>Estimated Total:</strong></span>
                    <span>₹${totalPrice.toLocaleString()}</span>
                </div>
                <p class="summary-note"><small>Prices are estimates. Final price may vary.</small></p>
            `;

            // Store data in localStorage to pass to booking.html
            const bookingData = {
                checkIn: checkInInput.value,
                checkOut: checkOutInput.value,
                guests: guests,
                roomType: roomType,
                nights: nights,
                totalPrice: totalPrice,
                roomName: roomNames[roomType]
            };
            localStorage.setItem('hotelKeshminBooking', JSON.stringify(bookingData));

            // Show Modal
            bookingModal.classList.add('active');
        });
    }

    // Modal close functions
    function closeModal() {
        if(bookingModal) bookingModal.classList.remove('active');
    }

    if(closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
    if(cancelModalBtn) cancelModalBtn.addEventListener('click', closeModal);

    // Close on outside click
    window.addEventListener('click', (e) => {
        if (e.target === bookingModal) {
            closeModal();
        }
    });

    // ============================================
    // FULL BOOKING PAGE LOGIC
    // ============================================
    const fullBookingForm = document.getElementById('fullBookingForm');
    const bookCheckIn = document.getElementById('bookCheckIn');
    const bookCheckOut = document.getElementById('bookCheckOut');
    const bookRoomType = document.getElementById('bookRoomType');
    const bookGuests = document.getElementById('bookGuests');
    
    // Summary elements
    const sumRoom = document.getElementById('sumRoom');
    const sumDates = document.getElementById('sumDates');
    const sumNights = document.getElementById('sumNights');
    const sumPricePerNight = document.getElementById('sumPricePerNight');
    const sumTotalPrice = document.getElementById('sumTotalPrice');

    if (fullBookingForm && bookCheckIn && bookCheckOut && bookRoomType && bookGuests) {
        
        // 1. Check for URL params first (e.g. ?room=deluxe)
        const urlParams = new URLSearchParams(window.location.search);
        const roomParam = urlParams.get('room');
        
        // 2. Load from localStorage if available
        const savedData = localStorage.getItem('hotelKeshminBooking');
        
        if (roomParam && roomPrices[roomParam]) {
            bookRoomType.value = roomParam;
        } else if (savedData) {
            const data = JSON.parse(savedData);
            if(data.checkIn) bookCheckIn.value = data.checkIn;
            if(data.checkOut) bookCheckOut.value = data.checkOut;
            if(data.guests) bookGuests.value = data.guests;
            if(data.roomType) bookRoomType.value = data.roomType;
        }

        // Apply min dates for full form
        bookCheckIn.setAttribute('min', today);
        if(!bookCheckIn.value) bookCheckIn.value = today;
        
        if(!bookCheckOut.value) {
            const tom = new Date();
            tom.setDate(tom.getDate() + 1);
            bookCheckOut.value = tom.toISOString().split('T')[0];
        }

        const updateMinCheckOut = () => {
            const minOut = new Date(bookCheckIn.value);
            minOut.setDate(minOut.getDate() + 1);
            const minStr = minOut.toISOString().split('T')[0];
            bookCheckOut.setAttribute('min', minStr);
            if (bookCheckOut.value < minStr) {
                bookCheckOut.value = minStr;
            }
        };

        bookCheckIn.addEventListener('change', () => {
            updateMinCheckOut();
            updateSummary();
        });
        
        updateMinCheckOut();

        // Attach listeners for dynamic summary update
        bookCheckOut.addEventListener('change', updateSummary);
        bookRoomType.addEventListener('change', updateSummary);
        bookGuests.addEventListener('change', updateSummary);

        // Function to calculate and display summary
        function updateSummary() {
            const inDate = new Date(bookCheckIn.value);
            const outDate = new Date(bookCheckOut.value);
            const roomType = bookRoomType.value;
            
            // Format dates
            const options = { month: 'short', day: 'numeric', year: 'numeric' };
            const inDisp = inDate.toLocaleDateString('en-US', options);
            const outDisp = outDate.toLocaleDateString('en-US', options);
            
            // Check diff
            const diffTime = outDate.getTime() - inDate.getTime();
            let nights = Math.ceil(diffTime / (1000 * 3600 * 24));
            
            if (nights <= 0) nights = 1; // Fallback
            
            const pricePerNight = roomPrices[roomType];
            const total = pricePerNight * nights;

            // Display
            if (sumRoom) sumRoom.textContent = roomNames[roomType];
            if (sumDates) sumDates.textContent = `${inDisp} to ${outDisp}`;
            if (sumNights) sumNights.textContent = nights;
            if (sumPricePerNight) sumPricePerNight.textContent = `₹${pricePerNight.toLocaleString()}`;
            if (sumTotalPrice) sumTotalPrice.textContent = `₹${total.toLocaleString()}`;
        }
        
        // Initial summary population
        updateSummary();

        // Form submission
        fullBookingForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Hide form and show success
            document.getElementById('bookingContent').style.display = 'none';
            const successMsg = document.getElementById('bookingSuccess');
            if(successMsg) {
                successMsg.style.display = 'block';
                // Scroll to top
                window.scrollTo({ top: 0, behavior: 'smooth' });
                // Clear localStorage
                localStorage.removeItem('hotelKeshminBooking');
            }
        });
    }
});
