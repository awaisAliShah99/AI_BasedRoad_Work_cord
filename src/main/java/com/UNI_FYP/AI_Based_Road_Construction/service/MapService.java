package com.UNI_FYP.AI_Based_Road_Construction.service;

import com.UNI_FYP.AI_Based_Road_Construction.dto.MapPointResponse;
import com.UNI_FYP.AI_Based_Road_Construction.entity.enums.RequestStatus;
import com.UNI_FYP.AI_Based_Road_Construction.repository.Workrequestrepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.EnumSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@RequiredArgsConstructor
@Service
public class MapService {

    private final Workrequestrepository workRequestRepository;

    // Rejected and cancelled requests are not shown on the map
    private static final Set<RequestStatus> SHOWN = EnumSet.of(
            RequestStatus.PENDING, RequestStatus.CONFLICT_FLAGGED, RequestStatus.APPROVED,
            RequestStatus.IN_PROGRESS, RequestStatus.COMPLETED);

    @Transactional(readOnly = true)
    public List<MapPointResponse> getPoints() {
        return workRequestRepository.findAll().stream()
                .filter(w -> SHOWN.contains(w.getStatus()))
                .filter(w -> w.getRoadSegment().getLatitude() != null
                        && w.getRoadSegment().getLongitude() != null)
                .map(w -> MapPointResponse.builder()
                        .id(w.getId())
                        .roadSegmentName(w.getRoadSegment().getName())
                        .city(w.getRoadSegment().getCity())
                        .departmentName(w.getDepartment().getName())
                        .workType(w.getWorkType() == null ? null : w.getWorkType().name())
                        .startDate(w.getStartDate())
                        .endDate(w.getEndDate())
                        .status(w.getStatus().name())
                        .latitude(w.getRoadSegment().getLatitude().doubleValue())
                        .longitude(w.getRoadSegment().getLongitude().doubleValue())
                        .build())
                .collect(Collectors.toList());
    }
}