package com.UNI_FYP.AI_Based_Road_Construction.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

// Minimal public view of a request for the map (no descriptions, remarks or documents)
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MapPointResponse {
    private Long id;
    private String roadSegmentName;
    private String city;
    private String departmentName;
    private String workType;
    private LocalDate startDate;
    private LocalDate endDate;
    private String status;
    private Double latitude;
    private Double longitude;
}