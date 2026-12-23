package com.ats.backend.controller;

import com.ats.backend.dto.ApiResponse;
import com.ats.backend.dto.AuthResponse;
import com.ats.backend.dto.UpdateProfileRequest;
import com.ats.backend.service.UserProfileService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;

@RestController
@RequestMapping("/api/profile")
@PreAuthorize("hasAnyRole('ROLE_CANDIDATE', 'ROLE_RECRUITER', 'ROLE_COMPANY_ADMIN')")
public class UserProfileController {

    private final UserProfileService userProfileService;

    public UserProfileController(UserProfileService userProfileService) {
        this.userProfileService = userProfileService;
    }

    @PutMapping("/me")
    public ResponseEntity<ApiResponse<AuthResponse>> updateMyProfile(
            @Valid @RequestBody UpdateProfileRequest request,
            Principal principal) {
        AuthResponse updatedProfile = userProfileService.updateProfile(principal.getName(), request);
        return ResponseEntity.ok(ApiResponse.success("Profile updated successfully.", updatedProfile));
    }
}
