package com.example.identitypetservice.repository.sitter;

import com.example.identitypetservice.enums.KycStatus;
import com.example.identitypetservice.enums.ServiceType;
import com.example.identitypetservice.enums.UserStatus;
import com.example.identitypetservice.model.sitter.SitterProfile;
import com.example.identitypetservice.model.sitter.SitterService;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import jakarta.persistence.criteria.Subquery;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;

public final class SitterProfileSpecs {

    private SitterProfileSpecs() {
    }

    public static Specification<SitterProfile> fetchUser() {
        return (root, query, cb) -> {
            if (query != null && query.getResultType() != Long.class && query.getResultType() != long.class) {
                root.fetch("user", JoinType.INNER);
                query.distinct(true);
            }
            return cb.conjunction();
        };
    }

    public static Specification<SitterProfile> isPublicActive() {
        return (root, query, cb) -> cb.and(
                cb.equal(root.get("kycStatus"), KycStatus.VERIFIED),
                cb.isTrue(root.get("isAcceptingBookings")),
                cb.equal(root.get("user").get("status"), UserStatus.ACTIVE)
        );
    }

    public static Specification<SitterProfile> inProvince(String province) {
        if (province == null || province.isBlank()) {
            return (root, query, cb) -> cb.conjunction();
        }
        String normalized = province.trim().toLowerCase();
        return (root, query, cb) -> cb.equal(cb.lower(root.get("province")), normalized);
    }

    public static Specification<SitterProfile> inWard(String ward) {
        if (ward == null || ward.isBlank()) {
            return (root, query, cb) -> cb.conjunction();
        }
        String normalized = ward.trim().toLowerCase();
        return (root, query, cb) -> cb.equal(cb.lower(root.get("ward")), normalized);
    }

    public static Specification<SitterProfile> hasActiveService(
            String animalCategoryId,
            ServiceType serviceType,
            Long minPrice,
            Long maxPrice
    ) {
        boolean hasFilter = (animalCategoryId != null && !animalCategoryId.isBlank())
                || serviceType != null
                || minPrice != null
                || maxPrice != null;
        if (!hasFilter) {
            return (root, query, cb) -> cb.conjunction();
        }
        return (root, query, cb) -> {
            if (query == null) {
                return cb.conjunction();
            }
            Subquery<String> sub = query.subquery(String.class);
            Root<SitterService> serviceRoot = sub.from(SitterService.class);
            List<Predicate> subPredicates = new ArrayList<>();
            subPredicates.add(cb.equal(serviceRoot.get("sitter"), root));
            subPredicates.add(cb.isTrue(serviceRoot.get("isActive")));

            if (animalCategoryId != null && !animalCategoryId.isBlank()) {
                subPredicates.add(cb.equal(
                        serviceRoot.get("animalCategory").get("id"),
                        animalCategoryId.trim()
                ));
            }
            if (serviceType != null) {
                subPredicates.add(cb.equal(serviceRoot.get("serviceType"), serviceType));
            }
            if (minPrice != null) {
                subPredicates.add(cb.greaterThanOrEqualTo(serviceRoot.get("basePrice"), minPrice));
            }
            if (maxPrice != null) {
                subPredicates.add(cb.lessThanOrEqualTo(serviceRoot.get("basePrice"), maxPrice));
            }

            sub.select(serviceRoot.get("id")).where(subPredicates.toArray(new Predicate[0]));
            return cb.exists(sub);
        };
    }

    public static Specification<SitterProfile> hasKycStatus(KycStatus kycStatus) {
        if (kycStatus == null) {
            return (root, query, cb) -> cb.conjunction();
        }
        return (root, query, cb) -> cb.equal(root.get("kycStatus"), kycStatus);
    }
}
