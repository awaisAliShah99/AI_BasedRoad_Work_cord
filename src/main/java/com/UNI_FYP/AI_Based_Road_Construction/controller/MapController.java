package com.UNI_FYP.AI_Based_Road_Construction.controller;

import com.UNI_FYP.AI_Based_Road_Construction.dto.ApiResponse;
import com.UNI_FYP.AI_Based_Road_Construction.dto.MapPointResponse;
import com.UNI_FYP.AI_Based_Road_Construction.service.MapService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class MapController {

    private final MapService mapService;

    // Any logged-in user (no role check on purpose: a 403 logs the user out in the frontend)
    @GetMapping("/api/map/requests")
    public ResponseEntity<ApiResponse<List<MapPointResponse>>> getPoints() {
        return ResponseEntity.ok(ApiResponse.success("Map points retrieved", mapService.getPoints()));
    }
}