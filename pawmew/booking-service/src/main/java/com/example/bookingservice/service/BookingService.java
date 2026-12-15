package com.example.bookingservice.service;

import com.example.bookingservice.client.PetClient;
import com.example.bookingservice.client.SitterClient;
import com.example.bookingservice.client.UserClient;
import com.example.bookingservice.dto.client.PetClientResponse;
import com.example.bookingservice.dto.client.UserClientResponse;
import com.example.bookingservice.dto.client.sitter.SitterServiceClientResponse;
import com.example.bookingservice.dto.request.booking.BookingCreationRequest;
import com.example.bookingservice.dto.response.BookingResponse;
import com.example.bookingservice.enums.VaccinationStatus;
import com.example.bookingservice.mapper.BookingMapper;
import com.example.bookingservice.model.Booking;
import com.example.bookingservice.model.BookingDetail;
import com.example.bookingservice.model.BookingPet;
import com.example.bookingservice.repository.BookingRepository;
import jakarta.transaction.Transactional;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class BookingService {
    BookingRepository bookingRepository;
    BookingMapper bookingMapper;

    UserClient userClient;
    PetClient petClient;
    SitterClient sitterClient;

    public BookingResponse getBookingById(String id){
        Booking booking= bookingRepository.findById(id).orElseThrow(()->new RuntimeException("Không tìm thấy đơn đặt hàng này!"));
        return bookingMapper.toBookingResponse(booking);
    }
    @Transactional
    public BookingResponse createBooking(BookingCreationRequest request){
        Booking booking = new Booking();
        UUID rand=UUID.randomUUID();
        booking.setBookingCode("BK-"+ DateTimeFormatter.ofPattern("ddMMyyyy").format(LocalDate.now())+ rand.toString().substring(0,6));
        //JWT sua lai
        booking.setCustomerId("1");
        booking.setCustomerName(request.customerName());
        booking.setCustomerPhone(request.customerPhone());

        booking.setSitterId(request.sitterId());
        UserClientResponse sitter = userClient.getUserById(request.sitterId());
        booking.setSitterName(sitter.getFullName());
        booking.setSitterPhone(sitter.getPhone());

        booking.setCustomerNote(request.customerNote());
        booking.setSitterResponseDeadline(Instant.now().plus(3,ChronoUnit.HOURS));

        List<BookingDetail> listDetail=new ArrayList<>();
        Instant earliestStart=null;
        Instant latestEnd=null;
        int petCount=0;
        Long totalAmount=0L;
        long totalDate=0L;
        List<SitterServiceClientResponse>listSitterService= sitterClient.getSitterServiceByID(sitter.getId());
        for (BookingCreationRequest.BookingDetailRequest item: request.details()){
            if(earliestStart==null || item.serviceStartAt().isBefore(earliestStart))
                earliestStart=item.serviceStartAt();
            if(latestEnd== null || item.serviceEndAt().isAfter(latestEnd))
                latestEnd=item.serviceEndAt();

            BookingDetail detail=new BookingDetail();
            detail.setBooking(booking);
            detail.setServiceType(item.serviceType());
            detail.setServiceLocation(item.serviceType().getDefaultLocation());
            detail.setServiceAddress(item.serviceAddress());
            detail.setServiceDistrict(item.serviceDistrict());
            detail.setServiceProvince(item.serviceProvince());
            detail.setAddressNote(item.addressNote());
            Instant serviceStart=item.serviceStartAt();
            Instant serviceEnd=item.serviceEndAt();

            if(Duration.between(serviceStart,serviceEnd).toDays()==0)
                totalDate=1L;
            else totalDate=Duration.between(serviceStart,serviceEnd).toDays();
            detail.setUnits((int)totalDate);

            detail.setServiceStartAt(item.serviceStartAt());
            detail.setServiceEndAt(item.serviceEndAt());
            ZoneId vnZone=ZoneId.of("Asia/Ho_Chi_Minh");
            detail.setStartDate(item.serviceStartAt().atZone(vnZone).toLocalDate());
            detail.setEndDate(item.serviceEndAt().atZone(vnZone).toLocalDate());

            List<BookingPet> listPest=new ArrayList<>();

            long subTotal=0;
            for(BookingCreationRequest.BookingPetRequest bookingPet: item.pets()){
                petCount+=1;
                BookingPet pet = new BookingPet();
                pet.setBookingDetail(detail);

                pet.setPetId(bookingPet.petId());
                PetClientResponse petProfile = petClient.getPetById(bookingPet.petId());
                pet.setAnimalCategoryId(petProfile.getAnimalCategoryId());
                pet.setSpeciesSnapshot(petProfile.getAnimalCategoryName());
                pet.setPetNameSnapshot(petProfile.getName());
                pet.setBreedSnapshot(petProfile.getBreed());
                pet.setWeightKgSnapshot(petProfile.getWeightKg());
                pet.setVaccinationStatusSnapshot(VaccinationStatus.valueOf(petProfile.getVaccinationStatus()));
                pet.setMedicalNotesSnapshot(petProfile.getMedicalNotes());
                pet.setSpecialCareInstruction(bookingPet.specialCareInstruction());

                boolean haveService=false;
                for(SitterServiceClientResponse sitterService: listSitterService){
                    if( sitterService.getServiceType().equals(item.serviceType().toString())
                            && (sitterService.getAnimalCategoryId().equals(pet.getAnimalCategoryId())
                            && Boolean.TRUE.equals(sitterService.getIsActive()))
                    ){
                        pet.setBooking(booking);
                        pet.setSitterServiceId(sitterService.getId());
                        pet.setUnitPrice(sitterService.getBasePrice());
                        pet.setUnits(detail.getUnits());
                        long lineAmount= pet.getUnitPrice()*pet.getUnits();
                        pet.setLineAmount(lineAmount);
                        subTotal+=lineAmount;
                        haveService=true;
                        break;
                    }
                }
                if(!haveService)
                    throw new RuntimeException("Không tìm thấy dịch vụ khả dụng!");
                listPest.add(pet);
            }
            detail.setPets(listPest);
            detail.setSubtotalAmount(subTotal);
            totalAmount+=subTotal;
            listDetail.add(detail);
        }
        booking.setTotalAmount(totalAmount);
        booking.setServiceStartAt(earliestStart);
        booking.setServiceEndAt(latestEnd);
        booking.setPetCount(petCount);
        booking.setDetails(listDetail);
        bookingRepository.save(booking);

        return bookingMapper.toBookingResponse(booking);
    }
}
