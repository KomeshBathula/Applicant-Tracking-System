package com.ats.backend.service;

import com.ats.backend.dto.AuthResponse;
import com.ats.backend.dto.UpdateProfileRequest;

public interface UserProfileService {
    AuthResponse updateProfile(String currentEmail, UpdateProfileRequest request);
}
