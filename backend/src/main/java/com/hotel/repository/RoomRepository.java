package com.hotel.repository;

import com.hotel.model.Room;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface RoomRepository extends JpaRepository<Room, Long> {

    List<Room> findByStatus(String status);
    
    // Find rooms available for specific dates (not booked and overlapping)
    @Query("SELECT r FROM Room r WHERE r.status = 'AVAILABLE' AND r.id NOT IN " +
           "(SELECT res.room.id FROM Reservation res WHERE res.status != 'CANCELLED' " +
           "AND (res.checkInDate < :checkOutDate AND res.checkOutDate > :checkInDate))")
    List<Room> findAvailableRoomsForDates(LocalDate checkInDate, LocalDate checkOutDate);
}
