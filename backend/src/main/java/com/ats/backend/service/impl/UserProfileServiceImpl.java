package com.ats.backend.service.impl;

import com.ats.backend.dto.AuthResponse;
import com.ats.backend.dto.UpdateProfileRequest;
import com.ats.backend.entity.User;
import com.ats.backend.exception.ConflictException;
import com.ats.backend.exception.EmailAlreadyExistsException;
import com.ats.backend.exception.ResourceNotFoundException;
import com.ats.backend.mapper.UserMapper;
import com.ats.backend.repository.UserRepository;
import com.ats.backend.security.CustomUserDetails;
import com.ats.backend.security.JwtTokenProvider;
import com.ats.backend.service.UserProfileService;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;
import java.util.List;

@Service
public class UserProfileServiceImpl implements UserProfileService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final JwtTokenProvider tokenProvider;

    public UserProfileServiceImpl(
            UserRepository userRepository,
            UserMapper userMapper,
            JwtTokenProvider tokenProvider) {
        this.userRepository = userRepository;
        this.userMapper = userMapper;
        this.tokenProvider = tokenProvider;
    }

    @Override
    @Transactional
    public AuthResponse updateProfile(String currentEmail, UpdateProfileRequest request) {
        User user = userRepository.findByEmail(currentEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User profile not found."));

        String fullName = request.getFullName().trim();
        String username = request.getUsername().trim().toLowerCase(Locale.ROOT);
        String email = request.getEmail().trim().toLowerCase(Locale.ROOT);

        List<User> profileConflicts = userRepository.findProfileConflicts(user.getId(), username, email);
        if (profileConflicts.stream().anyMatch(conflict -> conflict.getUsername().equalsIgnoreCase(username))) {
            throw new ConflictException("That username is not available. Choose another username.");
        }
        if (profileConflicts.stream().anyMatch(conflict -> conflict.getEmail().equalsIgnoreCase(email))) {
            throw new EmailAlreadyExistsException("That email address is already in use.");
        }

        user.setFullName(fullName);
        user.setUsername(username);
        user.setEmail(email);
        User savedUser = userRepository.save(user);

        CustomUserDetails principal = new CustomUserDetails(savedUser);
        Authentication updatedAuthentication = new UsernamePasswordAuthenticationToken(
                principal,
                null,
                principal.getAuthorities());

        return AuthResponse.builder()
                .token(tokenProvider.generateToken(updatedAuthentication))
                .user(userMapper.toDto(savedUser))
                .build();
    }
}
