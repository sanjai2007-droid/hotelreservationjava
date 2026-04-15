package com.hotel.controller;

import com.hotel.dto.MessageResponse;
import com.hotel.dto.ReservationRequest;
import com.hotel.model.Reservation;
import com.hotel.model.Room;
import com.hotel.model.User;
import com.hotel.repository.ReservationRepository;
import com.hotel.repository.RoomRepository;
import com.hotel.repository.UserRepository;
import com.hotel.security.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.temporal.ChronoUnit;
import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/reservations")
public class ReservationController {

    @Autowired
    ReservationRepository reservationRepository;

    @Autowired
    RoomRepository roomRepository;

    @Autowired
    UserRepository userRepository;

    @PostMapping
    public ResponseEntity<?> createReservation(@RequestBody ReservationRequest request) {
        // Bypassing login entirely - auto assigning to user ID 1
        User user = userRepository.findById(1L)
                .orElseThrow(() -> new RuntimeException("Error: User is not found."));

        Room room = roomRepository.findById(request.getRoomId())
                .orElseThrow(() -> new RuntimeException("Error: Room is not found."));

        // Check if room is available
        List<Room> availableRooms = roomRepository.findAvailableRoomsForDates(request.getCheckInDate(), request.getCheckOutDate());
        boolean isAvailable = availableRooms.stream().anyMatch(r -> r.getId().equals(room.getId()));
        
        if (!isAvailable) {
            return ResponseEntity.badRequest().body(new MessageResponse("Error: Room is not available for requested dates."));
        }

        long days = ChronoUnit.DAYS.between(request.getCheckInDate(), request.getCheckOutDate());
        if (days <= 0) {
            return ResponseEntity.badRequest().body(new MessageResponse("Error: Check-out date must be after check-in date."));
        }

        double totalPrice = room.getPrice() * days;

        Reservation reservation = new Reservation();
        reservation.setUser(user);
        reservation.setRoom(room);
        reservation.setCheckInDate(request.getCheckInDate());
        reservation.setCheckOutDate(request.getCheckOutDate());
        reservation.setTotalPrice(totalPrice);
        reservation.setStatus("CONFIRMED");

        reservationRepository.save(reservation);

        return ResponseEntity.ok(new MessageResponse("Reservation created successfully!"));
    }

    @GetMapping("/my")
    public ResponseEntity<?> getUserReservations() {
        // Bypass login - fetching for user ID 1
        List<Reservation> reservations = reservationRepository.findByUserId(1L);
        return ResponseEntity.ok(reservations);
    }
    
    @GetMapping
    public ResponseEntity<List<Reservation>> getAllReservations() {
        return ResponseEntity.ok(reservationRepository.findAll());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> cancelReservation(@PathVariable Long id) {
        Reservation reservation = reservationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Reservation not found"));

        reservation.setStatus("CANCELLED");
        reservationRepository.save(reservation);
        return ResponseEntity.ok(new MessageResponse("Reservation cancelled successfully."));
    }
}
