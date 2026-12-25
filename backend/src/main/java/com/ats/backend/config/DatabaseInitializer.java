package com.ats.backend.config;

import com.ats.backend.entity.Role;
import com.ats.backend.entity.RoleName;
import com.ats.backend.entity.User;
import com.ats.backend.repository.RoleRepository;
import com.ats.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.Objects;

@Component
public class DatabaseInitializer implements CommandLineRunner {

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final com.ats.backend.repository.CompanyRepository companyRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.seed-demo-users:false}")
    private boolean seedDemoUsers;

    public DatabaseInitializer(RoleRepository roleRepository, UserRepository userRepository, com.ats.backend.repository.CompanyRepository companyRepository, PasswordEncoder passwordEncoder) {
        this.roleRepository = roleRepository;
        this.userRepository = userRepository;
        this.companyRepository = companyRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        // Initialize roles if they don't exist
        for (RoleName roleName : RoleName.values()) {
            if (roleRepository.findByRoleName(roleName).isEmpty()) {
                roleRepository.save(Role.builder().roleName(roleName).build());
            }
        }

        if (!seedDemoUsers) {
            return;
        }

        // Create or update the documented demo accounts for this environment.
        Role adminRole = roleRepository.findByRoleName(RoleName.ROLE_ADMIN).orElseThrow();
        Role companyAdminRole = roleRepository.findByRoleName(RoleName.ROLE_COMPANY_ADMIN).orElseThrow();
        Role recruiterRole = roleRepository.findByRoleName(RoleName.ROLE_RECRUITER).orElseThrow();
        Role candidateRole = roleRepository.findByRoleName(RoleName.ROLE_CANDIDATE).orElseThrow();

        com.ats.backend.entity.Company demoCompany = companyRepository.findByName("SVEC")
                .orElseGet(() -> companyRepository.save(com.ats.backend.entity.Company.builder()
                        .name("SVEC")
                        .build()));

        seedUser("admin@ats.com", "admin@ats.com", "admin", "Admin", "Admin@123", adminRole, null);
        seedUser("companyadmin@ats.com", "ramtej@svec.com", "ramtej", "Ramtej", "Ramtej@123", companyAdminRole, demoCompany);
        seedUser("recruiter@ats.com", "jaideep@svec.com", "jaideep", "Jaideep", "Jaideep@123", recruiterRole, demoCompany);
        seedUser("candidate@ats.com", "komesh@svec.com", "komesh", "Komesh", "Komesh@123", candidateRole, null);
        seedUser(null, "pandu@svec.com", "pandu", "Pandu", "Pandu@123", candidateRole, null);
        seedUser(null, "tejas@svec.com", "tejas", "Tejas", "Tejas@123", candidateRole, null);
    }

    private void seedUser(String legacyEmail, String email, String username, String fullName, String rawPassword,
                          Role role, com.ats.backend.entity.Company company) {
        User user = (legacyEmail == null ? java.util.Optional.<User>empty() : userRepository.findByEmail(legacyEmail))
                .or(() -> userRepository.findByEmail(email))
                .or(() -> userRepository.findByUsername(username))
                .orElseGet(User::new);

        ensureEmailAvailable(email, user);
        ensureUsernameAvailable(username, user);

        user.setFullName(fullName);
        user.setUsername(username);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(rawPassword));
        user.setRole(role);
        user.setCompany(company);
        user.setEnabled(true);
        userRepository.save(user);
    }

    private void ensureEmailAvailable(String email, User user) {
        userRepository.findByEmail(email)
                .filter(existing -> !Objects.equals(existing.getId(), user.getId()))
                .ifPresent(existing -> {
                    throw new IllegalStateException("Cannot seed demo account: email is already assigned to another user.");
                });
    }

    private void ensureUsernameAvailable(String username, User user) {
        userRepository.findByUsername(username)
                .filter(existing -> !Objects.equals(existing.getId(), user.getId()))
                .ifPresent(existing -> {
                    throw new IllegalStateException("Cannot seed demo account: username is already assigned to another user.");
                });
    }
}
