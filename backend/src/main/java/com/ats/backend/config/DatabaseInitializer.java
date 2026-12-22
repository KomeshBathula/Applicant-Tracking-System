package com.ats.backend.config;

import com.ats.backend.entity.Role;
import com.ats.backend.entity.RoleName;
import com.ats.backend.entity.User;
import com.ats.backend.repository.RoleRepository;
import com.ats.backend.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DatabaseInitializer implements CommandLineRunner {

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final com.ats.backend.repository.CompanyRepository companyRepository;
    private final PasswordEncoder passwordEncoder;

    public DatabaseInitializer(RoleRepository roleRepository, UserRepository userRepository, com.ats.backend.repository.CompanyRepository companyRepository, PasswordEncoder passwordEncoder) {
        this.roleRepository = roleRepository;
        this.userRepository = userRepository;
        this.companyRepository = companyRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) throws Exception {
        // Initialize roles if they don't exist
        for (RoleName roleName : RoleName.values()) {
            if (roleRepository.findByRoleName(roleName).isEmpty()) {
                roleRepository.save(Role.builder().roleName(roleName).build());
            }
        }

        // Initialize a default ADMIN, COMPANY_ADMIN, RECRUITER, and CANDIDATE for testing convenience
        Role adminRole = roleRepository.findByRoleName(RoleName.ROLE_ADMIN).orElseThrow();
        Role companyAdminRole = roleRepository.findByRoleName(RoleName.ROLE_COMPANY_ADMIN).orElseThrow();
        Role recruiterRole = roleRepository.findByRoleName(RoleName.ROLE_RECRUITER).orElseThrow();
        Role candidateRole = roleRepository.findByRoleName(RoleName.ROLE_CANDIDATE).orElseThrow();

        com.ats.backend.entity.Company defaultCompany = companyRepository.findByName("Acme Corp")
                .orElseGet(() -> companyRepository.save(com.ats.backend.entity.Company.builder()
                        .name("Acme Corp")
                        .domain("acme.com")
                        .hiringPreferences("Prefers candidates with strong hands-on coding and systems knowledge.")
                        .build()));

        seedUserIfMissing("admin@ats.com", "admin", "System Admin", "admin123", adminRole, null);
        seedUserIfMissing("companyadmin@ats.com", "companyadmin", "Alice Admin", "companyadmin123", companyAdminRole, defaultCompany);
        seedUserIfMissing("recruiter@ats.com", "recruiter", "John Recruiter", "recruiter123", recruiterRole, defaultCompany);
        seedUserIfMissing("candidate@ats.com", "candidate", "Jane Candidate", "candidate123", candidateRole, null);
    }

    private void seedUserIfMissing(String email, String username, String fullName, String rawPassword, Role role, com.ats.backend.entity.Company company) {
        if (userRepository.existsByEmail(email) || userRepository.existsByUsername(username)) {
            return;
        }

        User user = User.builder()
                .fullName(fullName)
                .username(username)
                .email(email)
                .password(passwordEncoder.encode(rawPassword))
                .role(role)
                .company(company)
                .enabled(true)
                .build();
        userRepository.save(user);
        System.out.println("Seeded " + role.getRoleName() + ": " + email + " (@" + username + ") / " + rawPassword);
    }
}
